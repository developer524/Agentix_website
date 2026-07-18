import { createHmac, randomUUID } from "node:crypto";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPublication } from "@/lib/research-catalog";

const payloadSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), paperSlug: z.string().max(100), totalPages: z.number().int().min(1).max(200) }),
  z.object({ action: z.literal("heartbeat"), sessionId: z.string(), pageNumber: z.number().int().min(1).max(200), activeSeconds: z.number().int().min(0).max(60), completionPercent: z.number().min(0).max(100) }),
  z.object({ action: z.literal("activity"), sessionId: z.string(), activityType: z.enum(["PAGE_VIEW", "TAB_HIDDEN", "COPY_ATTEMPT", "PRINT_ATTEMPT", "SHORTCUT_ATTEMPT", "DEVTOOLS_SHORTCUT"]), pageNumber: z.number().int().min(1).max(200).optional(), durationSeconds: z.number().int().min(0).max(86400).optional(), metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional() }),
  z.object({ action: z.literal("end"), sessionId: z.string(), pageNumber: z.number().int().min(1).max(200), activeSeconds: z.number().int().min(0).max(60), completionPercent: z.number().min(0).max(100) }),
]);

function hashAddress(value: string) {
  const secret = process.env.TELEMETRY_HASH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret || !value) return null;
  return createHmac("sha256", secret).update(value).digest("hex");
}

async function authorizedUser(userId: string, paperSlug: string) {
  const [user, grant] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { role: true, researchAccess: true } }),
    prisma.researchGrant.findUnique({ where: { userId_paperSlug: { userId, paperSlug } } }),
  ]);
  if (user?.role === "ADMIN") return { allowed: true, grant: null };
  const allowed = Boolean(grant && !grant.revokedAt && (!grant.expiresAt || grant.expiresAt > new Date()) && grant.termsAcceptedAt);
  return { allowed, grant };
}

export async function POST(request: Request) {
  const parsed = payloadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid session event" }, { status: 400 });
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (parsed.data.action === "start") {
    if (!getPublication(parsed.data.paperSlug)) return NextResponse.json({ error: "Unknown publication" }, { status: 404 });
    const authorization = await authorizedUser(userId, parsed.data.paperSlug);
    if (!authorization.allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const cookieHeader = request.headers.get("cookie") || "";
    const existingDevice = cookieHeader.match(/(?:^|;\s*)agentix_research_device=([^;]+)/)?.[1];
    const deviceId = existingDevice || randomUUID();
    const activeSince = new Date(Date.now() - 2 * 60_000);
    const [knownDevices, concurrentSessions] = await Promise.all([
      prisma.researchViewSession.findMany({ where: { userId, paperSlug: parsed.data.paperSlug, deviceId: { not: null } }, distinct: ["deviceId"], select: { deviceId: true } }),
      prisma.researchViewSession.count({ where: { userId, paperSlug: parsed.data.paperSlug, endedAt: null, lastActiveAt: { gte: activeSince } } }),
    ]);
    const isKnownDevice = knownDevices.some((entry) => entry.deviceId === deviceId);
    const maxDevices = authorization.grant?.maxDevices ?? 3;
    const maxConcurrent = authorization.grant?.maxConcurrentSessions ?? 2;
    if (!isKnownDevice && knownDevices.length >= maxDevices) return NextResponse.json({ error: "Device limit reached. Contact Womo Labs Research to reset access." }, { status: 403 });
    if (concurrentSessions >= maxConcurrent) return NextResponse.json({ error: "Concurrent viewing limit reached. Close another viewer and try again." }, { status: 429 });
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
    const viewSession = await prisma.researchViewSession.create({
      data: {
        userId,
        paperSlug: parsed.data.paperSlug,
        totalPages: parsed.data.totalPages,
        ipHash: hashAddress(forwarded),
        countryCode: request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry"),
        userAgent: request.headers.get("user-agent")?.slice(0, 500),
        deviceId,
      },
      select: { id: true },
    });
    const response = NextResponse.json({ sessionId: viewSession.id });
    if (!existingDevice) response.cookies.set("agentix_research_device", deviceId, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/research", maxAge: 60 * 60 * 24 * 365 });
    return response;
  }

  const existing = await prisma.researchViewSession.findFirst({ where: { id: parsed.data.sessionId, userId } });
  if (!existing) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  const authorization = await authorizedUser(userId, existing.paperSlug);
  if (!authorization.allowed) return NextResponse.json({ error: "Access expired or revoked" }, { status: 403 });
  if (!existing.endedAt && existing.lastActiveAt < new Date(Date.now() - 20 * 60_000)) {
    await prisma.researchViewSession.update({ where: { id: existing.id }, data: { endedAt: new Date() } });
    return NextResponse.json({ error: "Session expired due to inactivity" }, { status: 401 });
  }

  if (parsed.data.action === "activity") {
    await prisma.researchPageActivity.create({
      data: {
        sessionId: existing.id,
        activityType: parsed.data.activityType,
        pageNumber: parsed.data.pageNumber,
        durationSeconds: parsed.data.durationSeconds,
        metadata: parsed.data.metadata,
      },
    });
    return new NextResponse(null, { status: 204 });
  }

  const ended = parsed.data.action === "end";
  await prisma.researchViewSession.update({
    where: { id: existing.id },
    data: {
      lastActiveAt: new Date(),
      endedAt: ended ? new Date() : undefined,
      totalActiveSeconds: { increment: parsed.data.activeSeconds },
      furthestPage: Math.max(existing.furthestPage, parsed.data.pageNumber),
      completionPercent: Math.max(existing.completionPercent, parsed.data.completionPercent),
    },
  });
  return new NextResponse(null, { status: 204 });
}
