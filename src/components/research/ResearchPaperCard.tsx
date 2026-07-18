import Link from "next/link";
import type { ResearchPublication } from "@/lib/research-catalog";

export function ResearchPaperCard({ publication, hasAccess }: { publication: ResearchPublication; hasAccess: boolean }) {
  return (
    <article className="group relative min-h-[440px] overflow-hidden border border-white/10 bg-[#f1eee9] text-[#181818] transition duration-500 hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(0,0,0,0.35)] sm:min-h-[490px]">
      <div className="p-7 sm:p-10 lg:p-12">
        <div className="flex items-center justify-between border-b border-black/15 pb-4 font-mono text-[9px] uppercase tracking-[0.2em] text-black/45">
          <span>Womo Labs&nbsp; | &nbsp;Research</span><span>{publication.number}</span>
        </div>
        <div className="max-w-[720px] pt-7">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-blue-700/70">{publication.category}</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-medium leading-[1.02] tracking-[-0.045em] sm:text-4xl">{publication.title}</h2>
          <p className="mt-4 max-w-2xl text-[13px] leading-6 text-black/58">{publication.subtitle}</p>
          <div className="mt-6 h-px w-10 bg-[#d84b2f]" />
          <p className="mt-5 font-mono text-[9px] uppercase leading-5 tracking-[0.08em] text-black/45">{publication.authors} · {publication.date} · {publication.readingTime}</p>
          <p className="mt-7 max-w-2xl text-[13px] leading-7 text-black/65">{publication.preview}</p>
        </div>
      </div>

      {!hasAccess && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-b from-transparent via-[#f1eee9]/90 to-[#f1eee9]" />
      )}

      <Link href={`/research/papers/${publication.slug}`} className="absolute bottom-6 right-6 z-10 inline-flex h-11 items-center gap-2 rounded-full border border-black/10 bg-white/85 px-5 text-xs font-semibold shadow-lg backdrop-blur-md transition group-hover:bg-white sm:bottom-8 sm:right-8">
        {hasAccess ? (
          <>Read full paper <span aria-hidden>→</span></>
        ) : (
          <><LockIcon /> Unlock full paper</>
        )}
      </Link>

      <div className="pointer-events-none absolute bottom-5 left-7 font-mono text-[8px] uppercase tracking-[0.18em] text-black/20 sm:left-10">Womo Labs confidential research</div>
    </article>
  );
}

function LockIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
}
