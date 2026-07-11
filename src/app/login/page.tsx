"use client";

import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { BsMicrosoft } from "react-icons/bs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function LoginPage() {
  return (
    <section className="flex min-h-screen flex-col bg-[#f5f5f5]">
      {/* top accent bar */}
      <div className="h-12 bg-black" />

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="flex w-full max-w-[440px] flex-col items-center">
        <div className="w-full rounded-2xl border border-black/[0.06] bg-white px-8 py-10 shadow-sm">
          {/* heading */}
          <h2 className="text-[22px] text-black/60">Welcome back to Agentix!</h2>
          <h1 className="mt-1 text-[26px] font-semibold text-black">
            Sign in to continue
          </h1>

          {/* OAuth buttons */}
          <div className="mt-8 flex flex-col gap-3">
            <Button variant="outline" className="h-12 w-full justify-center gap-3 rounded-full text-[15px] font-normal">
              <FcGoogle className="size-5" />
              Continue with Google
            </Button>
            <Button variant="outline" className="h-12 w-full justify-center gap-3 rounded-full text-[15px] font-normal">
              <FaFacebook className="size-5 text-[#1877F2]" />
              Continue with Facebook
            </Button>
            <Button variant="outline" className="h-12 w-full justify-center gap-3 rounded-full text-[15px] font-normal">
              <BsMicrosoft className="size-[18px] text-[#00A4EF]" />
              Continue with Microsoft
            </Button>
          </div>

          {/* divider */}
          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-black/10" />
            <span className="text-sm text-black/40">or</span>
            <div className="h-px flex-1 bg-black/10" />
          </div>

          {/* email form */}
          <div className="flex flex-col gap-2">
            <label className="text-[15px] font-medium text-black">Email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              className="h-12 rounded-xl border-black/10 bg-white text-[15px]"
              required
            />
          </div>

          <Button
            type="submit"
            className="mt-5 h-12 w-full rounded-xl !bg-black text-[15px] font-medium text-white shadow-none hover:!bg-black/85"
            style={{ background: "#000" }}
          >
            Continue
          </Button>

          {/* sign up link */}
          <div className="mt-8 border-t border-black/[0.06] pt-6 text-center text-sm text-black/50">
            Don&apos;t have an account?{" "}
            <Link
              href="#"
              className="font-semibold text-black transition-colors hover:underline"
            >
              Create one
            </Link>
          </div>
        </div>

        {/* Reach out to us */}
        <div className="mt-6 w-full rounded-2xl border border-black/[0.06] bg-white px-8 py-6 shadow-sm text-center">
          <p className="text-sm text-black/50">
            Need help or have questions?
          </p>
          <Link
            href="mailto:contact@agentix.ai"
            className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-semibold text-black transition-colors hover:underline"
          >
            Reach out to us
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
        </div>
      </div>
    </section>
  );
}
