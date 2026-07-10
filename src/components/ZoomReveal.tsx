"use client";

import { useEffect, useRef } from "react";

const TEXT = "WoMo Labs.";
// index range of the middle "o" (Wom[o]Labs.) used as the dive target
const O_START = 3;
const O_END = 4;

/**
 * Apple-style scroll zoom rendered entirely in canvas: the aurora visual is
 * clipped to the glyphs, and scrolling scales the vector text mask so the
 * camera dives through the middle "o". Drawing the glyphs at the current
 * zoom every frame keeps the edges crisp at any scale (a CSS-transformed
 * DOM layer would be rasterized once and turn pixelated).
 */
export function ZoomReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // scroll-driven state consumed by the canvas render loop
  const zoomRef = useRef({ scale: 1, fade: 0 });

  /* ---------- canvas: aurora clipped to the text mask ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const aurora = document.createElement("canvas");
    const actx = aurora.getContext("2d");
    if (!actx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const font = (px: number) =>
      `600 ${px}px system-ui, -apple-system, "Helvetica Neue", "Segoe UI", Arial, sans-serif`;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      aurora.width = w * dpr;
      aurora.height = h * dpr;
      actx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // WomoLabs palette: green left → cyan/blue-green right
    const BLOBS = [
      { hue: 145, r: 0.6, sx: 0.28, sy: 0.2, px: 0.18, py: 0.42 },
      { hue: 175, r: 0.55, sx: 0.22, sy: 0.26, px: 0.55, py: 0.35 },
      { hue: 190, r: 0.52, sx: 0.3, sy: 0.18, px: 0.82, py: 0.5 },
      { hue: 155, r: 0.46, sx: 0.18, sy: 0.24, px: 0.3, py: 0.7 },
      { hue: 195, r: 0.48, sx: 0.26, sy: 0.22, px: 0.9, py: 0.65 },
    ];

    const drawAurora = (t: number) => {
      // luminous green base so the glyphs stay brightly filled at any zoom
      const base = actx.createLinearGradient(0, 0, w, 0);
      base.addColorStop(0, "#0d4a30");
      base.addColorStop(0.45, "#0f5c3a");
      base.addColorStop(1, "#083d4a");
      actx.fillStyle = base;
      actx.fillRect(0, 0, w, h);
      actx.globalCompositeOperation = "lighter";

      BLOBS.forEach((b, i) => {
        const x = (b.px + Math.sin(t * 0.22 + i * 1.9) * b.sx) * w;
        const y = (b.py + Math.cos(t * 0.18 + i * 2.6) * b.sy) * h;
        const radius = b.r * Math.min(w, h) * (1 + Math.sin(t * 0.3 + i) * 0.15);
        const hue = b.hue + Math.sin(t * 0.12 + i * 1.3) * 14;
        const g = actx.createRadialGradient(x, y, 0, x, y, radius);
        g.addColorStop(0, `hsla(${hue}, 82%, 64%, 0.65)`);
        g.addColorStop(0.55, `hsla(${hue}, 76%, 48%, 0.3)`);
        g.addColorStop(1, "hsla(0, 0%, 0%, 0)");
        actx.fillStyle = g;
        actx.beginPath();
        actx.arc(x, y, radius, 0, Math.PI * 2);
        actx.fill();
      });

      actx.globalCompositeOperation = "source-over";
    };

    const drawTextShadow = (
      c: CanvasRenderingContext2D,
      strength: number,
      textLeft: number,
      baselineY: number,
      basePx: number,
    ) => {
      if (strength <= 0.01) return;

      c.save();
      c.font = font(basePx);
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      c.globalCompositeOperation = "source-over";

      const fullW = c.measureText(TEXT).width;
      const centerX = textLeft + fullW / 2;
      const floorY = baselineY + basePx * 0.04;

      // --- 1. perspective floor shadow: glyph silhouettes squashed onto the plane ---
      c.save();
      c.translate(centerX, floorY);
      c.scale(1.02, 0.12);
      c.translate(-centerX, -floorY);
      c.shadowColor = "transparent";
      c.fillStyle = `rgba(0, 0, 0, ${0.82 * strength})`;
      c.filter = `blur(${Math.max(2, basePx * 0.045)}px)`;
      c.fillText(TEXT, textLeft, baselineY);
      c.filter = "none";
      c.restore();

      // --- 1b. sharper glyph core — readable letter shapes on the floor ---
      c.save();
      c.translate(centerX, floorY);
      c.scale(1.01, 0.085);
      c.translate(-centerX, -floorY);
      c.fillStyle = `rgba(0, 0, 0, ${0.55 * strength})`;
      c.filter = `blur(${Math.max(1, basePx * 0.022)}px)`;
      c.fillText(TEXT, textLeft, baselineY);
      c.filter = "none";
      c.restore();

      // --- 2. soft penumbra: wider, lighter spread on the ground ---
      c.save();
      c.translate(centerX, floorY + basePx * 0.025);
      c.scale(1.12, 0.07);
      c.translate(-centerX, -(floorY + basePx * 0.025));
      c.fillStyle = `rgba(0, 0, 0, ${0.28 * strength})`;
      c.filter = `blur(${Math.max(4, basePx * 0.12)}px)`;
      c.fillText(TEXT, textLeft, baselineY);
      c.filter = "none";
      c.restore();

      // --- 3. contact shadow: tight dark edge hugging the letter baseline ---
      c.shadowColor = `rgba(0, 0, 0, ${0.95 * strength})`;
      c.shadowBlur = basePx * 0.028;
      c.shadowOffsetX = 0;
      c.shadowOffsetY = basePx * 0.022;
      c.fillStyle = "rgba(0, 0, 0, 0.01)";
      c.fillText(TEXT, textLeft, baselineY);

      // --- 4. faint aurora bounce on the floor (very subtle) ---
      c.shadowColor = "transparent";
      c.shadowBlur = 0;
      c.shadowOffsetY = 0;
      const pool = c.createRadialGradient(
        centerX,
        floorY + basePx * 0.02,
        0,
        centerX,
        floorY + basePx * 0.02,
        fullW * 0.46,
      );
      pool.addColorStop(0, `rgba(114, 206, 123, ${0.1 * strength})`);
      pool.addColorStop(0.55, `rgba(30, 90, 60, ${0.04 * strength})`);
      pool.addColorStop(1, "rgba(0, 0, 0, 0)");
      c.fillStyle = pool;
      c.beginPath();
      c.ellipse(
        centerX,
        floorY + basePx * 0.02,
        fullW * 0.48,
        basePx * 0.08,
        0,
        0,
        Math.PI * 2,
      );
      c.fill();

      c.restore();
    };

    // reusable offscreen layer for aurora clipped to the glyphs
    const textLayer = document.createElement("canvas");
    const tctx = textLayer.getContext("2d");
    if (!tctx) return;

    const step = (now: number) => {
      const { scale, fade } = zoomRef.current;
      drawAurora(now / 1000);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (fade < 1) {
        const basePx = Math.max(64, Math.min(w * 0.13, 220));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = font(basePx);
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";

        const cx = w / 2;
        const cy = h / 2;
        const fullW = ctx.measureText(TEXT).width;
        const preW = ctx.measureText(TEXT.slice(0, O_START)).width;
        const oW = ctx.measureText(TEXT.slice(O_START, O_END)).width;
        const xMetrics = ctx.measureText("x");
        const xHeight = xMetrics.actualBoundingBoxAscent || basePx * 0.52;

        const textLeft = cx - fullW / 2;
        const baselineY = cy + basePx * 0.35;
        const ox = textLeft + preW + oW / 2;
        const oy = baselineY - xHeight / 2;

        // fade the shadow out as the camera dives in
        const shadowStrength =
          (1 - fade * 0.6) *
          Math.pow(Math.max(0, 1 - Math.log10(Math.max(1, scale)) / 2), 2);

        // 1. black base + grounded shadow beneath the letters
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, w, h);

        // 2. aurora clipped to glyphs on an offscreen layer, composited on top
        textLayer.width = canvas.width;
        textLayer.height = canvas.height;
        tctx.setTransform(1, 0, 0, 1, 0, 0);
        tctx.clearRect(0, 0, textLayer.width, textLayer.height);
        tctx.drawImage(aurora, 0, 0);
        tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        tctx.globalCompositeOperation = "destination-in";
        tctx.save();
        tctx.translate(ox, oy);
        tctx.scale(scale, scale);
        tctx.translate(-ox, -oy);
        tctx.font = font(basePx);
        tctx.textAlign = "left";
        tctx.textBaseline = "alphabetic";
        tctx.fillStyle = "#fff";
        tctx.fillText(TEXT, textLeft, baselineY);
        tctx.restore();
        tctx.globalCompositeOperation = "source-over";

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(textLayer, 0, 0);

        // dissolve: crossfade the unmasked aurora back in
        if (fade > 0) {
          ctx.globalAlpha = fade;
          ctx.drawImage(aurora, 0, 0);
          ctx.globalAlpha = 1;
        }
      } else {
        ctx.drawImage(aurora, 0, 0);
      }

      raf = requestAnimationFrame(step);
    };

    resize();
    raf = requestAnimationFrame(step);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  /* ---------- scroll-driven zoom + full-bleed expand ---------- */
  useEffect(() => {
    const section = sectionRef.current;
    const caption = captionRef.current;
    const dim = dimRef.current;
    const frame = frameRef.current;
    const card = cardRef.current;
    if (!section || !caption || !dim || !frame || !card) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = Math.max(1, rect.height - vh);
      const p = Math.min(1, Math.max(0, -rect.top / total));

      // expand from inset card → full viewport as the page rises into view
      // (0 → ~0.12 of the zoom section scroll)
      const expand = reduced ? 1 : Math.min(1, Math.max(0, -rect.top / (vh * 0.55)));
      const insetX = (1 - expand) * Math.min(24, window.innerWidth * 0.015);
      const insetY = (1 - expand) * 8;
      const radius = (1 - expand) * Math.min(36, window.innerWidth * 0.022);
      frame.style.paddingLeft = `${insetX}px`;
      frame.style.paddingRight = `${insetX}px`;
      frame.style.paddingTop = `${insetY}px`;
      frame.style.paddingBottom = `${insetY}px`;
      card.style.borderRadius = `${radius}px`;
      card.style.boxShadow =
        expand < 0.98
          ? `inset 0 1px 0 rgba(255,255,255,${0.09 * (1 - expand)}), 0 24px 60px -24px rgba(0,0,0,${0.45 * (1 - expand)})`
          : "none";

      if (reduced) {
        zoomRef.current.scale = 1;
        zoomRef.current.fade = p > 0.5 ? 1 : 0;
        caption.style.opacity = p > 0.5 ? "1" : "0";
        dim.style.opacity = p > 0.5 ? "0.85" : "0";
        return;
      }

      // phase 1 (0 → .72): exponential dive through the "o"
      const zt = Math.min(1, p / 0.72);
      zoomRef.current.scale = Math.pow(90, zt * zt);

      // phase 2 (.56 → .74): mask dissolves while inside the counter of the
      // "o", so the black hole melts into the full visual
      zoomRef.current.fade = Math.min(1, Math.max(0, (p - 0.56) / 0.18));

      // phase 3 (.78 → .94): background dims and the gradient caption rises
      const ct = Math.min(1, Math.max(0, (p - 0.78) / 0.16));
      dim.style.opacity = `${ct * 0.85}`;
      caption.style.opacity = `${ct}`;
      caption.style.transform = `translateY(${(1 - ct) * 40}px)`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative z-[3] h-[340vh]">
      {/* starts as an inset card, expands to full-bleed as it rises */}
      <div
        ref={frameRef}
        className="sticky top-0 z-[1] h-screen bg-white will-change-[padding]"
        style={{
          paddingLeft: "clamp(0.75rem, 1.25vw, 1.5rem)",
          paddingRight: "clamp(0.75rem, 1.25vw, 1.5rem)",
          paddingTop: "0.5rem",
          paddingBottom: "0.5rem",
        }}
      >
        <div
          ref={cardRef}
          className="relative h-full overflow-hidden bg-black will-change-[border-radius,box-shadow]"
          style={{
            borderRadius: "clamp(20px, 2.2vw, 36px)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.09), 0 24px 60px -24px rgba(0,0,0,0.45)",
          }}
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

          <div
            ref={dimRef}
            className="pointer-events-none absolute inset-0 bg-black opacity-0"
          />

          <div
            ref={captionRef}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center opacity-0"
          >
            <span className="font-sf text-[13px] font-medium tracking-wide text-white/80 sm:text-sm">
              The Enterprise World Model
            </span>
            <h2 className="text-aurora font-sf pb-2 text-5xl font-bold leading-[1.06] sm:text-7xl lg:text-[92px]">
              Winning Outcomes.
              <br />
              Measurable Output.
            </h2>

          </div>
        </div>
      </div>
    </section>
  );
}
