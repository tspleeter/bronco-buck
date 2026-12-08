"use client";

// Minimal Umami typing so we can call the global tracker safely from TS.
type UmamiData = Record<string, string | number | boolean>;
declare global {
  interface Window {
    umami?: { track: (event: string, data?: UmamiData) => void };
  }
}

/**
 * Fire an Umami custom event. Safe no-op on the server, when Umami isn't
 * configured, or when the script is blocked / not yet loaded.
 *
 * Funnel events used on the site:
 *   builder_open → add_to_cart → checkout_start → purchase  (+ share_build)
 */
export function trackEvent(event: string, data?: UmamiData): void {
  if (typeof window === "undefined") return;
  if (window.umami) {
    send(event, data);
    return;
  }
  // Umami's script loads afterInteractive, so events fired on mount of the
  // first page (e.g. builder_open when an ad lands straight on /build) used to
  // be dropped. Queue them and flush once the tracker appears (Dec 8 2026).
  pending.push([event, data]);
  if (!flushTimer) {
    let tries = 0;
    flushTimer = window.setInterval(() => {
      tries += 1;
      if (window.umami) {
        for (const [e, d] of pending.splice(0)) send(e, d);
      }
      if (window.umami || tries >= 60) {
        // give up after ~15 s (script blocked or Umami not configured)
        window.clearInterval(flushTimer);
        flushTimer = undefined;
        pending.length = 0;
      }
    }, 250);
  }
}

const pending: [string, UmamiData | undefined][] = [];
let flushTimer: number | undefined;

function send(event: string, data?: UmamiData): void {
  try {
    window.umami?.track(event, data);
  } catch {
    // never let analytics break the page
  }
}
