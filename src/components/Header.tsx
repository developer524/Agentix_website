"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { GlassButton } from "./GlassButton";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { label: "Platform", href: "/how-it-works#what-womo-labs-is" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Solutions", href: "/how-it-works#who-its-for" },
  { label: "Research", href: "/research" },
];

export function Header() {
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;

      // always show near the top of the page
      if (y < 24) {
        setVisible(true);
      } else if (delta > 6) {
        // scrolling down — hide
        setVisible(false);
        setMenuOpen(false);
      } else if (delta < -6) {
        // scrolling up — show
        setVisible(true);
      }

      lastY.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-black/[0.04] bg-white/90 backdrop-blur-xl transition-transform duration-300 ease-out dark:border-white/[0.08] dark:bg-[#1c1c1e]/90 ${
        visible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between gap-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Logo size={30} />
          <span className="text-[17px] font-medium tracking-tight dark:text-[#f5f5f7]">
            Womo Labs
          </span>
        </Link>

        <nav className="hidden flex-1 items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[14px] text-black transition-opacity hover:opacity-60 dark:text-[#f5f5f7]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {status !== "loading" && (session ? (
            <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="px-2 text-[13px] font-medium text-black/65 transition hover:text-black dark:text-white/70 dark:hover:text-white">
              Sign out
            </button>
          ) : (
            <GlassButton href="/login" variant="ghost" showArrow={false}>Log in</GlassButton>
          ))}
          {session?.user.role === "ADMIN" && (
            <GlassButton href="/admin/research" variant="ghost" showArrow={false}>Admin</GlassButton>
          )}
          <GlassButton href="mailto:hello@agentix.pro" variant="light">
            Request a briefing
          </GlassButton>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span
            className={`h-px w-6 bg-black transition-transform dark:bg-white ${
              menuOpen ? "translate-y-[3.5px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-px w-6 bg-black transition-transform dark:bg-white ${
              menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
            }`}
          />
        </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-black/10 bg-white dark:border-white/10 dark:bg-[#1c1c1e] md:hidden">
          <nav className="container-x flex flex-col gap-4 py-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-base dark:text-[#f5f5f7]"
              >
                {link.label}
              </Link>
            ))}
            {session ? (
              <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="w-fit text-base dark:text-[#f5f5f7]">Sign out</button>
            ) : (
              <Link href="/login" onClick={() => setMenuOpen(false)} className="text-base dark:text-[#f5f5f7]">Log in</Link>
            )}
            <GlassButton href="mailto:hello@agentix.pro" variant="light" className="mt-2 w-fit">
              Request a briefing
            </GlassButton>
          </nav>
        </div>
      )}
    </header>
  );
}
