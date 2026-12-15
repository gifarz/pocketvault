"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowsClockwise,
  CheckCircle,
  Compass,
  MagnifyingGlass,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  formatCompactUsd,
  formatFiat,
  type AssetCategory,
} from "@/lib/rwa-catalog";
import { useSolanaNetwork } from "@/lib/network-context";
import { useAppState } from "@/lib/app-state-context";
import { AssetIcon } from "./AssetIcon";
import { Sparkline } from "./Sparkline";

const CATEGORIES: Array<{ id: "all" | AssetCategory; label: string }> = [
  { id: "all", label: "All assets" },
  { id: "etf", label: "Index ETFs" },
  { id: "commodity", label: "Gold" },
  { id: "treasury", label: "US Treasuries" },
  { id: "stock", label: "Top stocks" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function ExplorePageClient() {
  const { setNetwork, isDevnet } = useSolanaNetwork();
  const { data, refreshing, refreshMarkets, currency, fxRate, setActiveAsset } =
    useAppState();

  const [category, setCategory] = useState<"all" | AssetCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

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

  return (
    <section
      aria-labelledby="explore-heading"
      className="pt-28 pb-20 sm:pt-36 sm:pb-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="glass-pill caption-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[#C88D5C]">
              <Compass size={14} weight="bold" />
              Verified Solana RWA Markets
            </span>
            <h1 id="explore-heading" className="heading-2 mt-4 text-white">
              Real world assets ready to save
            </h1>
            <p className="body-6 mt-2 max-w-2xl text-[#F4EFEA]/65">
              Every card runs a live Fair Price Check comparing CoinGecko market
              prices against Solana DEX liquidity before you deposit.
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={refreshMarkets}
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
                CoinGecko markets, while your deposits, wallet reads, and Gift
                Blinks execute for free on Solana Devnet.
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
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: (idx % 3) * 0.06,
                    ease: EASE,
                  }}
                  whileHover={{ y: -4 }}
                  className="pv-transition group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/9 bg-[#16110F] p-5 transition-[border-color,box-shadow] duration-300 hover:border-[#FF3B22]/45 hover:shadow-[0_16px_48px_rgba(255,59,34,0.12)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/explore/${asset.id}`}
                        className="flex items-center gap-3 hover:opacity-90"
                      >
                        <AssetIcon
                          src={asset.imageUrl}
                          fallbackSrc={asset.fallbackImageUrl}
                          alt={asset.name}
                          size={42}
                        />
                        <div>
                          <h2 className="title-2 text-white group-hover:text-[#F4EFEA]">
                            {asset.shortName}
                          </h2>
                          <p className="caption-4 text-[#F4EFEA]/55">
                            {asset.tokenSymbol} · {asset.issuer}
                          </p>
                        </div>
                      </Link>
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
                          isPositive ? "text-emerald-400" : "text-[#FF6B4A]"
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
                          {formatCompactUsd(asset.fairPrice.liquidityUsd)} depth
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveAsset(asset)}
                      className="pv-transition flex-1 rounded-xl border border-white/14 bg-white/6 px-4 py-2.5 button-sm text-[#F4EFEA] transition-colors duration-300 group-hover:border-[#F4EFEA] group-hover:bg-[#F4EFEA] group-hover:text-[#120D0B]"
                    >
                      Save in {asset.shortName}
                    </motion.button>
                    <Link
                      href={`/explore/${asset.id}`}
                      className="pv-transition rounded-xl border border-white/10 bg-[#0D0A09] px-3.5 py-2.5 caption-3 text-[#C88D5C] hover:border-white/25 hover:text-white"
                    >
                      Chart
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
