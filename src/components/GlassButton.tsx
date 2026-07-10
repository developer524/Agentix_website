import { ReactNode } from "react";

type GlassButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "light" | "dark" | "ghost";
  showArrow?: boolean;
  className?: string;
};

export function GlassButton({
  href,
  children,
  variant = "light",
  showArrow = true,
  className = "",
}: GlassButtonProps) {
  return (
    <a
      href={href}
      className={`btn-glass btn-glass-${variant} group ${className}`}
    >
      <span className="btn-glass-label">{children}</span>
      {showArrow && (
        <span className="btn-glass-icon" aria-hidden>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14" />
            <path d="M13 6l6 6-6 6" />
          </svg>
        </span>
      )}
    </a>
  );
}
