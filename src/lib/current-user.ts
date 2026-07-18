import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({ where: { id: session.user.id } });
}

export async function requireUser(callbackUrl = "/research") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin/research");
  if (user.role !== "ADMIN") redirect("/research");
  return user;
}

export async function requireResearchAccess() {
  const user = await requireUser("/research/library");
  const hasPaperGrant = await prisma.researchGrant.count({ where: { userId: user.id, revokedAt: null } });
  if (user.researchAccess !== "APPROVED" && user.role !== "ADMIN" && hasPaperGrant === 0) redirect("/research?access=required");
  return user;
}
