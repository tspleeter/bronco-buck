import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find Your Order",
  description: "Look up and print your BuckThatDuck invoice with your email and invoice number.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/order-lookup" },
};

export default function OrderLookupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
