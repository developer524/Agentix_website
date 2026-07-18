"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { getCurrentUser, requireAdmin } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { notifyResearchDecision, notifyResearchReviewers } from "@/lib/mail";
import { normalizeEmail } from "@/lib/work-email";
import { validateInstitutionalEmail } from "@/lib/admission";
import { getPublication } from "@/lib/research-catalog";
import { RESEARCH_TERMS_VERSION } from "@/lib/research-policy";

export type ActionState = { ok: boolean; message: string };

const requestSchema = z.object({
  email: z.string().trim().email("Enter a valid institutional email."),
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  company: z.string().trim().min(2, "Enter your company.").max(120),
  jobTitle: z.string().trim().min(2, "Enter your role.").max(120),
  researchInterest: z.string().trim().min(20, "Tell us a little more about your research interest.").max(1500),
  intendedUse: z.string().trim().min(20, "Tell us how the research will be used.").max(1500),
  paperSlug: z.string().trim().max(100).optional(),
});

export async function submitResearchRequest(_state: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const parsed = requestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  const email = normalizeEmail(user?.email ?? parsed.data.email);

  const emailValidation = await validateInstitutionalEmail(email);
  if (!emailValidation.valid) return { ok: false, message: emailValidation.reason ?? "A work email is required." };
  if (user?.researchAccess === "APPROVED" || user?.role === "ADMIN") return { ok: true, message: "Your account already has research access." };

  const requestedPublication = parsed.data.paperSlug ? getPublication(parsed.data.paperSlug) : undefined;
  if (parsed.data.paperSlug && !requestedPublication) return { ok: false, message: "That publication could not be found." };
  if (parsed.data.paperSlug && user) {
    const existingGrant = await prisma.researchGrant.findUnique({ where: { userId_paperSlug: { userId: user.id, paperSlug: parsed.data.paperSlug } } });
    if (existingGrant && !existingGrant.revokedAt) return { ok: true, message: "Your account already has access to this publication." };
  }

  const pending = await prisma.researchRequest.findFirst({ where: { workEmail: email, paperSlug: parsed.data.paperSlug || null, status: "PENDING" } });
  if (pending) return { ok: false, message: "You already have a request under review." };

  const recent = await prisma.researchRequest.findFirst({
    where: { workEmail: email, paperSlug: parsed.data.paperSlug || null, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    orderBy: { createdAt: "desc" },
  });
  if (recent) return { ok: false, message: "Please wait 24 hours before submitting another request." };

  const requestHeaders = await headers();
  let request;
  try {
    request = await prisma.researchRequest.create({
      data: {
        userId: user?.id ?? null,
        workEmail: email,
        fullName: parsed.data.fullName,
        company: parsed.data.company,
        jobTitle: parsed.data.jobTitle,
        researchInterest: parsed.data.researchInterest,
        intendedUse: parsed.data.intendedUse,
        paperSlug: parsed.data.paperSlug || null,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: "You already have a request under review." };
    }
    throw error;
  }

  await prisma.auditLog.create({
    data: {
      actorId: user?.id ?? null,
      action: "research.requested",
      entityType: "ResearchRequest",
      entityId: request.id,
      ipAddress: requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim(),
      userAgent: requestHeaders.get("user-agent"),
    },
  });

  await prisma.researchEvent.create({
    data: { userId: user?.id ?? null, eventType: "REQUEST_SUBMITTED", paperSlug: parsed.data.paperSlug || null },
  });

  await notifyResearchReviewers({ requester: email, fullName: parsed.data.fullName, company: parsed.data.company, jobTitle: parsed.data.jobTitle, researchInterest: parsed.data.researchInterest, intendedUse: parsed.data.intendedUse, requestId: request.id, publication: requestedPublication?.title }).catch(console.error);

  revalidatePath("/research");
  revalidatePath("/admin/research");
  return { ok: true, message: "Your request is now with the Womo Labs research team." };
}

const reviewSchema = z.object({
  requestId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().trim().max(1000).optional(),
});

export async function reviewResearchRequest(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const existing = await prisma.researchRequest.findUnique({ where: { id: parsed.data.requestId } });
  if (!existing || existing.status !== "PENDING") return;

  await prisma.$transaction(async (tx) => {
    const claimed = await tx.researchRequest.updateMany({
      where: { id: existing.id, status: "PENDING" },
      data: {
        status: parsed.data.decision,
        reviewNote: parsed.data.reviewNote || null,
        reviewerId: admin.id,
        reviewedAt: new Date(),
      },
    });
    if (claimed.count !== 1) throw new Error("This request was already reviewed.");

    if (parsed.data.decision === "APPROVED" && existing.paperSlug && existing.userId) {
      await tx.researchGrant.upsert({
        where: { userId_paperSlug: { userId: existing.userId, paperSlug: existing.paperSlug } },
        update: { revokedAt: null, grantedById: admin.id, grantedAt: new Date(), expiresAt: new Date(Date.now() + 7 * 86_400_000), termsAcceptedAt: null, termsVersion: null },
        create: { userId: existing.userId, paperSlug: existing.paperSlug, grantedById: admin.id, expiresAt: new Date(Date.now() + 7 * 86_400_000) },
      });
    } else if (!existing.paperSlug && existing.userId) {
      await tx.user.update({
        where: { id: existing.userId },
        data:
          parsed.data.decision === "APPROVED"
            ? { researchAccess: "APPROVED", researchApprovedAt: new Date() }
            : { researchAccess: "DENIED", researchApprovedAt: null },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: parsed.data.decision === "APPROVED" ? "research.approved" : "research.rejected",
        entityType: "ResearchRequest",
        entityId: existing.id,
        metadata: { requesterId: existing.userId, requesterEmail: existing.workEmail, paperSlug: existing.paperSlug, reviewNote: parsed.data.reviewNote || null },
      },
    });
  });

  await notifyResearchDecision({
    email: existing.workEmail,
    approved: parsed.data.decision === "APPROVED",
    note: parsed.data.reviewNote,
    paperSlug: existing.paperSlug,
  }).catch(console.error);

  revalidatePath("/admin/research");
  revalidatePath("/research");
  revalidatePath("/research/library");
}

export async function acceptPaperTerms(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  const paperSlug = z.string().min(1).max(100).parse(formData.get("paperSlug"));
  const accepted = formData.get("accepted") === "on";
  if (!accepted) return;
  const grant = await prisma.researchGrant.findUnique({ where: { userId_paperSlug: { userId: user.id, paperSlug } } });
  if (!grant || grant.revokedAt || (grant.expiresAt && grant.expiresAt <= new Date())) return;
  const requestHeaders = await headers();
  await prisma.$transaction([
    prisma.researchGrant.update({ where: { id: grant.id }, data: { termsAcceptedAt: new Date(), termsVersion: RESEARCH_TERMS_VERSION } }),
    prisma.auditLog.create({ data: { actorId: user.id, action: "research.terms_accepted", entityType: "ResearchGrant", entityId: grant.id, metadata: { paperSlug, termsVersion: RESEARCH_TERMS_VERSION }, userAgent: requestHeaders.get("user-agent")?.slice(0, 500) } }),
  ]);
  revalidatePath(`/research/papers/${paperSlug}`);
}
