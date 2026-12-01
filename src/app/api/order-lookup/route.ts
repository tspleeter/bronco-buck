import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { findOrderByInvoice } from "@/lib/orders-db";
import { parseInvoiceNumber, toPublicInvoice } from "@/lib/invoice";

// Public customer invoice lookup (Dec 2026): email + BTD invoice number.
// Both must match. Same generic 404 for every miss so it can't be used to
// probe which emails or invoice numbers exist. Light per-IP throttle (per
// warm Lambda; best effort).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRIES = 10;
const tries = new Map<string, number[]>();

function throttled(ip: string): boolean {
  const now = Date.now();
  const recent = (tries.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  tries.set(ip, recent);
  return recent.length > MAX_TRIES;
}

const NOT_FOUND =
  "We couldn't find an order with that email and invoice number. Check both against your confirmation email, or email orders@buckthatduck.com.";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (throttled(ip)) {
    return NextResponse.json(
      { message: "Too many tries. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: { email?: unknown; invoice?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Bad request" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const prefix = typeof body.invoice === "string" ? parseInvoiceNumber(body.invoice) : null;
  if (!email || !email.includes("@") || !prefix) {
    return NextResponse.json(
      { message: "Enter the email you ordered with and your invoice number (BTD-XXXXXXXX)." },
      { status: 400 }
    );
  }

  try {
    const order = await findOrderByInvoice(prefix, email);
    if (!order) return NextResponse.json({ message: NOT_FOUND }, { status: 404 });
    return NextResponse.json(toPublicInvoice(order));
  } catch (err) {
    console.error("Order lookup failed:", err);
    return NextResponse.json({ message: "Lookup failed. Please try again." }, { status: 500 });
  }
}
