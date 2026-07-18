import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ResearchRequestForm } from "@/components/research/ResearchRequestForm";
import { ResearchTelemetry } from "@/components/research/ResearchTelemetry";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { getPublication } from "@/lib/research-catalog";

export const dynamic = "force-dynamic";

export default async function ResearchRequestPage({ searchParams }: { searchParams: Promise<{ paper?: string }> }) {
  const { paper: paperSlug } = await searchParams;
  const publication = paperSlug ? getPublication(paperSlug) : undefined;
  const user = await getCurrentUser();
  const latestRequest = user ? await prisma.researchRequest.findFirst({ where: { userId: user.id, ...(publication ? { paperSlug: publication.slug } : {}) }, orderBy: { createdAt: "desc" } }) : null;
  const paperGrant = user && publication ? await prisma.researchGrant.findUnique({ where: { userId_paperSlug: { userId: user.id, paperSlug: publication.slug } } }) : null;
  const hasAccess = user?.researchAccess === "APPROVED" || user?.role === "ADMIN" || Boolean(paperGrant && !paperGrant.revokedAt);

  return (
    <main className="min-h-screen bg-[#f5f6f8] text-[#0a0e1f]">
      <ResearchTelemetry eventType="REQUEST_STARTED" paperSlug={publication?.slug} />
      <Header /><div className="h-[72px]" />
      <section className="border-b border-black/[0.06] bg-[#07111f] py-16 text-white sm:py-24">
        <div className="container-x"><Link href={publication ? `/research/papers/${publication.slug}` : "/research"} className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">← Back to research</Link><p className="mt-12 font-mono text-[10px] uppercase tracking-[0.24em] text-sky-300/70">Publication access</p><h1 className="mt-5 max-w-3xl text-5xl font-medium tracking-[-0.05em] sm:text-6xl">Request the full technical writeup.</h1>{publication && <p className="mt-5 text-base text-white/60">Selected paper: <span className="text-white">{publication.title}</span></p>}</div>
      </section>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[0.7fr_1.3fr] lg:py-24">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Human-reviewed access</p><h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">A private, intentional review.</h2><p className="mt-4 text-sm leading-7 text-black/55">Womo Labs Research reviews requests for relevant enterprise and research use. Once approved, the full paper opens for your verified account with a personalized Womo Labs watermark.</p><div className="mt-9 space-y-4 border-t border-black/10 pt-7 text-sm text-black/55"><p>✓ Verified company identity</p><p>✓ Paper-specific review context</p><p>✓ Audited research-team approval</p><p>✓ Personalized view-only reader</p></div></div>

        <div>
          {hasAccess ? <StatusCard title="Your account is already approved" body="You can open this paper in the protected Womo Labs reader now." action={publication ? <Link href={`/research/papers/${publication.slug}`} className="mt-6 inline-flex h-11 items-center rounded-full bg-[#07111f] px-5 text-sm font-semibold text-white">Read the full paper →</Link> : <Link href="/research/library" className="mt-6 inline-flex h-11 items-center rounded-full bg-[#07111f] px-5 text-sm font-semibold text-white">Open the library →</Link>} /> : latestRequest?.status === "PENDING" ? <StatusCard title="Your request is under review" body={`The research team has been notified. A decision will be sent to ${user?.email}.`} /> : <ResearchRequestForm name={user?.name} email={user?.email} paper={publication ? { slug: publication.slug, title: publication.title } : undefined} />}
        </div>
      </section>
      <Footer />
    </main>
  );
}

function StatusCard({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) { return <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-8 sm:p-10"><span className="rounded-full bg-emerald-200/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-900">Access status</span><h3 className="mt-5 text-3xl font-semibold tracking-[-0.04em]">{title}</h3><p className="mt-4 text-sm leading-7 text-black/60">{body}</p>{action}</div>; }
