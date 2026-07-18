import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ResearchPaperCard } from "@/components/research/ResearchPaperCard";
import { ResearchTelemetry } from "@/components/research/ResearchTelemetry";
import { RESEARCH_PUBLICATIONS } from "@/lib/research-catalog";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ResearchPage() {
  const user = await getCurrentUser();
  const grants = user ? await prisma.researchGrant.findMany({ where: { userId: user.id, revokedAt: null }, select: { paperSlug: true } }) : [];
  const hasLibraryAccess = user?.researchAccess === "APPROVED" || user?.role === "ADMIN" || grants.length > 0;

  return (
    <main className="min-h-screen bg-[#030609] text-white">
      <ResearchTelemetry eventType="CATALOG_VIEW" />
      <Header />
      <div className="h-[72px]" />

      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_15%,rgba(37,99,235,0.16),transparent_28%),radial-gradient(circle_at_10%_80%,rgba(14,165,233,0.08),transparent_30%)]" />
        <div className="container-x relative py-24 sm:py-32 lg:py-40">
          <div className="max-w-4xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-sky-300/75">Womo Labs Research</p>
            <h1 className="mt-7 max-w-5xl text-5xl font-medium tracking-[-0.055em] sm:text-7xl lg:text-[88px]">Research for systems that decide.</h1>
            <p className="mt-7 max-w-2xl font-mono text-[11px] uppercase leading-6 tracking-[0.18em] text-white/38">Technical papers, methods, and field notes for qualified partners and approved research collaborators.</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              {hasLibraryAccess ? (
                <Link href="/research/library" className="inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-[#06101c]">Open your approved library →</Link>
              ) : (
                <Link href="/research/request" className="inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-[#06101c]">Request full access →</Link>
              )}
              <span className="text-sm text-white/40">Requests are reviewed privately by Womo Labs Research Team.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-24 lg:py-32">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-white/10 pb-6">
          <div><p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sky-300/60">Selected publications</p><h2 className="mt-3 text-2xl font-medium tracking-[-0.035em]">Current research</h2></div>
          <p className="max-w-sm text-right text-xs leading-5 text-white/35">The library expands as new technical work clears internal review.</p>
        </div>
        <div className="grid gap-7 lg:max-w-[900px]">
          {RESEARCH_PUBLICATIONS.map((publication) => (
            <ResearchPaperCard key={publication.slug} publication={publication} hasAccess={Boolean(user?.researchAccess === "APPROVED" || user?.role === "ADMIN" || grants.some((grant) => grant.paperSlug === publication.slug))} />
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start gap-4 border-t border-white/10 pt-8 font-mono text-[11px] text-white/38 sm:flex-row sm:items-center sm:justify-between">
          <span>Request technical writeups</span>
          <div className="flex flex-wrap gap-5">
            <Link href="/research/request" className="border-b border-white/45 pb-1 text-white/80 transition hover:border-white">Request access</Link>
            <span>Private review · Verified work identity required</span>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
