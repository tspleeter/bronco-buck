"use client";

/**
 * Customer order lookup (Dec 1 2026). Email + invoice number (BTD-XXXXXXXX)
 * → POST /api/order-lookup → printable invoice, same content as the emailed
 * invoice, plus order status and tracking. `?invoice=BTD-…` prefills the
 * invoice number (the invoice email links here that way).
 */

import { useEffect, useState } from "react";
import type { OrderItem, OrderStatus } from "@/types/order";
import { invoiceNumberFor, type PublicInvoice } from "@/lib/invoice";
import { shipToName } from "@/lib/gift";
import { getBuildSummary } from "@/lib/summary";
import { CARRIER_LABELS } from "@/lib/shipping";
import { BUSINESS } from "@/lib/seo";
import broncoConfigJson from "@/data/bronco-config.json";
import type { ProductConfig } from "@/types/product";
const broncoConfig = broncoConfigJson as ProductConfig;

const INK = "#111";
const SOFT = "#555";
const LINE = "#d6d3d1";
const GOLD = "#CA8A04";

const STATUS_TEXT: Record<OrderStatus, string> = {
  pending: "Received",
  paid: "Paid, in the print queue",
  processing: "Printing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const money = (n: number) => `$${n.toFixed(2)}`;

function itemDetails(item: OrderItem): string[] {
  const lines = getBuildSummary(broncoConfig, {
    productId: item.productId,
    selectedOptions: item.selectedOptions,
    customFields: item.customFields,
  }).map((s) => `${s.groupName}: ${s.optionName}`);
  const plate = item.customFields?.nameplateText;
  if (typeof plate === "string" && plate.trim()) lines.push(`Nameplate Text: ${plate}`);
  return lines;
}

function Row({ label, value, strong, gold }: { label: string; value: string; strong?: boolean; gold?: boolean }) {
  return (
    <tr style={strong ? { borderTop: `2px solid ${INK}` } : undefined}>
      <td style={{ padding: strong ? "10px 0 0" : "3px 0", fontWeight: strong ? 800 : 400, fontSize: strong ? 16 : 14, color: strong ? INK : SOFT }}>{label}</td>
      <td style={{ padding: strong ? "10px 0 0" : "3px 0", textAlign: "right", fontWeight: strong ? 800 : 600, fontSize: strong ? 16 : 14, color: gold ? GOLD : INK }}>{value}</td>
    </tr>
  );
}

const eyebrow: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 700,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: SOFT,
  marginBottom: 6,
};

