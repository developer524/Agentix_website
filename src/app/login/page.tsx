import { Suspense } from "react";
import Link from "next/link";
import { authProviderAvailability } from "@/lib/auth";
import { LoginCard } from "@/components/auth/LoginCard";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f7fb] px-5 py-16 text-[#0a0e1f]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(86,182,236,0.18),transparent_32%),radial-gradient(circle_at_82%_85%,rgba(37,99,235,0.12),transparent_28%)]" />
      <Link href="/" className="absolute left-6 top-6 z-10 text-sm font-medium transition-opacity hover:opacity-60">
        ← Womo Labs
      </Link>

      <div className="relative z-10 w-full max-w-[470px]">
        <Suspense fallback={<div className="h-[560px] animate-pulse rounded-[28px] bg-white" />}>
          <LoginCard providers={authProviderAvailability} />
        </Suspense>
        <p className="mt-6 text-center text-xs leading-relaxed text-[#0a0e1f]/45">
          Access is limited to verified company email addresses. By continuing, you agree to our security and acceptable-use policies.
        </p>
      </div>
    </main>
  );
}
