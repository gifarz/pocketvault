"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowsClockwise,
  CaretDown,
  CheckCircle,
  Globe,
  List,
  MagnifyingGlass,
  ShieldCheck,
  Sparkle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import type { LiveRwaAsset, MarketsPayload } from "@/lib/coingecko";
import {
  formatCompactUsd,
  formatFiat,
  SUPPORTED_CURRENCIES,
  type AssetCategory,
  type SupportedCurrency,
} from "@/lib/rwa-catalog";
import {
  loadGoals,
  loadSimulatedPositions,
  saveGoals,
  saveSimulatedPositions,
  type SavingsGoal,
  type SimulatedPosition,
} from "@/lib/vault-storage";
import { PocketVaultLogo } from "./PocketVaultLogo";
import { AssetIcon } from "./AssetIcon";
import { Sparkline } from "./Sparkline";
import { ScrollReveal } from "./ScrollReveal";
import { TaglineReveal } from "./TaglineReveal";
import { SaveAssetModal } from "./SaveAssetModal";
import { GoalSimulator } from "./GoalSimulator";
import { MyVaultSection } from "./MyVaultSection";
import { GiftBlinkSection } from "./GiftBlinkSection";
import { useSolanaNetwork } from "@/lib/network-context";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  {
    ssr: false,
    loading: () => (
      <span className="inline-flex h-9 items-center rounded-[10px] bg-[#F4EFEA] px-3.5 text-[13px] font-semibold text-[#120D0B]">
        Connect wallet
      </span>
    ),
  }
);

interface PocketVaultAppProps {
  initialData: MarketsPayload;
}

const CATEGORIES: Array<{ id: "all" | AssetCategory; label: string }> = [
  { id: "all", label: "All assets" },
  { id: "etf", label: "Index ETFs" },
  { id: "commodity", label: "Gold" },
  { id: "treasury", label: "US Treasuries" },
  { id: "stock", label: "Top stocks" },
];

const NAV_ITEMS = [
  { href: "#explore", label: "Explore" },
  { href: "#simulator", label: "Goal Simulator" },
  { href: "#vault", label: "My Vault" },
  { href: "#gift", label: "Gift Blink" },
];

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

const EASE = [0.22, 1, 0.36, 1] as const;

