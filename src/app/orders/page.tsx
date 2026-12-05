"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getOrders } from "@/lib/orders";
import { Order } from "@/types/order";
import { ActionButton } from "@/components/ActionButton";
import { Toast } from "@/components/Toast";
import { OrderPreviewCard } from "@/components/OrderPreviewCard";
import { BuildSummary } from "@/components/BuildSummary";
import { getBuildSummary } from "@/lib/summary";
import broncoConfigJson from "@/data/bronco-config.json";
import type { ProductConfig } from "@/types/product";
const broncoConfig = broncoConfigJson as ProductConfig;
// removeOrder and clearOrders removed — orders are now in DynamoDB.
// Deleting orders from the customer-facing UI is not appropriate for
// a real store. Order management should happen in an admin interface.

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      try {
        const data = await getOrders();
        if (!cancelled) setOrders(data);
      } catch {
        if (!cancelled) setOrders([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    const checkMobile = () => setIsMobile(window.innerWidth < 900);

    loadOrders();
    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const orderCount = useMemo(() => orders.length, [orders]);

  const flashMessage = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2500);
  };

  return (
    <main style={{ minHeight: "100vh", padding: isMobile ? 16 : 24 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: isMobile ? 36 : 48, fontWeight: 900 }}>
              Orders
            </h1>
            {!isLoading && (
              <p style={{ marginTop: 8, color: "var(--color-text-muted)" }}>
                {orderCount} order{orderCount === 1 ? "" : "s"}
              </p>
            )}
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/discounts">
              <span style={{ display: "inline-block" }}>
                <ActionButton variant="secondary">Discounts</ActionButton>
              </span>
            </Link>
            <Link href="/build/bronco-buck-classic">
              <span style={{ display: "inline-block" }}>
                <ActionButton variant="secondary">Back to Builder</ActionButton>
              </span>
            </Link>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <Toast message={message} type="success" />
        </div>

        {isLoading ? (
          <div
            style={{
              marginTop: 24,
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: 14 }}>
              Loading orders…
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div
            style={{
              marginTop: 24,
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <p style={{ margin: 0, fontSize: 18 }}>No orders yet.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16, marginTop: 24 }}>
            {orders.map((order) => (
              <section
                key={order.orderId}
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 16,
                  padding: isMobile ? 16 : 22,
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gap: 18,
                    gridTemplateColumns: isMobile ? "1fr" : "minmax(260px, 340px) 1fr",
                    alignItems: "start",
                  }}
                >
                  <OrderPreviewCard order={order} />

                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 16,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <h2 style={{ margin: 0, fontSize: isMobile ? 22 : 26 }}>
                          Order #{order.orderId.slice(0, 8)}
                        </h2>
                        <p style={{ marginTop: 8, color: "var(--color-text-muted)" }}>
                          Placed {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <div style={{ fontSize: isMobile ? 24 : 28, fontWeight: 900 }}>
                        ${order.pricing.total.toFixed(2)}
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: 16,
                        display: "grid",
                        gap: 16,
                        gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                      }}
                    >
                      <div>
                        <h3 style={{ margin: 0, fontSize: 16 }}>{order.gift ? "Buyer" : "Customer"}</h3>
                        <div style={{ marginTop: 8, display: "grid", gap: 4, color: "var(--color-text-muted)" }}>
                          <div>{order.customer.firstName} {order.customer.lastName}</div>
                          <div>{order.customer.email}</div>
                          {order.customer.phone ? <div>{order.customer.phone}</div> : null}
                          {!order.gift ? (
                            <>
                              <div>{order.customer.address1}</div>
                              {order.customer.address2 ? <div>{order.customer.address2}</div> : null}
                              <div>{order.customer.city}, {order.customer.state} {order.customer.zip}</div>
                            </>
                          ) : null}
                        </div>
                        {order.gift ? (
                          <div style={{ marginTop: 14, padding: "12px 14px", border: "1px solid var(--color-gold)", borderRadius: 10, display: "grid", gap: 6 }}>
                            <div style={{ fontWeight: 800, color: "var(--color-gold)" }}>🎁 GIFT: ship to</div>
                            <div style={{ display: "grid", gap: 2, color: "var(--color-text)" }}>
                              <div style={{ fontWeight: 700 }}>{order.gift.recipientFirstName} {order.gift.recipientLastName}</div>
                              <div>{order.customer.address1}</div>
                              {order.customer.address2 ? <div>{order.customer.address2}</div> : null}
                              <div>{order.customer.city}, {order.customer.state} {order.customer.zip}</div>
                            </div>
                            <div style={{ fontSize: 13, color: "var(--color-text-muted)" }}>No prices or receipt in the box. Buyer above gets the invoice and tracking by email.</div>
                            {order.gift.message ? (
                              <div style={{ whiteSpace: "pre-line", fontStyle: "italic", color: "var(--color-text)", borderLeft: "3px solid var(--color-gold)", paddingLeft: 10 }}>{order.gift.message}</div>
                            ) : (
                              <div style={{ fontSize: 13, color: "var(--color-text-muted)" }}>No gift message.</div>
                            )}
                          </div>
                        ) : null}
                      </div>

                      <div>
                        <h3 style={{ margin: 0, fontSize: 16 }}>Order Summary</h3>
                        <div style={{ marginTop: 8, display: "grid", gap: 6, color: "var(--color-text-muted)" }}>
                          <div>Status: {order.status}</div>
                          <div>Items: {order.items.length}</div>
                          <div style={{ fontWeight: 700 }}>
                            Paid: ${order.pricing.total.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: 16 }}>
                      <h3 style={{ margin: 0, fontSize: 16 }}>
                        {order.items.length === 1 ? "Build" : "Builds"}
                      </h3>
                      <div style={{ marginTop: 10, display: "grid", gap: 14 }}>
                        {order.items.map((item) => (
                          <div key={item.cartItemId} style={{ display: "grid", gap: 8 }}>
                            {item.quantity > 1 ? (
                              <div style={{ color: "var(--color-text-muted)", fontSize: 14 }}>
                                Quantity: {item.quantity}
                              </div>
                            ) : null}
                            <BuildSummary
                              items={getBuildSummary(broncoConfig, {
                                productId: item.productId,
                                selectedOptions: item.selectedOptions,
                                customFields: item.customFields,
                              })}
                              nameplateText={item.customFields?.nameplateText}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
                      <Link href={`/orders/${order.orderId}`}>
                        <span style={{ display: "inline-block" }}>
                          <ActionButton variant="primary">View Order</ActionButton>
                        </span>
                      </Link>
                      <a href={`/orders/${order.orderId}/packing-slip?print=1`} target="_blank" rel="noopener">
                        <span style={{ display: "inline-block" }}>
                          <ActionButton variant="secondary">{order.gift ? "🎁 Gift packing slip" : "Packing slip"}</ActionButton>
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
