import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PaperHeader, SecurePaperReader } from "@/components/research/SecurePaperReader";
import { ResearchTelemetry } from "@/components/research/ResearchTelemetry";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { getPublication, type ResearchPublication } from "@/lib/research-catalog";
import { acceptPaperTerms } from "@/app/research/actions";
import { RESEARCH_TERMS_VERSION } from "@/lib/research-policy";

export const dynamic = "force-dynamic";

export default async function ResearchPaperPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const publication = getPublication(slug);
  if (!publication) notFound();

  const user = await getCurrentUser();
  const paperGrant = user ? await prisma.researchGrant.findUnique({ where: { userId_paperSlug: { userId: user.id, paperSlug: publication.slug } } }) : null;
  const grantIsActive = Boolean(paperGrant && !paperGrant.revokedAt && (!paperGrant.expiresAt || paperGrant.expiresAt > new Date()));
  const hasAccess = user?.role === "ADMIN" || grantIsActive;
  const termsAccepted = user?.role === "ADMIN" || Boolean(paperGrant?.termsAcceptedAt && paperGrant.termsVersion === RESEARCH_TERMS_VERSION);

  return (
    <main className="min-h-screen bg-[#030609] text-white">
      <ResearchTelemetry eventType={hasAccess ? "FULL_PAPER_VIEW" : "PREVIEW_VIEW"} paperSlug={publication.slug} />
      <Header /><div className="h-[72px]" />
      <section className="container-x py-10 sm:py-16 lg:py-24">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link href="/research" className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 transition hover:text-white">← All research</Link>
          {hasAccess ? <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-medium text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Approved access</span> : <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs text-white/50"><LockIcon /> Preview access</span>}
        </div>

        <div className="mx-auto max-w-[1040px]">
          {hasAccess && user?.email && termsAccepted ? (
            <>
              <div className="mb-5 rounded-xl border border-amber-300/15 bg-amber-200/[0.06] px-4 py-3 text-xs leading-5 text-amber-100/70">Confidential viewing access for {user.email}. Downloads are not provided. This document carries a personalized watermark.</div>
              <SecurePaperReader publication={publication} readerName={user.name || "Verified reader"} readerEmail={user.email} accessId={(paperGrant?.id || user.id).slice(-8).toUpperCase()} />
            </>
          ) : hasAccess && user?.email ? (
            <AccessTerms paperSlug={publication.slug} email={user.email} expiresAt={paperGrant?.expiresAt} />
          ) : (
            <LockedPaperPreview publication={publication} />
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}

function AccessTerms({ paperSlug, email, expiresAt }: { paperSlug: string; email: string; expiresAt?: Date | null }) {
  return <section className="mx-auto max-w-2xl rounded-2xl border border-white/12 bg-white/[0.045] p-7 shadow-2xl sm:p-10">
    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-blue-300">Confidential access policy</p>
    <h1 className="mt-4 text-3xl font-medium tracking-[-0.04em]">Before you open this paper</h1>
    <div className="mt-6 space-y-3 text-sm leading-6 text-white/65">
      <p>This document is confidential and individually watermarked to {email}.</p>
      <p>Downloading, redistribution, photography, screenshots, and screen recording are prohibited.</p>
      <p>Your viewing activity and security-control interactions are logged.</p>
      {expiresAt ? <p>Your current access expires on {expiresAt.toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "long", timeStyle: "short" })} ET.</p> : null}
    </div>
    <form action={acceptPaperTerms} className="mt-8">
      <input type="hidden" name="paperSlug" value={paperSlug} />
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-white/80"><input required name="accepted" type="checkbox" className="mt-1 h-4 w-4 accent-blue-500" /><span>I agree to the document access terms and understand that this access is personal and revocable.</span></label>
      <button className="mt-5 inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-[#07111f]">Accept and open paper →</button>
    </form>
  </section>;
}

function LockedPaperPreview({ publication }: { publication: ResearchPublication }) {
  const previewSection = publication.sections[0];
  return (
    <article className="relative overflow-hidden border border-white/10 bg-[#f3f0eb] text-[#171717] shadow-[0_35px_100px_rgba(0,0,0,0.4)]">
      <div className="p-7 sm:p-12 lg:p-16">
        <PaperHeader publication={publication} />
        <div className="mx-auto mt-14 max-w-[720px]">
          <div className="flex items-baseline gap-4"><span className="font-mono text-[9px] text-blue-700/60">01</span><h2 className="text-2xl font-medium tracking-[-0.035em] sm:text-3xl">{previewSection.heading}</h2></div>
          <div className="mt-6 space-y-5">{previewSection.paragraphs.map((paragraph) => <p key={paragraph} className="text-[15px] leading-8 text-black/72">{paragraph}</p>)}</div>
          <div className="mt-12 space-y-4 opacity-25" aria-hidden>{["The operational implications become clearer when the model is evaluated across…", "A governed system must distinguish evidence, inference, and intervention…", "The complete technical treatment continues with architecture and evaluation…"].map((line) => <p key={line} className="text-[15px] leading-8">{line}</p>)}</div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex min-h-[43%] items-end justify-center bg-gradient-to-b from-transparent via-[#f3f0eb]/95 to-[#ebe7e1] p-7 pb-10 sm:pb-14">
        <div className="max-w-md text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-black/10 bg-white shadow-lg"><LockIcon large /></span>
          <h2 className="mt-5 text-2xl font-medium tracking-[-0.04em]">Unlock the complete paper</h2>
          <p className="mt-3 text-sm leading-6 text-black/55">Full technical writeups are available after approval from the publication owner.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/research/request?paper=${publication.slug}`} className="inline-flex h-11 items-center rounded-full bg-[#07111f] px-5 text-xs font-semibold text-white">Request full access →</Link>
          </div>
          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-black/35">Requests are routed privately to the publication review team.</p>
        </div>
      </div>
    </article>
  );
}

function LockIcon({ large = false }: { large?: boolean }) { const size = large ? 18 : 12; return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>; }
