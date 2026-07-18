"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { BsMicrosoft } from "react-icons/bs";

type ProviderAvailability = {
  google: boolean;
  microsoft: boolean;
  email: boolean;
  development: boolean;
};

const ERROR_COPY: Record<string, string> = {
  AccessDenied: "Use a verified company email address to continue.",
  OAuthAccountNotLinked: "This email is already linked to another sign-in method.",
  Verification: "That sign-in link is invalid or has expired. Request a new one.",
  Configuration: "Authentication is not configured yet. Contact the Womo Labs team.",
};

export function LoginCard({ providers }: { providers: ProviderAvailability }) {
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/research";
  const error = params.get("error");
  const verify = params.get("verify") === "1";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [localError, setLocalError] = useState("");

  const oauth = async (provider: "google" | "azure-ad") => {
    setBusy(provider);
    await signIn(provider, { callbackUrl });
    setBusy(null);
  };

  const submitEmail = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError("");
    setBusy("email");

    const provider = providers.email ? "email" : providers.development ? "development" : null;
    if (!provider) {
      setLocalError("Email sign-in has not been configured by an administrator.");
      setBusy(null);
      return;
    }

    const result = await signIn(provider, {
      email,
      callbackUrl,
      redirect: false,
    });

    if (result?.error) setLocalError("Use a valid company email address to continue.");
    else if (result?.url) window.location.href = result.url;
    setBusy(null);
  };

  const anyProvider = providers.google || providers.microsoft || providers.email || providers.development;

  return (
    <section className="rounded-[28px] border border-black/[0.07] bg-white p-7 shadow-[0_28px_90px_rgba(15,23,42,0.12)] sm:p-10">
      <div className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563eb]">Secure workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Sign in to Womo Labs</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#0a0e1f]/58">
          Continue with your company identity. Personal email providers are not accepted.
        </p>
      </div>

      {(error || localError || verify) && (
        <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${verify ? "border-sky-200 bg-sky-50 text-sky-900" : "border-red-200 bg-red-50 text-red-800"}`}>
          {verify ? "Check your work inbox for a secure sign-in link." : localError || ERROR_COPY[error ?? ""] || "We could not complete sign-in. Try again."}
        </div>
      )}

      <div className="space-y-3">
        {providers.google && (
          <button type="button" onClick={() => oauth("google")} disabled={Boolean(busy)} className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-black/10 bg-white text-sm font-medium transition hover:bg-black/[0.025] disabled:opacity-50">
            <FcGoogle className="size-5" />
            {busy === "google" ? "Connecting…" : "Continue with Google Workspace"}
          </button>
        )}
        {providers.microsoft && (
          <button type="button" onClick={() => oauth("azure-ad")} disabled={Boolean(busy)} className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-black/10 bg-white text-sm font-medium transition hover:bg-black/[0.025] disabled:opacity-50">
            <BsMicrosoft className="size-[17px] text-[#00A4EF]" />
            {busy === "azure-ad" ? "Connecting…" : "Continue with Microsoft Entra"}
          </button>
        )}
      </div>

      {(providers.email || providers.development) && (
        <>
          {(providers.google || providers.microsoft) && (
            <div className="my-6 flex items-center gap-4"><span className="h-px flex-1 bg-black/10" /><span className="text-xs text-black/35">or</span><span className="h-px flex-1 bg-black/10" /></div>
          )}
          <form onSubmit={submitEmail}>
            <label htmlFor="work-email" className="text-sm font-medium">Work email</label>
            <input id="work-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required className="mt-2 h-12 w-full rounded-xl border border-black/10 px-4 text-sm outline-none transition focus:border-[#2563eb] focus:ring-4 focus:ring-[#2563eb]/10" />
            <button type="submit" disabled={Boolean(busy)} className="mt-4 h-12 w-full rounded-xl bg-[#0a0e1f] text-sm font-semibold text-white transition hover:bg-[#18213a] disabled:opacity-50">
              {busy === "email" ? "Verifying…" : providers.development && !providers.email ? "Continue in development" : "Email me a secure link"}
            </button>
          </form>
        </>
      )}

      {!anyProvider && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
          Authentication providers are not configured. Add OAuth or SMTP credentials from <code className="font-mono text-xs">.env.example</code>.
        </div>
      )}

      <div className="mt-7 flex items-center justify-between border-t border-black/[0.06] pt-6 text-xs text-black/45">
        <span>Enterprise identity only</span>
        <a href="mailto:hello@agentix.pro" className="font-medium text-black/70 hover:text-black">Need help?</a>
      </div>
    </section>
  );
}
