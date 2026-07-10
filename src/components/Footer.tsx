import { Logo } from "./Logo";

const PRODUCT_LINKS = [
  { label: "How it works", href: "/how-it-works" },
  { label: "Proof", href: "/#resources" },
  { label: "For enterprises", href: "/how-it-works#who-its-for" },
];

const COMPANY_LINKS = [
  { label: "Careers", href: "mailto:hello@womolabs.com?subject=Careers%20at%20WoMo%20Labs" },
  { label: "Security", href: "#" },
];

const LEGAL_LINKS = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
];

export function Footer() {
  return (
    <footer className="footer-gradient relative z-[5] pt-16 pb-10 text-[#0a0e1f] sm:pt-20">
      <div className="container-x">
        <div className="border-b border-[#0a0e1f]/10 pb-12">
          <a href="#" className="inline-flex items-center gap-2.5" aria-label="WoMo home">
            <Logo size={32} />
            <span className="text-[17px] font-medium tracking-tight">WoMo</span>
          </a>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#0a0e1f]/72">
            WoMo shows you your market&apos;s next move before it happens — with the odds attached.
          </p>

          <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#0a0e1f]/60">
            <a href="mailto:hello@womolabs.com" className="text-[#0a0e1f]/85 transition-opacity hover:opacity-70">
              hello@womolabs.com
            </a>
            <span className="text-[#0a0e1f]/25" aria-hidden>
              ·
            </span>
            <a href="mailto:hello@womolabs.com" className="text-[#0a0e1f]/85 transition-opacity hover:opacity-70">
              Request briefing
            </a>
            <span className="text-[#0a0e1f]/25" aria-hidden>
              ·
            </span>
            <span>San Francisco</span>
          </p>

          <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
            <FooterColumn heading="Product" links={PRODUCT_LINKS} />
            <FooterColumn heading="Company" links={COMPANY_LINKS} />
            <FooterColumn heading="Legal" links={LEGAL_LINKS} />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
          <a
            href="#"
            aria-label="LinkedIn"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0a0e1f]/15 bg-white/35 backdrop-blur-sm transition-colors hover:bg-white/55"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#0a0e1f" aria-hidden>
              <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V24h-4V8zm7.5 0h3.8v2.2h.05c.53-1 1.83-2.2 3.77-2.2 4.03 0 4.78 2.65 4.78 6.1V24h-4v-8.5c0-2.03-.04-4.64-2.83-4.64-2.83 0-3.27 2.2-3.27 4.5V24h-4V8z" />
            </svg>
          </a>

          <p className="text-[12px] text-[#0a0e1f]/50">
            © {new Date().getFullYear()} WoMo Labs, Inc.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  heading,
  links,
}: {
  heading: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h4 className="text-xs uppercase tracking-[0.08em] text-[#0a0e1f]/48">{heading}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} className="text-[13.6px] text-[#0a0e1f]/82 transition-opacity hover:opacity-60">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
