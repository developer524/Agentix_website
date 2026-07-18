"use client";

import { useEffect } from "react";

type EventType = "CATALOG_VIEW" | "PREVIEW_VIEW" | "REQUEST_STARTED" | "FULL_PAPER_VIEW";

export function ResearchTelemetry({ eventType, paperSlug }: { eventType: EventType; paperSlug?: string }) {
  useEffect(() => {
    const date = new Date().toISOString().slice(0, 10);
    const key = `agentix-research:${date}:${eventType}:${paperSlug ?? "catalog"}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");

    void fetch("/api/research/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, paperSlug }),
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => sessionStorage.removeItem(key));
  }, [eventType, paperSlug]);

  return null;
}
