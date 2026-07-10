type LogoProps = {
  size?: number;
  className?: string;
};

export function Logo({ size = 28, className = "" }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id="ag-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="ag-inner" x1="12" y1="8" x2="28" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>

      {/* outer rounded square */}
      <rect x="1" y="1" width="38" height="38" rx="10" stroke="url(#ag-grad)" strokeWidth="2" fill="none" />

      {/* network lines */}
      <line x1="10" y1="30" x2="20" y2="10" stroke="url(#ag-inner)" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <line x1="30" y1="30" x2="20" y2="10" stroke="url(#ag-inner)" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <line x1="10" y1="30" x2="30" y2="30" stroke="url(#ag-inner)" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
      <line x1="20" y1="10" x2="32" y2="18" stroke="url(#ag-inner)" strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />
      <line x1="32" y1="18" x2="30" y2="30" stroke="url(#ag-inner)" strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />

      {/* stylized A shape */}
      <path
        d="M20 8 L10 32 L14.5 32 L17 25 L23 25 L25.5 32 L30 32 Z"
        fill="url(#ag-grad)"
      />
      {/* crossbar */}
      <rect x="15.5" y="21" width="9" height="2.2" rx="1" fill="#0a0e1f" opacity="0.85" />

      {/* agent node dots */}
      <circle cx="20" cy="8" r="2.2" fill="url(#ag-inner)" />
      <circle cx="32" cy="18" r="1.6" fill="#22d3ee" opacity="0.7" />
      <circle cx="8" cy="18" r="1.4" fill="#a78bfa" opacity="0.6" />
    </svg>
  );
}
