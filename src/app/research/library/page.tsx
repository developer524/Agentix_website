import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { requireResearchAccess } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ResearchLibraryPage() {
  const user = await requireResearchAccess();
  const grants = await prisma.researchGrant.findMany({ where: { userId: user.id, revokedAt: null }, select: { paperSlug: true } });
  const canReadAll = user.role === "ADMIN" || user.researchAccess === "APPROVED";
  const papers = await prisma.researchPaper.findMany({
    where: { isPublished: true, ...(canReadAll ? {} : { slug: { in: grants.map((grant) => grant.paperSlug) } }) },
    orderBy: [{ publicationYear: "desc" }, { title: "asc" }],
  });

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-[#0a0e1f] dark:bg-black dark:text-white">
      <Header /><div className="h-[72px]" />
      <section className="border-b border-black/[0.06] bg-white py-20 dark:bg-[#080808]">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Approved library</p><h1 className="mt-5 text-5xl font-semibold tracking-[-0.055em] sm:text-6xl">Womo Labs Research</h1><p className="mt-5 max-w-xl text-sm leading-7 text-black/55 dark:text-white/55">Confidential research access for {user.email}. Do not redistribute restricted materials without written permission.</p></div>
            <Link href="/research" className="text-sm font-medium text-black/55 hover:text-black dark:text-white/55">Access details →</Link>
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-24">
        {papers.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-black/15 bg-white p-12 text-center"><h2 className="text-2xl font-semibold">The first papers are being prepared.</h2><p className="mt-3 text-sm text-black/50">Your access is active. Published research will appear here.</p></div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {papers.map((paper, index) => <PaperCard key={paper.id} paper={paper} index={index} />)}
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}

function PaperCard({ paper, index }: { paper: { slug: string; title: string; abstract: string; authors: string; publicationYear: number; category: string; pdfUrl: string | null }; index: number }) {
  const accents = ["from-blue-600 to-cyan-400", "from-indigo-700 to-blue-400", "from-slate-800 to-sky-500"];
  return <article className="flex min-h-[430px] flex-col overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_16px_50px_rgba(15,23,42,0.06)]"><div className={`h-2 bg-gradient-to-r ${accents[index % accents.length]}`} /><div className="flex flex-1 flex-col p-7"><div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40"><span>{paper.category}</span><span>{paper.publicationYear}</span></div><h2 className="mt-8 text-2xl font-semibold tracking-[-0.035em]">{paper.title}</h2><p className="mt-4 line-clamp-5 text-sm leading-7 text-black/55">{paper.abstract}</p><div className="mt-auto pt-8"><p className="text-xs text-black/40">{paper.authors}</p><Link href={`/research/papers/${paper.slug}`} className="mt-4 inline-flex text-sm font-semibold text-blue-600">Open secure reader →</Link></div></div></article>;
}
