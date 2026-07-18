import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import EmailProvider from "next-auth/providers/email";
import GoogleProvider from "next-auth/providers/google";
import AzureADProvider from "next-auth/providers/azure-ad";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { createTransport } from "nodemailer";
import { prisma } from "@/lib/prisma";
import { getEmailDomain, isAdminEmail, normalizeEmail } from "@/lib/work-email";
import { validateInstitutionalEmail } from "@/lib/admission";

function configuredProviders() {
  const providers: NextAuthOptions["providers"] = [];

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.push(
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        authorization: { params: { prompt: "select_account" } },
      }),
    );
  }

  if (process.env.AZURE_AD_CLIENT_ID && process.env.AZURE_AD_CLIENT_SECRET) {
    providers.push(
      AzureADProvider({
        clientId: process.env.AZURE_AD_CLIENT_ID,
        clientSecret: process.env.AZURE_AD_CLIENT_SECRET,
        tenantId: process.env.AZURE_AD_TENANT_ID || "common",
        authorization: { params: { prompt: "select_account" } },
      }),
    );
  }

  if (
    process.env.EMAIL_SERVER_HOST &&
    process.env.EMAIL_FROM
  ) {
    providers.push(
      EmailProvider({
        from: process.env.EMAIL_FROM,
        server: {
          host: process.env.EMAIL_SERVER_HOST,
          port: Number(process.env.EMAIL_SERVER_PORT || 587),
          ...(process.env.EMAIL_SERVER_USER && process.env.EMAIL_SERVER_PASSWORD
            ? { auth: { user: process.env.EMAIL_SERVER_USER, pass: process.env.EMAIL_SERVER_PASSWORD } }
            : {}),
        },
        async sendVerificationRequest({ identifier, url, provider }) {
          const validation = await validateInstitutionalEmail(identifier);
          if (!validation.valid) throw new Error(validation.reason);

          const transport = createTransport(provider.server);
          await transport.sendMail({
            to: identifier,
            from: provider.from,
            subject: "Your secure Womo Labs sign-in link",
            text: `Sign in to Womo Labs: ${url}\n\nThis link expires shortly and can only be used once.`,
            html: `
              <div style="background:#f5f5f7;padding:40px 20px;font-family:Arial,sans-serif;color:#0a0e1f">
                <div style="max-width:520px;margin:auto;background:white;border-radius:18px;padding:36px;border:1px solid #e5e7eb">
                  <p style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#64748b">Womo Labs secure access</p>
                  <h1 style="font-size:28px;margin:18px 0 12px">Sign in to your workspace</h1>
                  <p style="line-height:1.6;color:#475569">Use the button below to verify your work email. The link expires shortly and can only be used once.</p>
                  <a href="${url}" style="display:inline-block;margin-top:20px;padding:13px 22px;border-radius:999px;background:#0a0e1f;color:white;text-decoration:none">Sign in securely</a>
                </div>
              </div>`,
          });
        },
      }),
    );
  }

  if (process.env.NODE_ENV === "development" && process.env.AUTH_DEV_BYPASS === "true") {
    providers.push(
      CredentialsProvider({
        id: "development",
        name: "Development account",
        credentials: { email: { label: "Work email", type: "email" } },
        async authorize(credentials) {
          const email = normalizeEmail(credentials?.email ?? "");
          const validation = await validateInstitutionalEmail(email);
          if (!validation.valid) return null;

          return prisma.user.upsert({
            where: { email },
            update: {
              companyDomain: validation.domain,
              role: isAdminEmail(email) ? "ADMIN" : undefined,
            },
            create: {
              email,
              name: email.split("@")[0],
              emailVerified: new Date(),
              companyDomain: validation.domain,
              role: isAdminEmail(email) ? "ADMIN" : "MEMBER",
            },
          });
        },
      }),
    );
  }

  return providers;
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: configuredProviders(),
  secret:
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV === "development" ? "agentix-local-development-secret-not-for-production" : undefined),
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  jwt: { maxAge: 8 * 60 * 60 },
  pages: {
    signIn: "/login",
    error: "/login",
    verifyRequest: "/login?verify=1",
  },
  callbacks: {
    async signIn({ user, profile }) {
      const email = user.email ?? (profile && "email" in profile ? String(profile.email ?? "") : "");
      return (await validateInstitutionalEmail(email)).valid;
    },
    async jwt({ token, user, trigger }) {
      const email = normalizeEmail(user?.email ?? token.email ?? "");

      if (user || trigger === "update" || !token.userId) {
        const databaseUser = email
          ? await prisma.user.findUnique({ where: { email } })
          : token.sub
            ? await prisma.user.findUnique({ where: { id: token.sub } })
            : null;

        if (databaseUser) {
          token.userId = databaseUser.id;
          token.role = databaseUser.role;
          token.researchAccess = databaseUser.researchAccess;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId ?? token.sub ?? "";
        session.user.role = token.role ?? "MEMBER";
        session.user.researchAccess = token.researchAccess ?? "NONE";
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (!user.id || !user.email) return;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          companyDomain: getEmailDomain(user.email),
          lastLoginAt: new Date(),
          role: isAdminEmail(user.email) ? "ADMIN" : "MEMBER",
        },
      });
    },
    async signIn({ user }) {
      if (!user.email) return;
      const email = normalizeEmail(user.email);
      const databaseUser = await prisma.user.findUnique({ where: { email } });
      if (!databaseUser) return;

      const approvedRequests = await prisma.researchRequest.findMany({
        where: { workEmail: email, status: "APPROVED" },
        select: { id: true, paperSlug: true, reviewerId: true },
      });

      await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: databaseUser.id },
          data: {
            companyDomain: getEmailDomain(email),
            lastLoginAt: new Date(),
            ...(isAdminEmail(email) ? { role: "ADMIN" as const } : {}),
            ...(approvedRequests.some((request) => !request.paperSlug) ? { researchAccess: "APPROVED" as const, researchApprovedAt: new Date() } : {}),
          },
        });
        await tx.researchRequest.updateMany({ where: { workEmail: email, userId: null }, data: { userId: databaseUser.id } });
        for (const request of approvedRequests) {
          if (!request.paperSlug || !request.reviewerId) continue;
          await tx.researchGrant.upsert({
            where: { userId_paperSlug: { userId: databaseUser.id, paperSlug: request.paperSlug } },
            update: { revokedAt: null, grantedById: request.reviewerId },
            create: { userId: databaseUser.id, paperSlug: request.paperSlug, grantedById: request.reviewerId, expiresAt: new Date(Date.now() + 7 * 86_400_000) },
          });
        }
      });
    },
  },
};

export const authProviderAvailability = {
  google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  microsoft: Boolean(process.env.AZURE_AD_CLIENT_ID && process.env.AZURE_AD_CLIENT_SECRET),
  email: Boolean(
    process.env.EMAIL_SERVER_HOST &&
      process.env.EMAIL_FROM,
  ),
  development: process.env.NODE_ENV === "development" && process.env.AUTH_DEV_BYPASS === "true",
};
