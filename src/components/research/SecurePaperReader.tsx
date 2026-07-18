"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import type { ResearchPublication } from "@/lib/research-catalog";
import { Logo } from "@/components/Logo";

type WatermarkPoint = { left: number; top: number; rotation: number };
const initialWatermarks: WatermarkPoint[] = Array.from({ length: 12 }, (_, index) => ({ left: 8 + (index % 3) * 33, top: 5 + Math.floor(index / 3) * 28, rotation: -28 }));

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  return `${local.slice(0, 1)}${"*".repeat(Math.max(3, Math.min(8, local.length - 1)))}@${domain}`;
}

export function SecurePaperReader({ publication, readerName, readerEmail, accessId }: { publication: ResearchPublication; readerName: string; readerEmail: string; accessId: string }) {
  const [viewTimestamp, setViewTimestamp] = useState("");
  const [watermarkPoints, setWatermarkPoints] = useState(initialWatermarks);
  const sessionIdRef = useRef<string | null>(null);
  const currentPageRef = useRef(1);
  const pageStartedAtRef = useRef(Date.now());
  const pendingActiveSecondsRef = useRef(0);
  const completionRef = useRef(0);
  useEffect(() => {
    const totalPages = publication.sections.length;
    let disposed = false;
    const send = (payload: Record<string, unknown>) => fetch("/api/research/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", keepalive: true, body: JSON.stringify(payload) });
    const sendActivity = (activityType: string, metadata?: Record<string, string | number | boolean | null>, durationSeconds?: number) => {
      if (!sessionIdRef.current) return;
      void send({ action: "activity", sessionId: sessionIdRef.current, activityType, pageNumber: currentPageRef.current, durationSeconds, metadata });
    };
    const flushHeartbeat = (action: "heartbeat" | "end" = "heartbeat") => {
      if (!sessionIdRef.current) return;
      const activeSeconds = pendingActiveSecondsRef.current;
      pendingActiveSecondsRef.current = 0;
      void send({ action, sessionId: sessionIdRef.current, pageNumber: currentPageRef.current, activeSeconds, completionPercent: completionRef.current });
    };
    void send({ action: "start", paperSlug: publication.slug, totalPages }).then(async (response) => {
      if (!response.ok || disposed) return;
      const data = (await response.json()) as { sessionId?: string };
      sessionIdRef.current = data.sessionId ?? null;
      if (sessionIdRef.current) sendActivity("PAGE_VIEW");
    });

    const blockContextMenu = (event: MouseEvent) => event.preventDefault();
    const trackCopy = (event: ClipboardEvent) => { event.preventDefault(); sendActivity("COPY_ATTEMPT"); };
    const blockSaveAndPrint = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const modified = event.metaKey || event.ctrlKey;
      if (modified && ["s", "p", "u"].includes(key)) {
        event.preventDefault();
        sendActivity(key === "p" ? "PRINT_ATTEMPT" : "SHORTCUT_ATTEMPT", { key });
      }
      if (event.key === "F12" || (modified && event.shiftKey && ["i", "j", "c"].includes(key))) {
        event.preventDefault();
        sendActivity("DEVTOOLS_SHORTCUT", { key: event.key });
      }
    };
    const handleVisibility = () => {
      if (document.hidden) { sendActivity("TAB_HIDDEN"); flushHeartbeat(); }
    };
    const handleBeforePrint = () => sendActivity("PRINT_ATTEMPT", { source: "beforeprint" });
    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("copy", trackCopy);
    document.addEventListener("keydown", blockSaveAndPrint);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("beforeprint", handleBeforePrint);
    const updateTimestamp = () => setViewTimestamp(new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York", timeZoneName: "short" }).format(new Date()));
    updateTimestamp();
    const timestampTimer = window.setInterval(updateTimestamp, 60_000);
    let watermarkTimer = 0;
    const moveWatermarks = () => {
      setWatermarkPoints(initialWatermarks.map((point) => ({ left: Math.max(2, Math.min(88, point.left + (Math.random() * 18 - 9))), top: Math.max(2, Math.min(92, point.top + (Math.random() * 14 - 7))), rotation: -34 + Math.random() * 12 })));
      watermarkTimer = window.setTimeout(moveWatermarks, 15_000 + Math.random() * 15_000);
    };
    watermarkTimer = window.setTimeout(moveWatermarks, 15_000 + Math.random() * 15_000);
    let inactivityTimer = window.setTimeout(() => { flushHeartbeat("end"); void signOut({ callbackUrl: `/login?callbackUrl=${encodeURIComponent(`/research/papers/${publication.slug}`)}` }); }, 15 * 60_000);
    const resetInactivity = () => { window.clearTimeout(inactivityTimer); inactivityTimer = window.setTimeout(() => { flushHeartbeat("end"); void signOut({ callbackUrl: `/login?callbackUrl=${encodeURIComponent(`/research/papers/${publication.slug}`)}` }); }, 15 * 60_000); };
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach((name) => window.addEventListener(name, resetInactivity, { passive: true }));
    const activeTimer = window.setInterval(() => { if (!document.hidden && document.hasFocus()) pendingActiveSecondsRef.current += 1; }, 1_000);
    const heartbeatTimer = window.setInterval(() => flushHeartbeat(), 15_000);
    const pages = Array.from(document.querySelectorAll<HTMLElement>("[data-paper-page]"));
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const nextPage = Number((visible.target as HTMLElement).dataset.paperPage || 1);
      if (nextPage === currentPageRef.current) return;
      const elapsed = Math.max(0, Math.round((Date.now() - pageStartedAtRef.current) / 1000));
      sendActivity("PAGE_VIEW", { transitionTo: nextPage }, elapsed);
      currentPageRef.current = nextPage;
      pageStartedAtRef.current = Date.now();
      completionRef.current = Math.max(completionRef.current, Math.round((nextPage / totalPages) * 100));
    }, { threshold: [0.55, 0.75] });
    pages.forEach((page) => observer.observe(page));
    const handleUnload = () => flushHeartbeat("end");
    window.addEventListener("pagehide", handleUnload);
    return () => {
      disposed = true;
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("copy", trackCopy);
      document.removeEventListener("keydown", blockSaveAndPrint);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.clearInterval(timestampTimer);
      window.clearInterval(activeTimer);
      window.clearInterval(heartbeatTimer);
      window.clearTimeout(watermarkTimer);
      window.clearTimeout(inactivityTimer);
      ["pointerdown", "keydown", "scroll", "touchstart"].forEach((name) => window.removeEventListener(name, resetInactivity));
      window.removeEventListener("pagehide", handleUnload);
      observer.disconnect();
      flushHeartbeat("end");
    };
  }, [publication.sections.length, publication.slug]);

  const repeatedWatermark = `${readerName}\n${maskEmail(readerEmail)}\nAccess ID: ${accessId}${viewTimestamp ? `\n${viewTimestamp}` : ""}\nCONFIDENTIAL`;

  return (
    <article className="secure-paper relative select-none overflow-hidden border border-black/10 bg-[#f3f0eb] text-[#171717] shadow-[0_35px_100px_rgba(0,0,0,0.34)]" aria-label={`Full paper: ${publication.title}`}>
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden opacity-[0.075]" aria-hidden>
        {watermarkPoints.map((point, index) => <span key={index} className="absolute w-48 whitespace-pre-line text-center font-mono text-[9px] font-semibold uppercase leading-4 tracking-[0.12em] transition-all duration-[1800ms]" style={{ left: `${point.left}%`, top: `${point.top}%`, transform: `translate(-50%, -50%) rotate(${point.rotation}deg)` }}>{repeatedWatermark}</span>)}
      </div>
      <div className="relative z-0 p-7 sm:p-12 lg:p-16">
        <PaperHeader publication={publication} />
        <div className="mx-auto mt-14 max-w-[720px] space-y-14">
          {publication.sections.map((section, index) => (
            <section key={section.heading} data-paper-page={index + 1}>
              <div className="flex items-baseline gap-4"><span className="font-mono text-[9px] text-blue-700/60">{String(index + 1).padStart(2, "0")}</span><h2 className="text-2xl font-medium tracking-[-0.035em] sm:text-3xl">{section.heading}</h2></div>
              <div className="mt-6 space-y-5">{section.paragraphs.map((paragraph) => <p key={paragraph} className="text-[15px] leading-8 text-black/72">{paragraph}</p>)}</div>
            </section>
          ))}
        </div>
        <div className="mx-auto mt-16 max-w-[720px] border-t border-black/15 pt-6 font-mono text-[9px] uppercase tracking-[0.14em] text-black/38">Licensed to {readerName} · {maskEmail(readerEmail)} · Access {accessId} · Viewing only</div>
      </div>
    </article>
  );
}

export function PaperHeader({ publication }: { publication: ResearchPublication }) {
  return <header><div className="flex items-center justify-between border-b border-black/15 pb-4 font-mono text-[9px] uppercase tracking-[0.2em] text-black/45"><span className="flex items-center gap-2"><Logo size={18} /> Womo Labs&nbsp; | &nbsp;Research</span><span>{publication.number}</span></div><div className="mx-auto mt-12 max-w-[720px]"><p className="font-mono text-[9px] uppercase tracking-[0.2em] text-blue-700/65">{publication.category}</p><h1 className="mt-5 text-4xl font-medium leading-[1.02] tracking-[-0.05em] sm:text-6xl">{publication.title}</h1><p className="mt-6 text-base leading-7 text-black/58">{publication.subtitle}</p><div className="mt-7 h-px w-12 bg-[#d84b2f]" /><p className="mt-5 font-mono text-[9px] uppercase leading-5 tracking-[0.08em] text-black/42">{publication.authors} · {publication.date} · {publication.readingTime}</p></div></header>;
}
