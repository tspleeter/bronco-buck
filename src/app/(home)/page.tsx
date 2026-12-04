"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ActionButton } from "@/components/ActionButton";
import { InstagramFeed } from "@/components/InstagramFeed";
import { SalePrice } from "@/components/SalePrice";
import config from "@/data/bronco-config.json";

export default function HomePage() {
  return (
    <main className="page">
      <div className="page-inner">

        {/* ── Hero ── */}
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: "var(--radius-xl)",
            border: "1px solid var(--color-border)",
          }}
        >
          <style>{`
            .hero-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              min-height: 520px;
            }
            .hero-image-wrap {
              position: relative;
              background: #0C0A09;
              overflow: hidden;
              min-height: 320px;
            }
            .hero-mobile-only { display: none; }
            @media (max-width: 700px) {
              .hero-grid {
                grid-template-columns: 1fr;
                min-height: 0;
              }
              /* Mobile-first hero (Dec 4 2026): 99% of ad visitors are on phones and
                 94% left from the first screen, which had no product photo on it.
                 Photo first, then price + one big button; extra copy hidden. */
              .hero-image-wrap {
                order: -1;
                min-height: 0;
                aspect-ratio: 10 / 9;
              }
              .hero-image-wrap img { object-fit: cover !important; object-position: center 55% !important; }
              .hero-text {
                padding: 18px 20px 24px !important;
                gap: 14px !important;
              }
              .hero-desktop-only { display: none !important; }
              .hero-mobile-only { display: block; }
              .hero-title { font-size: clamp(1.7rem, 7.5vw, 2.2rem) !important; }
              .hero-ctas { flex-direction: column; }
              .hero-ctas a, .hero-ctas button { width: 100%; justify-content: center; }
              .hero-gifts { align-self: stretch !important; justify-content: center; }
            }
            .sticky-build {
              display: none;
            }
            @media (max-width: 700px) {
              .sticky-build {
                display: flex;
                position: fixed;
                left: 0; right: 0; bottom: 0;
                z-index: 40;
                padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
                background: rgba(12,10,9,0.94);
                border-top: 1px solid rgba(202,138,4,0.45);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                transform: translateY(110%);
                transition: transform 200ms ease;
              }
              .sticky-build.is-visible { transform: translateY(0); }
            }
          `}</style>

          <div className="hero-grid">

            {/* LEFT / TOP — text */}
            <div
              className="hero-text"
              style={{
                background: "linear-gradient(135deg, #1C1917 0%, #0C0A09 70%, #1A1510 100%)",
                padding: "clamp(28px, 4vw, 52px)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-start",
                gap: "24px",
                position: "relative",
                zIndex: 1,
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "-60px",
                  right: "-60px",
                  width: "360px",
                  height: "360px",
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(202,138,4,0.18) 0%, transparent 70%)",
                  pointerEvents: "none",
                }}
              />

              <div className="hero-desktop-only" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="gold-line" />
                <span className="label" style={{ color: "var(--color-gold)", letterSpacing: "0.14em" }}>
                  Bronco-Inspired Colors
                </span>
              </div>

              <h1 className="text-display hero-title" style={{ marginBottom: 0 }}>
                Build your{" "}
                <span style={{ color: "var(--color-gold-light)" }}>Bronco Buck.</span>
              </h1>

              <p
                className="text-subtitle hero-desktop-only"
                style={{ color: "var(--color-gold-light)", marginBottom: 0 }}
              >
                Broncos don&apos;t duck, they buck.
              </p>

              <p
                className="hero-desktop-only"
                style={{
                  fontSize: "clamp(1rem, 2vw, 1.2rem)",
                  color: "var(--color-text-muted)",
                  maxWidth: "480px",
                  lineHeight: 1.65,
                }}
              >
                Customize every detail — body, mane, and plate.
                Share your build with the world or add it to your cart.
                Proudly made in the USA. 🇺🇸
              </p>

              {/* Price (Oct 24 2026) — from config, same source as checkout/feed; sale price shows automatically */}
              <p id="hero-price" style={{ margin: 0, display: "grid", gap: "4px" }}>
                <span style={{ fontSize: "clamp(1.5rem, 3vw, 1.9rem)", fontWeight: 800, color: "var(--color-text)" }}>
                  <SalePrice price={config.basePrice} prefix="From " />
                </span>
                <span style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
                  <span className="hero-desktop-only">Free shipping on 2+ · free rubber duck with every order</span>
                  <span className="hero-mobile-only">Free duck · free shipping on 2+ · made in NJ</span>
                </span>
              </p>

              <div className="hero-ctas" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <Link href="/build/bronco-buck-classic" id="hero-start-building">
                  <ActionButton variant="primary" size="lg">
                    <svg className="hero-desktop-only" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                    <span className="hero-desktop-only">Start Building</span>
                    <span className="hero-mobile-only">Build yours</span>
                  </ActionButton>
                </Link>
                <Link href="/gallery" id="hero-browse-gallery">
                  <ActionButton variant="outline" size="lg">
                    Browse Gallery
                  </ActionButton>
                </Link>
              </div>

              {/* Gift CTA (Oct 20 2026) — IG bio links to the home page, so give gift shoppers a one-tap path */}
              <Link
                href="/gifts-for-bronco-owners"
                id="hero-gifts"
                className="hero-gifts"
                data-umami-event="gifts_click"
                data-umami-event-location="home_hero"
                style={{
                  alignSelf: "flex-start",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "12px 20px",
                  borderRadius: "100px",
                  border: "1px solid rgba(202,138,4,0.6)",
                  background: "rgba(202,138,4,0.12)",
                  color: "var(--color-gold-light)",
                  fontWeight: 700,
                  fontSize: "1rem",
                  textDecoration: "none",
                }}
              >
                <span aria-hidden="true">🎁</span>
                Gifts for Bronco owners
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* RIGHT / BOTTOM — hero image */}
            <div className="hero-image-wrap">
              <Image
                src="/assets/hero-buck-duck-v8.webp"
                alt="Three Bronco Bucks in gray, black and light blue on a hill at a cartoon western ranch, the black one biting a rubber duck: Broncos don’t duck, they buck."
                fill
                style={{
                  objectFit: "contain",
                  objectPosition: "center",
                }}
                sizes="(max-width: 700px) 100vw, 50vw"
                unoptimized
                priority
              />

              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: "10%",
                  width: "80%",
                  height: "80px",
                  background: "radial-gradient(ellipse, rgba(202,138,4,0.22) 0%, transparent 70%)",
                  pointerEvents: "none",
                }}
              />
            </div>

          </div>

          {/* Free duck badge — below image, centered, links to builder */}
          <div
            style={{
              background: "#0C0A09",
              display: "flex",
              justifyContent: "center",
              padding: "16px 24px 24px",
            }}
          >
            <Link href="/build/bronco-buck-classic">
            <div
              style={{
                background: "rgba(28,25,23,0.95)",
                border: "1px solid rgba(202,138,4,0.6)",
                borderRadius: "100px",
                padding: "12px 28px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                cursor: "pointer",
                transition: "border-color 200ms, background 200ms",
              }}
            >
              <svg width="28" height="22" viewBox="0 0 200 165" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M18 138 C8 110,12 80,32 62 C48 48,72 38,96 38 C122 38,150 48,164 68 C178 90,176 125,164 142 C144 165,52 168,18 138Z" fill="#F5C800"/>
                <path d="M18 138 C8 110,12 80,32 62 C24 85,24 120,40 148 C28 152,22 146,18 138Z" fill="#D4A800" opacity="0.5"/>
                <path d="M20 118 C2 106,-4 88,6 74 C12 66,22 70,18 80 C14 90,18 102,28 108" fill="#F5C800" stroke="#D4A800" stroke-width="1"/>
                <ellipse cx="118" cy="44" rx="18" ry="20" fill="#F5C800"/>
                <circle cx="126" cy="26" r="26" fill="#F5C800"/>
                <path d="M146 22 Q178 14 176 26 Q178 34 146 32Z" fill="#E86000"/>
                <path d="M146 32 Q178 34 174 44 Q170 50 146 40Z" fill="#C84800"/>
                <circle cx="140" cy="18" r="6" fill="#111"/>
                <circle cx="142" cy="15" r="2" fill="white"/>
              </svg>
              <span style={{ fontSize: "1rem", fontWeight: 700, color: "#fafaf9", whiteSpace: "nowrap" }}>
                Free rubber duck with every order
              </span>
            </div>
            </Link>
          </div>

        </section>

        {/* Instagram posts (Oct 2026) — list lives in src/lib/instagram.ts */}
        <InstagramFeed />

        <StickyBuildBar />


      </div>
    </main>
  );
}

/* Phone-only sticky "Build yours" bar (Dec 4 2026). Shows whenever the hero's
   Build button is off screen, so the one action is always a thumb away. */
function StickyBuildBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("hero-start-building");
    if (!target || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      // Show the bar unless most of the hero button is on screen.
      ([entry]) => setVisible(entry.intersectionRatio < 0.6),
      { threshold: [0, 0.6, 1] }
    );
    io.observe(target);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`sticky-build${visible ? " is-visible" : ""}`} aria-hidden={!visible}>
      <Link
        href="/build/bronco-buck-classic"
        id="sticky-build-cta"
        data-umami-event="sticky_build_click"
        tabIndex={visible ? 0 : -1}
        style={{ width: "100%" }}
      >
        <ActionButton variant="primary" size="lg" fullWidth>
          Build yours · <SalePrice price={config.basePrice} prefix="from " />
        </ActionButton>
      </Link>
    </div>
  );
}
