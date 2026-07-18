import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Header } from "@/components/Header";
import { requireAdmin } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { reviewResearchRequest } from "@/app/research/actions";
import { addOrganizationDomain, toggleOrganizationDomain } from "@/app/admin/actions";
import { getPublication } from "@/lib/research-catalog";

export const dynamic = "force-dynamic";

export default async function ResearchAdminPage() {
  await requireAdmin();
  const [requests, pendingCount, grantCount, previewViews, fullViews, submissions, users, domains, recentReads] = await Promise.all([
    prisma.researchRequest.findMany({ include: { requester: true, reviewer: true }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 100 }),
    prisma.researchRequest.count({ where: { status: "PENDING" } }),
    prisma.researchGrant.count({ where: { revokedAt: null } }),
    prisma.researchEvent.count({ where: { eventType: "PREVIEW_VIEW" } }),
    prisma.researchEvent.count({ where: { eventType: "FULL_PAPER_VIEW" } }),
    prisma.researchEvent.count({ where: { eventType: "REQUEST_SUBMITTED" } }),
    prisma.user.findMany({ include: { _count: { select: { researchEvents: true, researchGrants: true, viewSessions: true } } }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.organizationDomain.findMany({ orderBy: [{ isActive: "desc" }, { organizationName: "asc" }] }),
    prisma.researchViewSession.findMany({ include: { user: true }, orderBy: { startedAt: "desc" }, take: 20 }),
  ]);
  const [sessionStats, totalSessions, uniqueViewers, reachedFinal, pageActivity, suspiciousActivity] = await Promise.all([
    prisma.researchViewSession.aggregate({ _avg: { totalActiveSeconds: true, completionPercent: true } }),
    prisma.researchViewSession.count(),
    prisma.researchViewSession.groupBy({ by: ["userId"] }),
    prisma.researchViewSession.count({ where: { completionPercent: { gte: 99 } } }),
    prisma.researchPageActivity.groupBy({ by: ["pageNumber"], where: { activityType: "PAGE_VIEW", pageNumber: { not: null } }, _count: { _all: true }, _avg: { durationSeconds: true } }),
    prisma.researchPageActivity.count({ where: { activityType: { in: ["COPY_ATTEMPT", "PRINT_ATTEMPT", "SHORTCUT_ATTEMPT", "DEVTOOLS_SHORTCUT"] } } }),
  ]);
  const mostViewedPage = [...pageActivity].sort((a, b) => b._count._all - a._count._all)[0];

  return (
    <main className="min-h-screen bg-[#f4f6f9] text-[#0a0e1f]">
      <Header /><div className="h-[72px]" />
      <section className="border-b border-black/[0.06] bg-white py-14">
        <div className="container-x">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Research operations</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6"><div><h1 className="text-4xl font-semibold tracking-[-0.045em]">Access and audience</h1><p className="mt-3 text-sm text-black/50">Review people, institutional domains, publication access, and readership activity.</p></div><Link href="/research/library" className="text-sm font-medium">Open library →</Link></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"><Metric label="Pending" value={pendingCount} /><Metric label="Active grants" value={grantCount} /><Metric label="Preview opens" value={previewViews} /><Metric label="Full reads" value={fullViews} /><Metric label="Requests sent" value={submissions} /></div>
        </div>
      </section>

      <section className="container-x border-b border-black/[0.07] py-12">
        <SectionHeading eyebrow="Viewer analytics" title="Measured visibility and activity" />
        <p className="mt-3 max-w-2xl text-sm leading-6 text-black/50">These numbers describe visible pages and active-tab time. They do not claim that a person read or understood the paper.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Metric label="Unique viewers" value={uniqueViewers.length} /><Metric label="Viewing sessions" value={totalSessions} /><Metric label="Average active time" value={formatDuration(sessionStats._avg.totalActiveSeconds || 0)} /><Metric label="Average completion" value={`${Math.round(sessionStats._avg.completionPercent || 0)}%`} /><Metric label="Reached final page" value={reachedFinal} /><Metric label="Most viewed page" value={mostViewedPage?.pageNumber ? `Page ${mostViewedPage.pageNumber}` : "—"} /><Metric label="Avg time on that page" value={formatDuration(mostViewedPage?._avg.durationSeconds || 0)} /><Metric label="Security signals" value={suspiciousActivity} /></div>
      </section>

      <section className="container-x py-12">
        <SectionHeading eyebrow="Approval queue" title="Research access requests" />
        <div className="mt-6 space-y-5">{requests.length === 0 ? <Empty>No research access requests yet.</Empty> : requests.map((request) => <RequestCard key={request.id} request={request} />)}</div>
      </section>

      <section className="container-x border-t border-black/[0.07] py-12">
        <SectionHeading eyebrow="Institution registry" title="Approved email domains" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <form action={addOrganizationDomain} className="rounded-2xl border border-black/[0.07] bg-white p-6">
            <h3 className="text-lg font-semibold">Add verified organization</h3>
            <div className="mt-5 space-y-4"><AdminField label="Organization" name="organizationName" placeholder="Example University" /><AdminField label="Email domain" name="domain" placeholder="example.edu" /><label className="block text-xs font-semibold uppercase tracking-wider text-black/45">Type<select name="type" className="mt-2 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm font-normal normal-case tracking-normal"><option value="COMPANY">Company</option><option value="EDUCATION">Education</option><option value="RESEARCH">Research institution</option><option value="PARTNER">Partner</option></select></label></div>
            <button className="mt-5 h-10 rounded-full bg-[#0a0e1f] px-5 text-sm font-semibold text-white">Approve domain</button>
          </form>
          <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">{domains.length === 0 ? <Empty>No custom domains approved yet. Recognized educational suffixes still work.</Empty> : domains.map((domain) => <div key={domain.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] px-5 py-4 last:border-0"><div><p className="text-sm font-semibold">{domain.organizationName}</p><p className="mt-1 font-mono text-xs text-black/45">{domain.domain} · {domain.type.toLowerCase()}</p></div><form action={toggleOrganizationDomain}><input type="hidden" name="id" value={domain.id} /><input type="hidden" name="active" value={String(!domain.isActive)} /><button className={`rounded-full px-3 py-1.5 text-xs font-semibold ${domain.isActive ? "bg-emerald-100 text-emerald-800" : "bg-black/[0.05] text-black/50"}`}>{domain.isActive ? "Active" : "Disabled"}</button></form></div>)}</div>
        </div>
      </section>

      <section className="container-x border-t border-black/[0.07] py-12">
        <SectionHeading eyebrow="Identity records" title="People with Womo Labs accounts" />
        <div className="mt-6 overflow-x-auto rounded-2xl border border-black/[0.07] bg-white"><table className="w-full min-w-[820px] text-left text-sm"><thead className="border-b border-black/[0.07] bg-black/[0.02] text-[10px] uppercase tracking-wider text-black/40"><tr><th className="px-5 py-4">Person</th><th className="px-5 py-4">Organization</th><th className="px-5 py-4">Last login</th><th className="px-5 py-4">Paper grants</th><th className="px-5 py-4">Sessions</th><th className="px-5 py-4">Events</th></tr></thead><tbody>{users.map((user) => <tr key={user.id} className="border-b border-black/[0.05] last:border-0"><td className="px-5 py-4"><p className="font-medium">{user.name || "Unnamed user"}</p><p className="mt-1 text-xs text-black/45">{user.email}</p></td><td className="px-5 py-4 font-mono text-xs text-black/55">{user.companyDomain || "—"}</td><td className="px-5 py-4 text-xs text-black/55">{user.lastLoginAt?.toLocaleString() || "Not recorded"}</td><td className="px-5 py-4">{user._count.researchGrants}</td><td className="px-5 py-4">{user._count.viewSessions}</td><td className="px-5 py-4">{user._count.researchEvents}</td></tr>)}</tbody></table></div>
      </section>

      <section className="container-x border-t border-black/[0.07] py-12">
        <SectionHeading eyebrow="Reader activity" title="Recent approved paper opens" />
        <div className="mt-6 overflow-hidden rounded-2xl border border-black/[0.07] bg-white">{recentReads.length === 0 ? <Empty>No approved paper views recorded yet.</Empty> : recentReads.map((view) => <div key={view.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-4 last:border-0"><div><p className="text-sm font-medium">{view.user.name || view.user.email || "Unknown user"}</p><p className="mt-1 text-xs text-black/45">{view.user.email} · {getPublication(view.paperSlug)?.title || view.paperSlug} · Page {view.furthestPage}/{view.totalPages} · {formatDuration(view.totalActiveSeconds)} active</p></div><time className="text-xs text-black/40">{view.startedAt.toLocaleString()}</time></div>)}</div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) { return <div className="rounded-2xl border border-black/[0.06] bg-[#f8fafc] p-5"><div className="text-3xl font-semibold">{value}</div><div className="mt-1 text-xs text-black/45">{label}</div></div>; }
function formatDuration(value: number) { const seconds = Math.max(0, Math.round(value)); const minutes = Math.floor(seconds / 60); const remainder = seconds % 60; return minutes > 0 ? `${minutes}m ${remainder}s` : `${remainder}s`; }
function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) { return <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-600">{eyebrow}</p><h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">{title}</h2></div>; }
function Empty({ children }: { children: React.ReactNode }) { return <div className="p-10 text-center text-sm text-black/45">{children}</div>; }
function AdminField({ label, name, placeholder }: { label: string; name: string; placeholder: string }) { return <label className="block text-xs font-semibold uppercase tracking-wider text-black/45">{label}<input name={name} required placeholder={placeholder} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500" /></label>; }

type AdminRequest = Prisma.ResearchRequestGetPayload<{ include: { requester: true; reviewer: true } }>;

function RequestCard({ request }: { request: AdminRequest }) {
  const pending = request.status === "PENDING";
  const publication = request.paperSlug ? getPublication(request.paperSlug) : undefined;
  return <article className="rounded-[24px] border border-black/[0.07] bg-white p-6 shadow-[0_12px_35px_rgba(15,23,42,0.04)] sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex items-center gap-3"><h2 className="text-xl font-semibold">{request.fullName}</h2><Status status={request.status} /></div><p className="mt-1 text-sm text-black/50">{request.jobTitle} · {request.company}</p><a href={`mailto:${request.workEmail}`} className="mt-2 inline-block text-sm font-medium text-blue-600">{request.workEmail}</a>{publication && <p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">Requested: {publication.title}</p>}</div><time className="text-xs text-black/40">{request.createdAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</time></div><div className="mt-7 grid gap-6 border-t border-black/[0.06] pt-6 md:grid-cols-2"><Detail label="Research interest" value={request.researchInterest} /><Detail label="Intended use" value={request.intendedUse} /></div>{pending ? <form action={reviewResearchRequest} className="mt-7 rounded-2xl bg-[#f7f8fb] p-4"><input type="hidden" name="requestId" value={request.id} /><label className="text-xs font-semibold uppercase tracking-wider text-black/45">Internal review note<textarea name="reviewNote" rows={2} maxLength={1000} placeholder="Optional context for the audit record…" className="mt-2 w-full rounded-xl border border-black/10 bg-white p-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500" /></label><div className="mt-3 flex flex-wrap gap-3"><button name="decision" value="APPROVED" className="h-10 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700">Approve this paper</button><button name="decision" value="REJECTED" className="h-10 rounded-full border border-red-200 bg-white px-5 text-sm font-semibold text-red-700 hover:bg-red-50">Reject request</button></div></form> : <p className="mt-6 text-xs text-black/40">Reviewed {request.reviewedAt?.toLocaleString()} by {request.reviewer?.email ?? "an administrator"}{request.reviewNote ? ` · ${request.reviewNote}` : ""}</p>}</article>;
}

function Status({ status }: { status: string }) { const style = status === "PENDING" ? "bg-amber-100 text-amber-800" : status === "APPROVED" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"; return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${style}`}>{status}</span>; }
function Detail({ label, value }: { label: string; value: string }) { return <div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/35">{label}</p><p className="mt-2 whitespace-pre-line text-sm leading-6 text-black/65">{value}</p></div>; }
