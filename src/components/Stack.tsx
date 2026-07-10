"use client";

import { ReactNode, useEffect, useRef } from "react";

/**
 * Stacked-page scroll: the section pins once it has fully scrolled
 * (top for short sections, bottom for tall ones) so the next section
 * slides up over it like a card. Sticky offset is measured per section:
 * top = min(0, viewportHeight - sectionHeight).
 */
export function Stack({
  children,
  layer,
  className = "",
}: {
  children: ReactNode;
  layer: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const set = () => {
      el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
    };

    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    window.addEventListener("resize", set);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
    };
  }, []);

  return (
    // wrapper scopes the sticky containing block to this section's own
    // height — without it, the child's containing block is <main> (the
    // whole page), so it never unsticks and stays pinned over everything
    // scrolled after it.
    <div>
      <div
        ref={ref}
        className={`stack-card sticky ${className}`}
        style={{ zIndex: layer }}
      >
        {children}
      </div>
    </div>
  );
}
