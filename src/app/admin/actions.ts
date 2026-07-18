"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

const domainSchema = z.object({
  domain: z.string().trim().toLowerCase().min(3).max(253),
  organizationName: z.string().trim().min(2).max(150),
  type: z.enum(["COMPANY", "EDUCATION", "RESEARCH", "PARTNER"]),
});

function cleanDomain(value: string) {
  return value.replace(/^https?:\/\//, "").split("/")[0].replace(/^@/, "").replace(/\.$/, "");
}

export async function addOrganizationDomain(formData: FormData) {
  const admin = await requireAdmin();
  const input = Object.fromEntries(formData);
  const parsed = domainSchema.safeParse({ ...input, domain: cleanDomain(String(input.domain ?? "")) });
  if (!parsed.success) return;

  const domain = await prisma.organizationDomain.upsert({
    where: { domain: parsed.data.domain },
    update: { organizationName: parsed.data.organizationName, type: parsed.data.type, isActive: true, addedById: admin.id, verifiedAt: new Date() },
    create: { ...parsed.data, addedById: admin.id },
  });
  await prisma.auditLog.create({ data: { actorId: admin.id, action: "domain.approved", entityType: "OrganizationDomain", entityId: domain.id, metadata: parsed.data } });
  revalidatePath("/admin/research");
}

export async function toggleOrganizationDomain(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "true";
  if (!id) return;
  const domain = await prisma.organizationDomain.update({ where: { id }, data: { isActive: active } });
  await prisma.auditLog.create({ data: { actorId: admin.id, action: active ? "domain.enabled" : "domain.disabled", entityType: "OrganizationDomain", entityId: domain.id, metadata: { domain: domain.domain } } });
  revalidatePath("/admin/research");
}
