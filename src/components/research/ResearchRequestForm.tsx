"use client";

import { useActionState } from "react";
import { submitResearchRequest, type ActionState } from "@/app/research/actions";

const initialState: ActionState = { ok: false, message: "" };

export function ResearchRequestForm({ name = "", email = "", paper }: { name?: string | null; email?: string | null; paper?: { slug: string; title: string } }) {
  const [state, action, pending] = useActionState(submitResearchRequest, initialState);

  return (
    <form action={action} className="rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,0.08)] sm:p-8">
      {paper && <><input type="hidden" name="paperSlug" value={paper.slug} /><div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-600">Requested publication</p><p className="mt-1 text-sm font-medium text-[#0a0e1f]">{paper.title}</p></div></>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="fullName" defaultValue={name ?? ""} autoComplete="name" />
        <Field label={email ? "Verified work email" : "Institutional work email"} name="email" type="email" defaultValue={email ?? ""} readOnly={Boolean(email)} autoComplete="email" placeholder="you@company.com" />
        <Field label="Company" name="company" autoComplete="organization" />
        <Field label="Role / title" name="jobTitle" autoComplete="organization-title" />
      </div>
      <TextArea label="What research are you interested in?" name="researchInterest" placeholder="Topics, systems, or questions you are evaluating…" />
      <TextArea label="How will your organization use it?" name="intendedUse" placeholder="Describe the initiative, decision, or evaluation this research will support…" />

      {state.message && (
        <p className={`mt-5 rounded-xl px-4 py-3 text-sm ${state.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>{state.message}</p>
      )}

      <button disabled={pending || state.ok} className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-[#0a0e1f] px-6 text-sm font-semibold text-white transition hover:bg-[#1a2640] disabled:cursor-not-allowed disabled:opacity-45">
        {pending ? "Sending request…" : state.ok ? "Request sent" : "Request research access"}
      </button>
      <p className="mt-4 text-xs leading-relaxed text-[#0a0e1f]/45">Requests are reviewed by a person. Your submission and every access decision are recorded for security and audit purposes.</p>
    </form>
  );
}

function Field({ label, name, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  return <label className="text-sm font-medium text-[#0a0e1f]">{label}<input name={name} required className="mt-2 h-12 w-full rounded-xl border border-black/10 bg-white px-4 text-sm font-normal outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-black/[0.035] disabled:text-black/50" {...props} /></label>;
}

function TextArea({ label, name, placeholder }: { label: string; name: string; placeholder: string }) {
  return <label className="mt-5 block text-sm font-medium text-[#0a0e1f]">{label}<textarea name={name} required minLength={20} maxLength={1500} placeholder={placeholder} rows={5} className="mt-2 w-full resize-y rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-normal leading-relaxed outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></label>;
}
