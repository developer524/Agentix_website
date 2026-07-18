import { createHmac } from "node:crypto";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPublication } from "@/lib/research-catalog";

const eventSchema = z.object({
  eventType: z.enum(["CATALOG_VIEW", "PREVIEW_VIEW", "REQUEST_STARTED", "FULL_PAPER_VIEW"]),
  paperSlug: z.string().max(100).optional(),
});

function hashAddress(value: string) {
  const secret = process.env.TELEMETRY_HASH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret || !value) return null;
  return createHmac("sha256", secret).update(value).digest("hex");
}

export async function POST(request: Request) {
  const parsed = eventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  if (parsed.data.paperSlug && !getPublication(parsed.data.paperSlug)) return NextResponse.json({ error: "Unknown publication" }, { status: 404 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id || null;

  if (parsed.data.eventType === "FULL_PAPER_VIEW") {
    if (!userId || !parsed.data.paperSlug) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true, researchAccess: true } });
    const grant = await prisma.researchGrant.findUnique({ where: { userId_paperSlug: { userId, paperSlug: parsed.data.paperSlug } } });
    if (!user || (user.role !== "ADMIN" && user.researchAccess !== "APPROVED" && (!grant || grant.revokedAt))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const ipHash = hashAddress(forwarded);
  const dedupeSince = new Date(Date.now() - 30 * 60 * 1000);
  const duplicate = await prisma.researchEvent.findFirst({
    where: {
      eventType: parsed.data.eventType,
      paperSlug: parsed.data.paperSlug || null,
      occurredAt: { gte: dedupeSince },
      ...(userId ? { userId } : ipHash ? { ipHash } : { userAgent: request.headers.get("user-agent") }),
    },
    select: { id: true },
  });

  if (!duplicate) {
    await prisma.researchEvent.create({
      data: {
        userId,
        eventType: parsed.data.eventType,
        paperSlug: parsed.data.paperSlug || null,
        ipHash,
        userAgent: request.headers.get("user-agent")?.slice(0, 500),
      },
    });
  }

  return new NextResponse(null, { status: 204 });
}
