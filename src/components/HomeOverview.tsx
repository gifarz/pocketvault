"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CaretDown,
  Compass,
  Gift,
  PiggyBank,
  ShieldCheck,
  TrendUp,
} from "@phosphor-icons/react";
import { formatCompactUsd, SUPPORTED_CURRENCIES } from "@/lib/rwa-catalog";
import { useSolanaNetwork } from "@/lib/network-context";
import { useAppState } from "@/lib/app-state-context";
import { ScrollReveal } from "./ScrollReveal";
import { TaglineReveal } from "./TaglineReveal";

const EASE = [0.22, 1, 0.36, 1] as const;

const FAQS = [
  {
    q: "What is a tokenized stock or gold token on Solana?",
    a: "It is a regulated digital token backed one for one by a real world asset such as physical gold, US Treasury bills, or shares of Apple, NVIDIA, or the S&P 500. You hold it directly in your own Solana wallet.",
  },
  {
    q: "What does the Fair Price Check actually measure?",
    a: "Before you deposit, PocketVault compares the live Solana DEX pool price against the real world reference price from CoinGecko RWA endpoints and checks total Solana pool liquidity. If a pool is overpriced or thin, you see a clear warning in plain English.",
  },
  {
    q: "How does PocketVault use the CoinGecko API?",
    a: "PocketVault combines CoinGecko RWA markets, Solana onchain token pool liquidity, multi fiat conversion rates, and historical market charts so beginners never have to read complex charts or raw contract addresses.",
  },
  {
    q: "Do I need real funds to test PocketVault?",
    a: "No. You can connect a Solana wallet like Phantom or Solflare to swap USDC or SOL via Jupiter on Solana mainnet, or tap Try in Practice Vault on any asset to test deposits and savings goals risk free.",
  },
  {
    q: "How do I know I am not buying a fake copycat token?",
    a: "Every asset in PocketVault uses a verified Solana mint address from official issuers like Backed xStocks, Ondo Finance, and Paxos, paired with a direct Solscan verification link.",
  },
  {
    q: "Can I see prices in my local currency?",
    a: "Yes. Switch the currency picker in the navigation bar to view live asset prices, weekly goals, and vault balances in USD, EUR, GBP, IDR, PHP, SGD, MYR, or NGN.",
  },
];

