import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const retentionDays = Math.max(30, Number(process.env.TELEMETRY_RETENTION_DAYS || 365));
const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

const result = await prisma.researchEvent.deleteMany({ where: { occurredAt: { lt: cutoff } } });
console.log(`Deleted ${result.count} research telemetry events older than ${retentionDays} days.`);
await prisma.$disconnect();
