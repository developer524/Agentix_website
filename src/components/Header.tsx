"use client";

import { useEffect, useRef, useState } from "react";
import { GlassButton } from "./GlassButton";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { label: "What WoMo is", href: "#what-womo-is" },
  { label: "Why it matters", href: "#why-it-matters" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Who it's for", href: "#who-its-for" },
  { label: "What it replaces", href: "#what-it-replaces" },
  { label: "Proof", href: "#resources" },
];

export function Header() {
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
        <a href="#" className="flex shrink-0 items-center gap-2.5">
          <Logo size={30} />
          <span className="text-[17px] font-medium tracking-tight dark:text-[#f5f5f7]">
            WoMo
          </span>
        </a>

        <nav className="hidden flex-1 items-center gap-5 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13px] text-black transition-opacity hover:opacity-60 dark:text-[#f5f5f7]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <GlassButton href="#" variant="ghost" showArrow={false}>
            Log in
          </GlassButton>
          <GlassButton href="mailto:contact@womolabs.ai" variant="light">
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
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-base dark:text-[#f5f5f7]"
              >
                {link.label}
              </a>
            ))}
            <GlassButton href="mailto:contact@womolabs.ai" variant="light" className="mt-2 w-fit">
              Request a briefing
            </GlassButton>
          </nav>
        </div>
      )}
    </header>
  );
}
