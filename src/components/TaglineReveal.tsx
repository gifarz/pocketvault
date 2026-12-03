"use client";

import { useEffect, useRef, useState } from "react";

const TAGLINE_WORDS =
  "Real world assets belong in everyday pockets. We check every Solana pool against live CoinGecko market prices so your savings always stay fair.".split(
    " "
  );

export function TaglineReveal() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActiveCount(TAGLINE_WORDS.length);
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const start = viewportH * 0.85;
      const end = viewportH * 0.28;
      const progress = Math.max(
        0,
        Math.min(1, (start - rect.top) / (start - end))
      );
      const nextCount = Math.round(progress * TAGLINE_WORDS.length);
      setActiveCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="PocketVault philosophy"
      className="relative py-24 sm:py-28 overflow-hidden"
    >
      {/* Subtle warm horizon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-56 max-w-3xl rounded-full blur-3xl opacity-25"
        style={{
          background:
            "radial-gradient(circle, rgba(255,59,34,0.45) 0%, rgba(200,141,92,0.18) 55%, transparent 80%)",
        }}
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
        <div className="mx-auto mb-6 h-px w-16 bg-gradient-to-r from-transparent via-[#FF3B22] to-transparent" />
        <p className="heading-2 mx-auto max-w-[760px]">
          {TAGLINE_WORDS.map((word, idx) => {
            const isActive = idx < activeCount;
            return (
              <span
                key={`${word}-${idx}`}
                className={`pv-transition inline-block mr-2.5 transition-opacity duration-500 ${
                  isActive
                    ? "opacity-100 text-[#F4EFEA]"
                    : "opacity-25 text-[#F4EFEA]"
                }`}
              >
                {word}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
