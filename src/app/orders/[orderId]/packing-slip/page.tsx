"use client";

/**
 * Printable packing slip (Dec 1 2026). Admin-only (proxy gates /orders/*).
 * One slip, two layouts:
 *  - Regular order: Ship to + order no./date + items. No prices.
 *  - Gift order (order.gift): addressed to the recipient, "A gift from
 *    {buyer}", the gift message, items. No prices, no order total, no buyer
 *    email/phone — nothing that reveals what was paid.
 * Letter size, black ink on white (laser printer). Site nav/footer are
 * hidden when printing.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getOrderById } from "@/lib/orders";
import type { Order, OrderItem } from "@/types/order";
import { shipToName } from "@/lib/gift";
import { getBuildSummary } from "@/lib/summary";
import { BUSINESS } from "@/lib/seo";
import broncoConfigJson from "@/data/bronco-config.json";
import type { ProductConfig } from "@/types/product";
const broncoConfig = broncoConfigJson as ProductConfig;

const INK = "#111";
const SOFT = "#555";
const LINE = "#d6d3d1";
const GOLD = "#CA8A04";

/** What's printed on the nameplate (G7): BUCK, %uckThatDuck, or the custom text. */
function plateText(item: OrderItem): string {
  const sel = item.selectedOptions?.G7;
  const custom = (item.customFields?.nameplateText as string | undefined)?.trim();
  if (sel === "V13" && custom) return custom;
  if (sel === "V22") return "BUCK";
  if (!sel && custom) return custom;
  return "%uckThatDuck";
}

function itemRows(item: OrderItem): { label: string; value: string }[] {
  const rows = getBuildSummary(broncoConfig, {
    productId: item.productId,
    selectedOptions: item.selectedOptions,
    customFields: item.customFields,
  }).map((s) => ({ label: s.groupName, value: s.optionName }));
  rows.push({ label: "Nameplate", value: plateText(item) });
  return rows;
}

function slipDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { dateStyle: "long" });
}