function Invoice({ order }: { order: PublicInvoice }) {
  const p = order.pricing;
  const c = order.customer;
  const issued = new Date(order.createdAt).toLocaleDateString("en-US", { dateStyle: "long" });
  const shipped = order.status === "shipped" || order.status === "delivered";

  return (
    <div
      className="btd-invoice"
      style={{ background: "#fff", color: INK, width: "100%", maxWidth: "8.5in", boxSizing: "border-box", padding: "0.6in 0.6in", margin: "0 auto", fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", borderBottom: `3px solid ${INK}`, paddingBottom: 14 }}>
        <div>
          <div style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, letterSpacing: "-0.02em", fontSize: 32, lineHeight: 1 }}>
            %uck<span style={{ color: GOLD }}>That</span>Duck
          </div>
          <div style={{ fontSize: 13, color: SOFT, marginTop: 6, fontStyle: "italic" }}>Broncos don&rsquo;t duck, they buck.</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 24, textTransform: "uppercase" }}>Invoice</div>
          <div style={{ fontFamily: "monospace", fontSize: 14 }}>{invoiceNumberFor(order.orderId)}</div>
          <div style={{ fontSize: 13, color: SOFT }}>Issued {issued}</div>
          {order.status !== "cancelled" ? (
            <span style={{ display: "inline-block", marginTop: 6, background: "#14532D", color: "#fff", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", padding: "3px 9px", borderRadius: 5 }}>PAID</span>
          ) : null}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 24, marginTop: 22, fontSize: 14, lineHeight: 1.5 }}>
        <div>
          <div style={eyebrow}>From</div>
          <div style={{ fontWeight: 700 }}>{BUSINESS.legalName} (BuckThatDuck)</div>
          <div>{BUSINESS.street}</div>
          <div>{BUSINESS.city}, {BUSINESS.region} {BUSINESS.postalCode}</div>
          <div>{BUSINESS.email}</div>
        </div>
        <div>
          <div style={eyebrow}>Bill to</div>
          <div style={{ fontWeight: 700 }}>{c.firstName} {c.lastName}</div>
          <div>{c.email}</div>
          {c.phone ? <div>{c.phone}</div> : null}
        </div>
        <div>
          <div style={eyebrow}>Ship to{order.gift ? " (gift)" : ""}</div>
          <div style={{ fontWeight: 700 }}>{shipToName(order)}</div>
          <div>{c.address1}</div>
          {c.address2 ? <div>{c.address2}</div> : null}
          <div>{c.city}, {c.state} {c.zip}</div>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 26, fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${INK}` }}>
            <th style={{ ...eyebrow, textAlign: "left", padding: "8px 0" }}>Item</th>
            <th style={{ ...eyebrow, textAlign: "center", padding: "8px 0", width: 50 }}>Qty</th>
            <th style={{ ...eyebrow, textAlign: "right", padding: "8px 0", width: 80 }}>Unit</th>
            <th style={{ ...eyebrow, textAlign: "right", padding: "8px 0", width: 90 }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.cartItemId} style={{ borderBottom: `1px solid ${LINE}`, verticalAlign: "top" }}>
              <td style={{ padding: "10px 0" }}>
                <div style={{ fontWeight: 700 }}>{item.productName}</div>
                {itemDetails(item).map((l) => (
                  <div key={l} style={{ fontSize: 12.5, color: SOFT }}>{l}</div>
                ))}
              </td>
              <td style={{ padding: "10px 0", textAlign: "center" }}>{item.quantity}</td>
              <td style={{ padding: "10px 0", textAlign: "right" }}>{money(item.price)}</td>
              <td style={{ padding: "10px 0", textAlign: "right", fontWeight: 600 }}>{money(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table style={{ width: "100%", maxWidth: 320, marginLeft: "auto", borderCollapse: "collapse", marginTop: 14 }}>
        <tbody>
          <Row label="🦆 Free rubber duck" value="FREE" gold />
          <Row label="Subtotal" value={money(p.subtotal)} />
          {p.discount && p.discount > 0 ? (
            <Row label={`${p.shippingWaived ? "Gift" : "Discount"}${p.discountCode ? ` (${p.discountCode})` : ""}`} value={`−${money(p.discount)}`} gold />
          ) : null}
          <Row label="Shipping" value={p.shippingWaived ? "FREE (gift)" : p.shipping === 0 ? "Free" : money(p.shipping)} gold={p.shippingWaived} />
          {p.tax && p.tax > 0 ? <Row label="Sales tax" value={money(p.tax)} /> : null}
          <Row label="Total paid" value={money(p.total)} strong />
        </tbody>
      </table>

      <div style={{ fontSize: 12, color: SOFT, marginTop: 14 }}>
        {p.total > 0 ? `Paid by card on ${issued}.` : `Covered by gift code on ${issued}. No card charged.`} Order ID {order.orderId}
      </div>

      <div style={{ marginTop: 24, borderTop: `1px solid ${LINE}`, paddingTop: 14, fontSize: 14, lineHeight: 1.6 }}>
        <div>
          <strong>Status:</strong> {STATUS_TEXT[order.status]}
          {shipped && order.shippedAt ? ` on ${new Date(order.shippedAt).toLocaleDateString("en-US", { dateStyle: "medium" })}` : ""}
        </div>
        {shipped && (order.carrier || order.trackingNumber) ? (
          <div>
            <strong>Tracking:</strong> {order.carrier ? CARRIER_LABELS[order.carrier] : ""} {order.trackingNumber}
            {order.trackingUrl ? (
              <>
                {" "}
                <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" style={{ color: GOLD }}>Track package →</a>
              </>
            ) : null}
          </div>
        ) : null}
        {order.gift ? (
          <div><strong>Gift for:</strong> {shipToName(order)}{order.gift.message ? ` — “${order.gift.message}”` : ""}</div>
        ) : null}
        <div style={{ color: SOFT, marginTop: 6 }}>Questions? Email {BUSINESS.email}.</div>
      </div>
    </div>
  );
}

const PRINT_CSS = `
@page { size: letter; margin: 0; }
@media print {
  html, body { background: #fff !important; }
  body * { visibility: hidden !important; }
  .btd-invoice, .btd-invoice * { visibility: visible !important; }
  .btd-invoice { position: absolute; left: 0; top: 0; max-width: none !important; width: 8.5in !important; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid var(--color-border)",
  background: "var(--color-surface-2)",
  color: "var(--color-text)",
  fontSize: 16,
  boxSizing: "border-box",
};

export default function OrderLookupPage() {
  const [email, setEmail] = useState("");
  const [invoice, setInvoice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<PublicInvoice | null>(null);

  useEffect(() => {
    const inv = new URLSearchParams(window.location.search).get("invoice");
    if (inv) setInvoice(inv.slice(0, 40));
  }, []);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/order-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, invoice }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message ?? "Lookup failed. Please try again.");
        setOrder(null);
      } else {
        setOrder(data as PublicInvoice);
      }
    } catch {
      setError("Lookup failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: "70vh", padding: "32px 16px 56px" }}>
      <style>{PRINT_CSS}</style>
      {!order ? (
        <div style={{ maxWidth: 460, margin: "0 auto" }}>
          <p className="eyebrow" style={{ margin: 0 }}>Orders</p>
          <h1 style={{ fontSize: 34, fontWeight: 900, margin: "8px 0 10px" }}>Find your order</h1>
          <p style={{ color: "var(--color-text-muted)", margin: "0 0 24px", lineHeight: 1.6 }}>
            Enter the email you ordered with and the invoice number from your confirmation email (it looks like BTD-A1B2C3D4).
            You can view and print your invoice and check shipping.
          </p>
          <form onSubmit={lookup} style={{ display: "grid", gap: 16 }}>
            <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>
              Email
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
            </label>
            <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>
              Invoice number
              <input required placeholder="BTD-A1B2C3D4" autoCapitalize="characters" value={invoice} onChange={(e) => setInvoice(e.target.value)} style={{ ...inputStyle, fontFamily: "monospace" }} />
            </label>
            {error ? <div role="alert" style={{ color: "var(--color-error)", fontSize: 14, lineHeight: 1.5 }}>{error}</div> : null}
            <button type="submit" className="btn-primary" disabled={busy} style={{ padding: "13px 18px", borderRadius: 999, fontWeight: 700, fontSize: 16, cursor: busy ? "default" : "pointer" }}>
              {busy ? "Looking up…" : "Find my order"}
            </button>
          </form>
          <p style={{ color: "var(--color-text-dim)", fontSize: 13, marginTop: 20 }}>
            Can&rsquo;t find your confirmation email? Email {BUSINESS.email}{" "}and we&rsquo;ll resend it.
          </p>
        </div>
      ) : (
        <div style={{ maxWidth: "8.5in", margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
            <button type="button" onClick={() => setOrder(null)} style={{ background: "none", border: "none", color: "var(--color-text-muted)", cursor: "pointer", fontSize: 15, padding: 0 }}>
              ← Look up another order
            </button>
            <button type="button" className="btn-primary" onClick={() => window.print()} style={{ padding: "10px 18px", borderRadius: 999, fontWeight: 700, cursor: "pointer" }}>
              Print invoice
            </button>
          </div>
          <div style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
            <Invoice order={order} />
          </div>
        </div>
      )}
    </main>
  );
}