export function PocketVaultApp({ initialData }: PocketVaultAppProps) {
  const { network, setNetwork, isDevnet } = useSolanaNetwork();
  const [data, setData] = useState<MarketsPayload>(initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [currencyCode, setCurrencyCode] = useState<SupportedCurrency>("usd");
  const [category, setCategory] = useState<"all" | AssetCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeAsset, setActiveAsset] = useState<LiveRwaAsset | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [practicePositions, setPracticePositions] = useState<SimulatedPosition[]>(
    []
  );

  useEffect(() => {
    setGoals(loadGoals());
    setPracticePositions(loadSimulatedPositions());

    // Hydrate freshest live CoinGecko data from edge API on mount
    fetch("/api/markets")
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh: MarketsPayload | null) => {
        if (fresh?.assets?.length) {
          setData(fresh);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 80;
        setScrolled((prev) => (prev === next ? prev : next));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const currency = useMemo(
    () =>
      SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ??
      SUPPORTED_CURRENCIES[0],
    [currencyCode]
  );

  const fxRate = data.fxRates[currency.code] ?? currency.fallbackRateFromUsd;

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.assets.filter((asset) => {
      const catMatch = category === "all" || asset.category === category;
      const queryMatch =
        !q ||
        asset.name.toLowerCase().includes(q) ||
        asset.shortName.toLowerCase().includes(q) ||
        asset.symbol.toLowerCase().includes(q) ||
        asset.tokenSymbol.toLowerCase().includes(q) ||
        asset.issuer.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [data.assets, category, searchQuery]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/markets", { cache: "no-store" });
      if (res.ok) {
        const next: MarketsPayload = await res.json();
        setData(next);
      }
    } finally {
      setRefreshing(false);
    }
  }

  function handleAddGoal(goal: SavingsGoal) {
    setGoals((prev) => {
      const next = [goal, ...prev];
      saveGoals(next);
      return next;
    });
  }

  function handleRemoveGoal(goalId: string) {
    setGoals((prev) => {
      const next = prev.filter((g) => g.id !== goalId);
      saveGoals(next);
      return next;
    });
  }

  function handlePracticeDeposit(
    assetId: string,
    amountUsd: number,
    tokens: number
  ) {
    setPracticePositions((prev) => {
      const existing = prev.find((p) => p.assetId === assetId);
      const next = existing
        ? prev.map((p) =>
            p.assetId === assetId
              ? {
                  ...p,
                  tokens: p.tokens + tokens,
                  totalDepositedUsd: p.totalDepositedUsd + amountUsd,
                  lastUpdated: new Date().toISOString(),
                }
              : p
          )
        : [
            ...prev,
            {
              assetId,
              tokens,
              totalDepositedUsd: amountUsd,
              lastUpdated: new Date().toISOString(),
            },
          ];
      saveSimulatedPositions(next);
      return next;
    });
  }

  function handleClearPractice() {
    setPracticePositions([]);
    saveSimulatedPositions([]);
  }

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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#0D0A09] text-white">
        {/* 3-Zone Floating Peakline Redshift Header (transitions to Light Background on scroll) */}
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className={`fixed top-3 inset-x-0 z-40 px-4 sm:px-6 ${
            scrolled ? "nav-scrolled" : ""
          }`}
        >
          <nav
            aria-label="Primary"
            className={`pv-transition mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl transition-[background-color,border-color,box-shadow,padding] duration-500 ${
              scrolled
                ? "border border-[#E2DAD0] bg-[#F4EFEA]/94 px-4 py-2 text-[#120D0B] shadow-[0_12px_36px_rgba(0,0,0,0.34)] backdrop-blur-xl"
                : "border border-transparent bg-transparent px-0 py-0 text-white"
            }`}
          >
            {/* Left: Bare Geometric Vault Mark + Editorial Serif Wordmark */}
            <Link
              href="/"
              className={`flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B22] ${
                scrolled ? "text-[#120D0B]" : "text-white"
              }`}
            >
              <PocketVaultLogo size={34} />
              <span className="font-display text-2xl tracking-tight">
                PocketVault
              </span>
            </Link>

            {/* Center: Nav Pill */}
            <div
              className={`pv-transition hidden lg:flex items-center gap-1 rounded-xl px-2 py-1.5 transition-colors duration-500 ${
                scrolled ? "bg-black/5" : "glass-pill"
              }`}
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`pv-transition rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-300 ${
                    scrolled
                      ? "text-[#120D0B]/75 hover:bg-black/8 hover:text-[#120D0B]"
                      : "text-[#F4EFEA]/75 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Right: Network Switcher + Currency + Wallet */}
            <div
              className={`pv-transition flex items-center gap-1.5 rounded-xl p-1.5 transition-colors duration-500 ${
                scrolled ? "bg-black/5" : "glass-pill"
              }`}
            >
              {/* Mainnet / Devnet Switcher */}
              <div
                role="group"
                aria-label="Solana network"
                className={`hidden sm:inline-flex items-center rounded-lg p-0.5 ${
                  scrolled ? "bg-black/8" : "bg-white/8"
                }`}
              >
                {(
                  [
                    { id: "mainnet-beta", label: "Mainnet" },
                    { id: "devnet", label: "Devnet" },
                  ] as const
                ).map((net) => {
                  const active = network === net.id;
                  return (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => setNetwork(net.id)}
                      className={`pv-transition rounded-md px-2 py-1 caption-4 font-mono transition-colors duration-300 ${
                        active
                          ? scrolled
                            ? "bg-[#120D0B] text-[#F4EFEA]"
                            : "bg-[#F4EFEA] text-[#120D0B]"
                          : scrolled
                            ? "text-[#120D0B]/65 hover:text-[#120D0B]"
                            : "text-[#F4EFEA]/65 hover:text-white"
                      }`}
                    >
                      {net.label}
                    </button>
                  );
                })}
              </div>

              <label htmlFor="currency-picker" className="sr-only">
                Display currency
              </label>
              <div className="relative inline-flex items-center">
                <Globe
                  size={15}
                  className={`pointer-events-none absolute left-2.5 ${
                    scrolled ? "text-[#120D0B]/70" : "text-[#C88D5C]"
                  }`}
                />
                <select
                  id="currency-picker"
                  value={currencyCode}
                  onChange={(e) =>
                    setCurrencyCode(e.target.value as SupportedCurrency)
                  }
                  className={`h-9 rounded-[10px] border border-transparent bg-transparent pl-8 pr-2 caption-3 font-mono focus:outline-none cursor-pointer ${
                    scrolled
                      ? "text-[#120D0B] hover:bg-black/6"
                      : "text-[#F4EFEA] hover:bg-white/8"
                  }`}
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option
                      key={c.code}
                      value={c.code}
                      className="bg-[#16110F] text-white"
                    >
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hidden sm:block">
                <WalletMultiButton />
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className={`lg:hidden pv-transition inline-flex h-9 w-9 items-center justify-center rounded-[10px] transition-transform duration-300 active:scale-95 ${
                  scrolled
                    ? "bg-black/8 text-[#120D0B]"
                    : "bg-white/8 text-white"
                }`}
              >
                {mobileMenuOpen ? (
                  <X size={18} weight="bold" />
                ) : (
                  <List size={18} weight="bold" />
                )}
              </button>
            </div>
          </nav>
        </motion.header>

        {/* Full-Height Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="fixed inset-0 z-50 bg-[#0D0A09]/95 backdrop-blur-xl md:hidden flex flex-col justify-between p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PocketVaultLogo size={32} />
                  <span className="font-display text-2xl text-white">
                    PocketVault
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white"
                >
                  <X size={20} weight="bold" />
                </button>
              </div>

              <div className="flex flex-col gap-6">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(idx * 0.06, 0.3),
                      ease: EASE,
                    }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="heading-3 text-white"
                  >
                    {item.label}
                  </motion.a>
                ))}
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center rounded-xl border border-white/12 bg-white/5 p-1">
                  {(
                    [
                      { id: "mainnet-beta", label: "Mainnet" },
                      { id: "devnet", label: "Devnet" },
                    ] as const
                  ).map((net) => (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => setNetwork(net.id)}
                      className={`rounded-lg px-3 py-1.5 caption-3 font-mono ${
                        network === net.id
                          ? "bg-[#F4EFEA] text-[#120D0B]"
                          : "text-[#F4EFEA]/65"
                      }`}
                    >
                      {net.label}
                    </button>
                  ))}
                </div>
                <div>
                  <WalletMultiButton />
                </div>
                <p className="caption-4 text-[#F4EFEA]/55">
                  Live RWA pricing powered by CoinGecko API
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main id="main-content" className="flex-1">
          {/* Peakline Redshift Atmospheric Hero Stage */}
          <section className="relative overflow-hidden redshift-hero-stage pt-32 pb-20 sm:pt-40 sm:pb-28">
            {/* Vertical Luminous Redshift Beam */}
            <div
              aria-hidden="true"
              className="redshift-beam pointer-events-none absolute top-0 left-1/2 h-[300px] w-[2px] -translate-x-1/2"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255,59,34,0) 0%, rgba(255,107,74,0.75) 55%, #FF3B22 100%)",
                boxShadow: "0 0 28px 6px rgba(255, 59, 34, 0.45)",
              }}
            />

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

            <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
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
                PocketVault checks live Solana pool liquidity against real
                market prices through CoinGecko so you always pay a fair price
                in your own currency.
              </motion.p>

              {/* Primary Ivory CTA + Trust Proof */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.56, ease: EASE }}
                className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <motion.a
                  href="#explore"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="pv-transition redshift-cta inline-flex items-center gap-2 rounded-xl px-6 py-3 button-lg transition-[transform,background-color,box-shadow] duration-300"
                >
                  Start saving now
                  <ArrowDown size={18} weight="bold" />
                </motion.a>

                <div className="inline-flex items-center gap-2 caption-2 text-[#F4EFEA]/70">
                  <ShieldCheck
                    size={18}
                    weight="fill"
                    className="text-emerald-400"
                  />
                  Verified Solana mints · Zero jargon
                </div>
              </motion.div>

              {/* Floating Dark-Glass Telemetry Strip */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.68, ease: EASE }}
                className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left"
              >
                <div className="glass-pill rounded-2xl p-5">
                  <div className="caption-4 text-[#F4EFEA]/55">
                    Assets tracked
                  </div>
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

          {/* Explore Live RWA Vaults */}
          <section
            id="explore"
            aria-labelledby="explore-heading"
            className="py-16 sm:py-24"
          >
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <h2 id="explore-heading" className="heading-2 text-white">
                    Real world assets ready to save
                  </h2>
                  <p className="body-6 mt-2 text-[#F4EFEA]/65">
                    Every card runs a live Fair Price Check comparing CoinGecko
                    market prices against Solana DEX liquidity.
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="pv-transition self-start md:self-auto inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#16110F] px-3.5 py-2 button-sm text-[#F4EFEA] hover:border-white/25 hover:bg-[#1E1714] disabled:opacity-50"
                >
                  <ArrowsClockwise
                    size={16}
                    weight="bold"
                    className={refreshing ? "animate-spin" : ""}
                  />
                  {refreshing ? "Refreshing..." : "Refresh prices"}
                </motion.button>
              </div>

              {/* Devnet Clarity Banner */}
              <AnimatePresence initial={false}>
                {isDevnet && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#C88D5C]/35 bg-[#C88D5C]/10 px-4 py-3"
                  >
                    <p className="caption-2 text-[#F4EFEA]/90">
                      <span className="font-semibold text-white">
                        Devnet test mode:
                      </span>{" "}
                      Prices and Solana pool depth always reflect live Mainnet
                      CoinGecko markets, while your deposits, wallet reads, and
                      Gift Blinks execute for free on Solana Devnet.
                    </p>
                    <button
                      type="button"
                      onClick={() => setNetwork("mainnet-beta")}
                      className="pv-transition shrink-0 self-start sm:self-auto rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 caption-3 text-white hover:bg-white/15"
                    >
                      Switch to Mainnet
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Animated Category Filter Pills + Search */}
              <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/8 bg-[#16110F] p-1.5">
                  {CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`relative rounded-lg px-3 py-1.5 button-sm transition-colors duration-300 ${
                          active
                            ? "text-[#120D0B]"
                            : "text-[#F4EFEA]/65 hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="active-category-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-lg bg-[#F4EFEA]"
                          />
                        )}
                        <span className="relative z-10">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-64">
                  <MagnifyingGlass
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#F4EFEA]/45"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Gold, Apple, S&P..."
                    aria-label="Search real world assets"
                    className="w-full rounded-xl border border-white/10 bg-[#16110F] py-2.5 pl-10 pr-3 body-6 text-white placeholder:text-[#F4EFEA]/40 focus:border-[#FF3B22]/70 focus:outline-none"
                  />
                </div>
              </div>

              {/* Staggered Asset Cards Grid */}
              {filteredAssets.length === 0 ? (
                <div className="mt-6 redshift-card rounded-2xl p-8 text-center">
                  <p className="title-3 text-white">
                    No assets match &ldquo;{searchQuery}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("all");
                      setSearchQuery("");
                    }}
                    className="redshift-cta mt-4 rounded-xl px-4 py-2 button-sm"
                  >
                    Show all assets
                  </button>
                </div>
              ) : (
                <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredAssets.map((asset, idx) => {
                    const isPositive = asset.change24hPct >= 0;
                    const fairBadgeClass =
                      asset.fairPrice.status === "fair"
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                        : asset.fairPrice.status === "caution"
                          ? "bg-amber-500/10 text-amber-300 border-amber-500/25"
                          : "bg-red-500/10 text-red-300 border-red-500/25";

                    return (
                      <motion.article
                        key={asset.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.5,
                          delay: (idx % 3) * 0.06,
                          ease: EASE,
                        }}
                        whileHover={{ y: -4 }}
                        className="pv-transition group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/9 bg-[#16110F] p-5 transition-[border-color,box-shadow] duration-300 hover:border-[#FF3B22]/45 hover:shadow-[0_16px_48px_rgba(255,59,34,0.12)]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <AssetIcon
                                src={asset.imageUrl}
                                fallbackSrc={asset.fallbackImageUrl}
                                alt={asset.name}
                                size={42}
                              />
                              <div>
                                <h3 className="title-2 text-white">
                                  {asset.shortName}
                                </h3>
                                <p className="caption-4 text-[#F4EFEA]/55">
                                  {asset.tokenSymbol} · {asset.issuer}
                                </p>
                              </div>
                            </div>
                            <Sparkline
                              data={asset.sparkline7d}
                              positive={isPositive}
                              width={72}
                              height={28}
                            />
                          </div>

                          <div className="mt-5 flex items-baseline justify-between gap-2">
                            <div className="heading-5 font-mono text-white tabular-nums">
                              {formatFiat(asset.priceUsd, currency, fxRate)}
                            </div>
                            <span
                              className={`caption-3 font-mono tabular-nums ${
                                isPositive
                                  ? "text-emerald-400"
                                  : "text-[#FF6B4A]"
                              }`}
                            >
                              {isPositive ? "+" : ""}
                              {asset.change24hPct.toFixed(2)}% (24h)
                            </span>
                          </div>

                          <p className="caption-2 mt-2.5 text-[#F4EFEA]/65">
                            {asset.whyPeopleSaveInIt}
                          </p>

                          {/* Fair Price Verdict Pill */}
                          <div
                            className={`mt-4 rounded-xl border px-3 py-2 ${fairBadgeClass}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 caption-3">
                                {asset.fairPrice.status === "fair" ? (
                                  <CheckCircle size={15} weight="fill" />
                                ) : (
                                  <WarningCircle size={15} weight="fill" />
                                )}
                                {asset.fairPrice.label}
                              </span>
                              <span className="caption-4 font-mono">
                                {formatCompactUsd(asset.fairPrice.liquidityUsd)}{" "}
                                depth
                              </span>
                            </div>
                          </div>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setActiveAsset(asset)}
                          className="pv-transition mt-5 w-full rounded-xl border border-white/14 bg-white/6 px-4 py-2.5 button-sm text-[#F4EFEA] transition-colors duration-300 group-hover:border-[#F4EFEA] group-hover:bg-[#F4EFEA] group-hover:text-[#120D0B]"
                        >
                          Save in {asset.shortName}
                        </motion.button>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* How It Works (3 Clear Steps) */}
          <ScrollReveal>
            <section className="py-12 sm:py-20" aria-labelledby="how-heading">
              <div className="mx-auto max-w-5xl px-4 sm:px-6">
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
                    <div
                      key={step.num}
                      className="redshift-card rounded-2xl p-6"
                    >
                      <span className="caption-3 font-mono text-[#FF6B4A]">
                        {step.num}
                      </span>
                      <h3 className="title-2 mt-2.5 text-white">{step.title}</h3>
                      <p className="body-6 mt-2 text-[#F4EFEA]/65">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </ScrollReveal>

          {/* Word-by-Word Editorial Serif Tagline Reveal */}
          <TaglineReveal />

          {/* Weekly Goal Simulator */}
          <ScrollReveal>
            <GoalSimulator
              assets={data.assets}
              currency={currency}
              fxRate={fxRate}
              onAddGoal={handleAddGoal}
            />
          </ScrollReveal>

          {/* My Vault */}
          <ScrollReveal>
            <MyVaultSection
              assets={data.assets}
              currency={currency}
              fxRate={fxRate}
              goals={goals}
              practicePositions={practicePositions}
              onRemoveGoal={handleRemoveGoal}
              onQuickSaveAsset={(asset) => setActiveAsset(asset)}
              onClearPractice={handleClearPractice}
            />
          </ScrollReveal>

          {/* Gift a Share (Solana Blinks) */}
          <ScrollReveal>
            <GiftBlinkSection
              assets={data.assets}
              currency={currency}
              fxRate={fxRate}
            />
          </ScrollReveal>

          {/* Interactive Accordion FAQ */}
          <ScrollReveal>
            <section
              id="faq"
              aria-labelledby="faq-heading"
              className="py-16 sm:py-24"
            >
              <div className="mx-auto max-w-4xl px-4 sm:px-6">
                <h2
                  id="faq-heading"
                  className="heading-2 text-center text-white"
                >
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
                          onClick={() =>
                            setOpenFaqIndex(isOpen ? null : idx)
                          }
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
        </main>

        {/* Footer with Required CoinGecko Attribution */}
        <footer className="border-t border-white/10 bg-[#120D0B] py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <PocketVaultLogo size={28} />
                <span className="font-display text-xl text-white">
                  PocketVault
                </span>
              </div>
              <p className="caption-2 text-[#F4EFEA]/65">
                Data powered by{" "}
                <a
                  href="https://www.coingecko.com/en/api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#F4EFEA] underline underline-offset-2 hover:text-[#FF6B4A]"
                >
                  CoinGecko API
                </a>{" "}
                (RWA Markets, Solana Onchain Pools, Multi Fiat Simple Price, and
                Historical Market Charts).
              </p>
              <div className="flex flex-wrap items-center gap-2 caption-5 font-mono text-[#F4EFEA]/45">
                <Sparkle size={12} weight="fill" className="text-[#C88D5C]" />
                <span>Endpoints: {data.endpointsUsed.join(" · ")}</span>
              </div>
            </div>

            <div className="flex items-center gap-5 caption-2 text-[#F4EFEA]/65">
              <Link href="/privacy" className="hover:text-white">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-white">
                Terms
              </Link>
              <a
                href="/actions.json"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Solana Actions
              </a>
            </div>
          </div>
        </footer>

        {/* 1-Tap Save Drawer / Modal */}
        <SaveAssetModal
          asset={activeAsset}
          currency={currency}
          fxRate={fxRate}
          onClose={() => setActiveAsset(null)}
          onPracticeDeposit={handlePracticeDeposit}
        />
      </div>
    </MotionConfig>
  );
}