function AddressBlock({ order }: { order: Order }) {
  const c = order.customer;
  return (
    <div style={{ lineHeight: 1.45, fontSize: 15 }}>
      <div style={{ fontWeight: 700 }}>{shipToName(order)}</div>
      <div>{c.address1}</div>
      {c.address2 ? <div>{c.address2}</div> : null}
      <div>
        {c.city}, {c.state} {c.zip}
      </div>
      {c.country && c.country.toUpperCase() !== "US" && c.country.toUpperCase() !== "USA" ? (
        <div>{c.country}</div>
      ) : null}
    </div>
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

function Slip({ order }: { order: Order }) {
  const gift = order.gift;
  const shortId = order.orderId.slice(0, 8).toUpperCase();
  const totalQty = order.items.reduce((n, i) => n + (i.quantity || 1), 0);

  return (
    <div
      className="btd-slip"
      style={{
        background: "#fff",
        color: INK,
        width: "8.5in",
        minHeight: "11in",
        boxSizing: "border-box",
        padding: "0.6in 0.7in",
        margin: "0 auto",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, borderBottom: `3px solid ${INK}`, paddingBottom: 14 }}>
        <div>
          <div style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, letterSpacing: "-0.02em", fontSize: 34, lineHeight: 1 }}>
            %uck<span style={{ color: GOLD }}>That</span>Duck
          </div>
          <div style={{ fontSize: 13, color: SOFT, marginTop: 6, fontStyle: "italic" }}>
            Broncos don&rsquo;t duck, they buck.
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 22, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {gift ? "Gift Packing Slip" : "Packing Slip"}
          </div>
          {!gift ? (
            <div style={{ fontSize: 13, color: SOFT, marginTop: 4 }}>
              Order BTD-{shortId} &middot; {slipDate(order.createdAt)}
            </div>
          ) : null}
        </div>
      </div>

      {/* Addresses */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, marginTop: 24 }}>
        <div>
          <div style={eyebrow}>{gift ? "Gift for" : "Ship to"}</div>
          <AddressBlock order={order} />
        </div>
        <div>
          {gift ? (
            <>
              <div style={eyebrow}>A gift from</div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                {order.customer.firstName} {order.customer.lastName}
              </div>
            </>
          ) : (
            <>
              <div style={eyebrow}>From</div>
              <div style={{ lineHeight: 1.45, fontSize: 15 }}>
                <div style={{ fontWeight: 700 }}>BuckThatDuck ({BUSINESS.legalName})</div>
                <div>{BUSINESS.street}</div>
                <div>
                  {BUSINESS.city}, {BUSINESS.region} {BUSINESS.postalCode}
                </div>
                <div>{BUSINESS.email}</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Gift message */}
      {gift ? (
        <div style={{ marginTop: 26, border: `2px solid ${GOLD}`, borderRadius: 10, padding: "18px 22px" }}>
          <div style={{ ...eyebrow, color: GOLD }}>🎁 Gift message</div>
          {gift.message ? (
            <div style={{ fontSize: 17, lineHeight: 1.5, whiteSpace: "pre-line", fontStyle: "italic" }}>
              &ldquo;{gift.message}&rdquo;
            </div>
          ) : (
            <div style={{ fontSize: 16, lineHeight: 1.5 }}>
              Enjoy your Bronco Buck! &mdash; {order.customer.firstName}
            </div>
          )}
        </div>
      ) : null}

      {/* Items */}
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 28, fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${INK}` }}>
            <th style={{ textAlign: "left", padding: "8px 0", width: 52, ...eyebrow, marginBottom: 0 }}>Qty</th>
            <th style={{ textAlign: "left", padding: "8px 0", ...eyebrow, marginBottom: 0 }}>Item</th>
            <th style={{ textAlign: "center", padding: "8px 0", width: 62, ...eyebrow, marginBottom: 0 }}>Packed</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.cartItemId} style={{ borderBottom: `1px solid ${LINE}`, verticalAlign: "top" }}>
              <td style={{ padding: "12px 0", fontWeight: 700, fontSize: 16 }}>{item.quantity || 1}</td>
              <td style={{ padding: "12px 0" }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{item.productName}</div>
                <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 14, rowGap: 2, marginTop: 6, color: INK }}>
                  {itemRows(item).map((r) => (
                    <div key={r.label} style={{ display: "contents" }}>
                      <span style={{ color: SOFT }}>{r.label}</span>
                      <span style={{ fontWeight: 600 }}>{r.value}</span>
                    </div>
                  ))}
                  <span style={{ color: SOFT }}>Classic No.</span>
                  <span style={{ fontWeight: 600 }}>____ of 100</span>
                </div>
              </td>
              <td style={{ padding: "12px 0", textAlign: "center" }}>
                <span style={{ display: "inline-block", width: 18, height: 18, border: `1.5px solid ${INK}`, borderRadius: 3 }} />
              </td>
            </tr>
          ))}
          <tr style={{ borderBottom: `1px solid ${LINE}`, verticalAlign: "top" }}>
            <td style={{ padding: "12px 0", fontWeight: 700, fontSize: 16 }}>{totalQty}</td>
            <td style={{ padding: "12px 0" }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Free rubber duck 🦆</div>
              <div style={{ color: SOFT, marginTop: 2 }}>Because Broncos don&rsquo;t duck, they buck.</div>
            </td>
            <td style={{ padding: "12px 0", textAlign: "center" }}>
              <span style={{ display: "inline-block", width: 18, height: 18, border: `1.5px solid ${INK}`, borderRadius: 3 }} />
            </td>
          </tr>
        </tbody>
      </table>

      <div style={{ fontSize: 13, color: SOFT, marginTop: 10 }}>
        Also inside: certificate of authenticity and a %uckThatDuck bumper sticker.
      </div>

      {/* Footer */}
      <div style={{ marginTop: "auto", paddingTop: 28 }}>
        <div style={{ borderTop: `1px solid ${LINE}`, paddingTop: 16, display: "flex", justifyContent: "space-between", gap: 24, fontSize: 13, lineHeight: 1.5 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {gift ? `Happy Bucking, ${order.gift?.recipientFirstName}!` : `Thanks for your order, ${order.customer.firstName}!`}
            </div>
            <div style={{ color: SOFT }}>
              3D-printed to order in Hawthorne, New Jersey. Questions? {BUSINESS.email}
            </div>
          </div>
          <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
            <div style={{ fontWeight: 700 }}>buckthatduck.com</div>
            <div style={{ color: SOFT }}>Post it &amp; tag @buckthatduck</div>
            <div style={{ color: SOFT }}>#BuckThatDuck</div>
          </div>
        </div>
        <div style={{ fontSize: 9.5, color: "#888", marginTop: 12, textAlign: "center" }}>
          Not affiliated with, sponsored, or endorsed by Ford Motor Company. Bronco® is a trademark of Ford Motor Company.
        </div>
      </div>
    </div>
  );
}

const PRINT_CSS = `
@page { size: letter; margin: 0; }
@media print {
  html, body { background: #fff !important; }
  body * { visibility: hidden !important; }
  .btd-slip, .btd-slip * { visibility: visible !important; }
  .btd-slip { position: absolute; left: 0; top: 0; box-shadow: none !important; }
  .btd-slip-toolbar { display: none !important; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;

export default function PackingSlipPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId;
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    if (!orderId) return;
    getOrderById(orderId)
      .then((o) => setOrder(o ?? null))
      .catch(() => setOrder(null));
  }, [orderId]);

  // ?print=1 opens the print dialog once the slip has rendered
  useEffect(() => {
    if (order && new URLSearchParams(window.location.search).get("print") === "1") {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, [order]);

  if (order === undefined) {
    return <main style={{ padding: 40, textAlign: "center" }}>Loading packing slip…</main>;
  }
  if (order === null) {
    return (
      <main style={{ padding: 40, textAlign: "center" }}>
        Order not found. <Link href="/orders">Back to Orders</Link>
      </main>
    );
  }

  return (
    <main style={{ padding: "24px 12px 48px" }}>
      <style>{PRINT_CSS}</style>
      <div
        className="btd-slip-toolbar"
        style={{ maxWidth: "8.5in", margin: "0 auto 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}
      >
        <Link href={`/orders/${order.orderId}`} style={{ color: "var(--color-text-muted)" }}>
          ← Back to order #{order.orderId.slice(0, 8)}
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {order.gift ? (
            <span style={{ color: "var(--color-gold)", fontWeight: 700, fontSize: 14 }}>🎁 Gift slip: no prices</span>
          ) : null}
          <button type="button" className="btn-primary" onClick={() => window.print()} style={{ padding: "10px 18px", borderRadius: 999, fontWeight: 700, cursor: "pointer" }}>
            Print packing slip
          </button>
        </div>
      </div>
      <div style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.5)", width: "8.5in", margin: "0 auto" }}>
        <Slip order={order} />
      </div>
    </main>
  );
}
