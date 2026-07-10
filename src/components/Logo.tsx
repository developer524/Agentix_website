type LogoProps = {
  size?: number;
  className?: string;
};

export function Logo({ size = 28, className = "" }: LogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/womo-logo.png"
      alt=""
      width={size}
      height={size}
      loading="eager"
      className={`rounded-[22%] ${className}`}
      aria-hidden
    />
  );
}
