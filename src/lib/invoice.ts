import type { Order } from "@/types/order";

/** Customer-facing invoice number, same as the emailed invoice. */
export function invoiceNumberFor(orderId: string): string {
  return `BTD-${orderId.slice(0, 8).toUpperCase()}`;
}

/**
 * Accepts "BTD-A1B2C3D4", "btd a1b2c3d4", "A1B2C3D4" or a full order id.
 * Returns the 8-char lowercase order-id prefix, or null if it isn't one.
 */
export function parseInvoiceNumber(input: string): string | null {
  const s = input.trim().toLowerCase().replace(/^btd[\s-]*/, "");
  const m = s.match(/^([0-9a-f]{8})(?:-[0-9a-f-]*)?$/);
  return m ? m[1] : null;
}

/** What the public lookup returns: no admin history or internal notes. */
export type PublicInvoice = Omit<Order, "history" | "notes">;

export function toPublicInvoice(order: Order): PublicInvoice {
  const { history: _h, notes: _n, ...rest } = order;
  void _h; void _n;
  return rest;
}