export function HomeOverview() {
  const { isDevnet } = useSolanaNetwork();
  const { data, goals, practicePositions } = useAppState();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const tierLabel =
    data.apiTier === "analyst-pro"
      ? "CoinGecko Analyst API Live"
      : data.apiTier === "demo-public"
        ? "CoinGecko Public API Live"
        : "CoinGecko Snapshot";

  const totalLiquidityUsd = useMemo(
    () => data.assets.reduce((s, a) => s + a.fairPrice.liquidityUsd, 0),
    [data.assets]
  );

  const featureCards = [
    {
      href: "/explore",
      icon: Compass,
      badge: `${data.assets.length} verified RWAs`,
      title: "Explore Live Assets",
      description:
        "Browse Gold, S&P 500, US Treasuries, and top stocks with interactive CoinGecko charts, Fair Price Checks, and 1-tap Dust-to-RWA swaps.",
      cta: "Open Explore",
    },
    {
      href: "/check",
      icon: ShieldCheck,
      badge: "51M+ long-tail tokens",
      title: "Check Any Solana Token",
      description:
        "Paste any Solana mint address or symbol to inspect live DEX liquidity, pool age, buy/sell pressure, and CoinGecko Trust Score in plain English.",
      cta: "Scan a Token",
    },
    {
      href: "/simulator",
      icon: TrendUp,
      badge: "90d – 1y CoinGecko charts",
      title: "Weekly Goal Simulator",
      description:
        "Backtest a weekly savings habit against real historical market data and turn any projection into an active goal.",
      cta: "Open Simulator",
    },
    {
      href: "/vault",
      icon: PiggyBank,
      badge:
        goals.length > 0 || practicePositions.length > 0
          ? `${goals.length} goals · ${practicePositions.length} practice`
          : "SPL + Watchlist + Share Card",
      title: "My Vault",
      description:
        "Track onchain Solana RWA balances, Fair-Price Watchlist alerts, Practice Vault deposits, and download a shareable savings milestone card.",
      cta: "Open My Vault",
    },
    {
      href: "/gift",
      icon: Gift,
      badge: "Solana Actions & QR",
      title: "Gift a Share (Blink)",
      description:
        "Generate a shareable Solana Blink link and scannable QR code so friends or family can gift Gold or stock shares anywhere.",
      cta: "Create a Blink",
    },
  ];

  return (
    <>
      {/* Peakline Redshift Atmospheric Hero Stage */}
      <section className="relative overflow-hidden redshift-hero-stage pt-32 pb-20 sm:pt-40 sm:pb-28">
        {/* Subtle Peakline Mountain Ridge Silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-36 sm:h-48 opacity-85"
        >
          <path
            d="M0,180 L190,118 L340,145 L530,82 L720,126 L910,74 L1120,136 L1280,104 L1440,148 L1440,220 L0,220 Z"
            fill="#0D0A09"
            fillOpacity="0.72"
          />
          <path
            d="M0,200 L260,152 L480,174 L720,138 L980,168 L1220,132 L1440,172 L1440,220 L0,220 Z"
            fill="#0D0A09"
          />
        </svg>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 text-center">
          {/* Centered Smoked-Glass Trust Anchor Pill on the Focal Axis */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="inline-flex items-center gap-2.5 rounded-full glass-pill px-4 py-1.5"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                data.apiTier === "cached-snapshot"
                  ? "bg-amber-400"
                  : "bg-[#FF3B22] shadow-[0_0_10px_#FF3B22]"
              }`}
            />
            <span className="caption-3 text-[#F4EFEA]">{tierLabel}</span>
            <span className="caption-4 text-[#F4EFEA]/55">
              · {isDevnet ? "Solana Devnet" : "Solana Mainnet"}
            </span>
          </motion.div>

          {/* 3-Line Editorial Serif Headline with Staggered Entrance */}
          <h1 className="heading-1 mx-auto mt-7 max-w-[780px] text-white">
            <motion.span
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.18, ease: EASE }}
              className="block"
            >
              Save in Gold, S&P 500,
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.27, ease: EASE }}
              className="block"
            >
              and top stocks directly
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.36, ease: EASE }}
              className="block text-[#F4EFEA]/90"
            >
              from your Solana wallet
            </motion.span>
          </h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.46, ease: EASE }}
            className="body-3 mx-auto mt-6 max-w-[580px] text-[#F4EFEA]/75"
          >
            PocketVault checks live Solana pool liquidity against real market
            prices through CoinGecko so you always pay a fair price in your own
            currency.
          </motion.p>

          {/* Primary Ivory CTA + Secondary Simulator CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.56, ease: EASE }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/explore"
              className="pv-transition redshift-cta inline-flex items-center gap-2 rounded-xl px-6 py-3 button-lg transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              Start saving now
              <ArrowRight size={18} weight="bold" />
            </Link>

            <Link
              href="/simulator"
              className="pv-transition inline-flex items-center gap-2 rounded-xl border border-white/14 bg-white/6 px-5 py-3 button-sm text-[#F4EFEA] hover:border-white/28 hover:bg-white/10"
            >
              Simulate weekly goal
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.62, ease: EASE }}
            className="mt-5 inline-flex items-center gap-2 caption-2 text-[#F4EFEA]/70"
          >
            <ShieldCheck size={18} weight="fill" className="text-emerald-400" />
            Verified Solana mints · Zero jargon
          </motion.div>

          {/* Floating Dark-Glass Telemetry Strip */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.68, ease: EASE }}
            className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left"
          >
            <div className="glass-pill rounded-2xl p-5">
              <div className="caption-4 text-[#F4EFEA]/55">Assets tracked</div>
              <div className="heading-6 font-mono mt-1 text-white tabular-nums">
                {data.assets.length} verified RWAs
              </div>
              <div className="caption-5 text-[#F4EFEA]/50 mt-1">
                Stocks, index ETFs, gold, and Treasuries
              </div>
            </div>
            <div className="glass-pill rounded-2xl p-5">
              <div className="caption-4 text-[#F4EFEA]/55">
                Solana liquidity checked
              </div>
              <div className="heading-6 font-mono mt-1 text-white tabular-nums">
                {formatCompactUsd(totalLiquidityUsd)}
              </div>
              <div className="caption-5 text-[#F4EFEA]/50 mt-1">
                {isDevnet
                  ? "Mainnet pool depth via CoinGecko · Devnet execution"
                  : "Live pool depth via CoinGecko Onchain API"}
              </div>
            </div>
            <div className="glass-pill rounded-2xl p-5">
              <div className="caption-4 text-[#F4EFEA]/55">
                Local currencies
              </div>
              <div className="heading-6 font-mono mt-1 text-white tabular-nums">
                {SUPPORTED_CURRENCIES.length} fiat rates
              </div>
              <div className="caption-5 text-[#F4EFEA]/50 mt-1">
                Live FX powered by CoinGecko Simple Price
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Dedicated Feature Hub */}
      <ScrollReveal>
        <section
          aria-labelledby="features-heading"
          className="py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 id="features-heading" className="heading-2 text-white">
                  Five focused spaces, zero clutter
                </h2>
                <p className="body-6 mt-2 max-w-xl text-[#F4EFEA]/65">
                  Every PocketVault tool lives on its own calm page while
                  keeping your wallet, network, and local currency in sync.
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
              {featureCards.map((card, idx) => {
                const Icon = card.icon;
                const spanClass =
                  idx < 2 ? "lg:col-span-3" : "lg:col-span-2";
                return (
                  <motion.div
                    key={card.href}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE }}
                    whileHover={{ y: -5 }}
                    className={spanClass}
                  >
                    <Link
                      href={card.href}
                      className="pv-transition group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#16110F] p-6 transition-[border-color,box-shadow] duration-300 hover:border-[#FF3B22]/45 hover:shadow-[0_16px_48px_rgba(255,59,34,0.12)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#0D0A09] text-[#FF6B4A]">
                            <Icon size={22} weight="duotone" />
                          </span>
                          <span className="glass-pill caption-4 font-mono rounded-full px-3 py-1 text-[#C88D5C]">
                            {card.badge}
                          </span>
                        </div>
                        <h3 className="title-1 mt-5 text-white">
                          {card.title}
                        </h3>
                        <p className="body-6 mt-2 text-[#F4EFEA]/65">
                          {card.description}
                        </p>
                      </div>

                      <div className="mt-6 inline-flex items-center gap-2 button-sm text-[#F4EFEA] group-hover:text-[#FF6B4A]">
                        {card.cta}
                        <ArrowRight
                          size={16}
                          weight="bold"
                          className="pv-transition transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* How It Works (3 Clear Steps) */}
      <ScrollReveal>
        <section className="py-12 sm:py-20" aria-labelledby="how-heading">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 id="how-heading" className="heading-2 text-white">
              Built for clarity, not trading terminals
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  num: "01",
                  title: "Check the Fair Price first",
                  desc: "CoinGecko compares the real market reference price against Solana DEX pools so you spot premiums before you swap.",
                },
                {
                  num: "02",
                  title: "Save with USDC or SOL in one tap",
                  desc: "Jupiter routes your deposit into verified Solana RWA mints with transparent slippage, or test risk free in Practice Vault.",
                },
                {
                  num: "03",
                  title: "Track goals or gift a share",
                  desc: "Follow weekly savings targets in your local currency or share a Solana Blink so friends can gift real world assets.",
                },
              ].map((step) => (
                <div key={step.num} className="redshift-card rounded-2xl p-6">
                  <span className="caption-3 font-mono text-[#FF6B4A]">
                    {step.num}
                  </span>
                  <h3 className="title-2 mt-2.5 text-white">{step.title}</h3>
                  <p className="body-6 mt-2 text-[#F4EFEA]/65">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Word-by-Word Editorial Serif Tagline Reveal */}
      <TaglineReveal />

      {/* Interactive Accordion FAQ */}
      <ScrollReveal>
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 id="faq-heading" className="heading-2 text-center text-white">
              Common questions
            </h2>
            <div className="mt-8 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.q}
                    className="redshift-card rounded-2xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="title-3 text-white">{item.q}</span>
                      <CaretDown
                        size={18}
                        weight="bold"
                        className={`pv-transition shrink-0 text-[#C88D5C] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <p className="body-6 px-6 pb-5 text-[#F4EFEA]/70">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollReveal>
    </>
  );
}
