"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowSquareOut,
  Bell,
  CheckCircle,
  ShieldCheck,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import type { HistoricalSeriesPayload } from "@/lib/coingecko";
import { formatCompactUsd, formatFiat } from "@/lib/rwa-catalog";
import { useAppState } from "@/lib/app-state-context";
import { AssetIcon } from "./AssetIcon";

const EASE = [0.22, 1, 0.36, 1] as const;

const RANGES = [
  { days: 7, label: "7D" },
  { days: 30, label: "30D" },
  { days: 90, label: "90D" },
  { days: 365, label: "1Y" },
];

export function AssetDetailClient({ assetId }: { assetId: string }) {
  const { data, currency, fxRate, setActiveAsset, addPriceAlert } =
    useAppState();
  const asset = data.assets.find((a) => a.id === assetId) ?? data.assets[0];

  const [days, setDays] = useState(30);
  const [series, setSeries] = useState<HistoricalSeriesPayload | null>(null);
  const [loadingChart, setLoadingChart] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const [targetUsdInput, setTargetUsdInput] = useState(() =>
    asset ? String(Math.round(asset.priceUsd * 0.98 * 100) / 100) : "100"
  );
  const [requireFair, setRequireFair] = useState(true);
  const [alertSaved, setAlertSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setLoadingChart(true);
        setHoverIdx(null);
      }
    });

    fetch(`/api/history/${encodeURIComponent(assetId)}?days=${days}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: HistoricalSeriesPayload | null) => {
        if (!cancelled && payload?.points?.length) {
          setSeries(payload);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingChart(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assetId, days]);

  const chart = useMemo(() => {
    const pts = series?.points ?? [];
    if (pts.length < 2) return null;

    const W = 680;
    const H = 240;
    const padX = 12;
    const padY = 20;

    const prices = pts.map((p) => p.priceUsd);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const span = max - min || 1;

    const coords = pts.map((p, idx) => ({
      x: padX + (idx / (pts.length - 1)) * (W - padX * 2),
      y: H - padY - ((p.priceUsd - min) / span) * (H - padY * 2),
      priceUsd: p.priceUsd,
      timestamp: p.timestamp,
    }));

    const linePath = coords
      .map(
        (c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`
      )
      .join(" ");
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(
      1
    )},${H} L${coords[0].x.toFixed(1)},${H} Z`;

    const first = pts[0].priceUsd;
    const last = pts[pts.length - 1].priceUsd;
    const periodPct = first > 0 ? ((last - first) / first) * 100 : 0;

    return { W, H, coords, linePath, areaPath, periodPct, min, max };
  }, [series]);

  if (!asset) return null;

  const activePoint =
    hoverIdx !== null && chart?.coords[hoverIdx]
      ? chart.coords[hoverIdx]
      : null;

  const displayPriceUsd = activePoint ? activePoint.priceUsd : asset.priceUsd;
  const displayPct = chart ? chart.periodPct : asset.change24hPct;
  const isPositive = displayPct >= 0;

  function handleSaveAlert() {
    const target = Number(targetUsdInput);
    if (!Number.isFinite(target) || target <= 0) return;
    addPriceAlert({
      id: `alert-${Date.now()}`,
      assetId: asset.id,
      targetPriceUsd: target,
      requireFairPrice: requireFair,
      createdAt: new Date().toISOString(),
    });
    setAlertSaved(true);
    setTimeout(() => setAlertSaved(false), 3000);
  }

  return (
    <section className="pt-28 pb-20 sm:pt-36 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 caption-3 text-[#C88D5C] hover:text-white"
        >
          <ArrowLeft size={15} weight="bold" />
          Back to Explore
        </Link>

        {/* Hero Row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
        >
          <div className="flex items-center gap-4">
            <AssetIcon
              src={asset.imageUrl}
              fallbackSrc={asset.fallbackImageUrl}
              alt={asset.name}
              size={56}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="heading-2 text-white">{asset.shortName}</h1>
                <span className="glass-pill rounded-full px-3 py-0.5 caption-4 font-mono text-[#C88D5C]">
                  {asset.tokenSymbol}
                </span>
              </div>
              <p className="body-6 text-[#F4EFEA]/65 mt-0.5">
                {asset.name} · Issued by {asset.issuer}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveAsset(asset)}
              className="pv-transition redshift-cta rounded-xl px-6 py-3 button-md"
            >
              Save in {asset.shortName}
            </motion.button>
            <Link
              href={`/check?q=${encodeURIComponent(asset.solanaMint)}`}
              className="pv-transition rounded-xl border border-white/14 bg-white/6 px-4 py-3 button-sm text-[#F4EFEA] hover:bg-white/12"
            >
              Deep Token Scan
            </Link>
          </div>
        </motion.div>

        {/* Main 2-Column Layout */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive CoinGecko Chart */}
          <div className="lg:col-span-8 redshift-card rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="caption-4 text-[#F4EFEA]/55">
                  {activePoint
                    ? new Date(activePoint.timestamp).toLocaleDateString(
                        undefined,
                        { month: "short", day: "numeric", year: "numeric" }
                      )
                    : `Live price (${currency.label})`}
                </div>
                <div className="heading-3 font-mono text-white tabular-nums mt-1">
                  {formatFiat(displayPriceUsd, currency, fxRate)}
                </div>
                <div
                  className={`caption-3 font-mono mt-1 ${
                    isPositive ? "text-emerald-400" : "text-[#FF6B4A]"
                  }`}
                >
                  {isPositive ? "+" : ""}
                  {displayPct.toFixed(2)}% over {days}d
                </div>
              </div>

              <div className="inline-flex rounded-xl border border-white/10 bg-[#0D0A09] p-1 self-start">
                {RANGES.map((r) => (
                  <button
                    key={r.days}
                    type="button"
                    onClick={() => setDays(r.days)}
                    className={`relative rounded-lg px-3 py-1.5 caption-4 font-mono transition-colors ${
                      days === r.days
                        ? "text-[#120D0B]"
                        : "text-[#F4EFEA]/65 hover:text-white"
                    }`}
                  >
                    {days === r.days && (
                      <motion.span
                        layoutId="detail-range-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#F4EFEA]"
                      />
                    )}
                    <span className="relative z-10">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG Chart */}
            <div className="mt-6">
              {loadingChart || !chart ? (
                <div className="h-60 w-full rounded-xl bg-white/5 animate-pulse" />
              ) : (
                <div className="relative">
                  <svg
                    viewBox={`0 0 ${chart.W} ${chart.H}`}
                    className="h-60 w-full select-none overflow-visible"
                    onMouseLeave={() => setHoverIdx(null)}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(
                        0,
                        Math.min(1, (e.clientX - rect.left) / rect.width)
                      );
                      setHoverIdx(
                        Math.round(ratio * (chart.coords.length - 1))
                      );
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="pv-detail-area"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={isPositive ? "#34d399" : "#FF3B22"}
                          stopOpacity="0.28"
                        />
                        <stop
                          offset="100%"
                          stopColor={isPositive ? "#34d399" : "#FF3B22"}
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    <path d={chart.areaPath} fill="url(#pv-detail-area)" />
                    <motion.path
                      key={`${assetId}-${days}`}
                      d={chart.linePath}
                      fill="none"
                      stroke={isPositive ? "#34d399" : "#FF6B4A"}
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.75, ease: EASE }}
                    />

                    {activePoint && (
                      <>
                        <line
                          x1={activePoint.x}
                          y1={10}
                          x2={activePoint.x}
                          y2={chart.H - 10}
                          stroke="rgba(244,239,234,0.28)"
                          strokeDasharray="4 4"
                        />
                        <circle
                          cx={activePoint.x}
                          cy={activePoint.y}
                          r="5.5"
                          fill="#F4EFEA"
                          stroke={isPositive ? "#34d399" : "#FF3B22"}
                          strokeWidth="2.5"
                        />
                      </>
                    )}
                  </svg>

                  <div className="mt-2 flex items-center justify-between caption-5 font-mono text-[#F4EFEA]/45">
                    <span>
                      Low: {formatFiat(chart.min, currency, fxRate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkle size={11} weight="fill" className="text-[#C88D5C]" />
                      Hover chart to inspect · CoinGecko Historical API
                    </span>
                    <span>
                      High: {formatFiat(chart.max, currency, fxRate)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-white/10">
              <h2 className="title-3 text-white">Why people save in {asset.shortName}</h2>
              <p className="body-6 mt-1.5 text-[#F4EFEA]/70">
                {asset.plainEnglishSummary}
              </p>
            </div>
          </div>

          {/* Right: Fair Price Proof + Watchlist Alert */}
          <div className="lg:col-span-4 space-y-5">
            {/* Fair Price Check Math Proof */}
            <div className="redshift-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 title-3 text-white">
                  {asset.fairPrice.status === "fair" ? (
                    <ShieldCheck
                      size={20}
                      weight="fill"
                      className="text-emerald-400"
                    />
                  ) : (
                    <WarningCircle
                      size={20}
                      weight="fill"
                      className="text-amber-400"
                    />
                  )}
                  Fair Price Proof
                </span>
                <span className="caption-3 font-mono text-[#C88D5C]">
                  {asset.fairPrice.label}
                </span>
              </div>

              <p className="caption-2 mt-2 text-[#F4EFEA]/65">
                {asset.fairPrice.explanation}
              </p>

              <dl className="mt-4 space-y-2.5 rounded-xl border border-white/8 bg-[#0D0A09] p-4 caption-2">
                <div className="flex justify-between">
                  <dt className="text-[#F4EFEA]/55">CoinGecko ref price</dt>
                  <dd className="font-mono text-white">
                    {formatFiat(
                      asset.fairPrice.referencePriceUsd,
                      currency,
                      fxRate
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#F4EFEA]/55">Solana DEX price</dt>
                  <dd className="font-mono text-white">
                    {formatFiat(
                      asset.fairPrice.onchainPriceUsd,
                      currency,
                      fxRate
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#F4EFEA]/55">Live spread</dt>
                  <dd className="font-mono text-emerald-400">
                    {asset.fairPrice.spreadPct >= 0 ? "+" : ""}
                    {asset.fairPrice.spreadPct.toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#F4EFEA]/55">Solana pool depth</dt>
                  <dd className="font-mono text-white">
                    {formatCompactUsd(asset.fairPrice.liquidityUsd)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#F4EFEA]/55">24h DEX volume</dt>
                  <dd className="font-mono text-white">
                    {formatCompactUsd(asset.fairPrice.volume24hUsd)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#F4EFEA]/55">Primary DEX</dt>
                  <dd className="font-mono text-[#C88D5C]">
                    {asset.fairPrice.topDex} ({asset.fairPrice.poolCount} pools)
                  </dd>
                </div>
              </dl>

              <a
                href={`https://solscan.io/token/${asset.solanaMint}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 caption-3 text-[#F4EFEA] hover:bg-white/10"
              >
                Verify mint on Solscan
                <ArrowSquareOut size={14} />
              </a>
            </div>

            {/* Fair-Price Watchlist Alert Card */}
            <div className="redshift-card rounded-2xl p-6">
              <div className="flex items-center gap-2 title-3 text-white">
                <Bell size={18} weight="duotone" className="text-[#FF6B4A]" />
                Fair-Price Watch Alert
              </div>
              <p className="caption-2 mt-1.5 text-[#F4EFEA]/65">
                Track a target entry price for {asset.shortName} inside My
                Vault.
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="alert-target-usd"
                    className="caption-4 text-[#F4EFEA]/60 block"
                  >
                    Alert when price is at or below (USD)
                  </label>
                  <input
                    id="alert-target-usd"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={targetUsdInput}
                    onChange={(e) => setTargetUsdInput(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0D0A09] px-3 py-2 font-mono body-5 text-white focus:border-[#FF3B22]/70 focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2 caption-3 text-[#F4EFEA]/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireFair}
                    onChange={(e) => setRequireFair(e.target.checked)}
                    className="accent-[#FF3B22]"
                  />
                  Only trigger when Fair Price Check is green
                </label>

                <button
                  type="button"
                  onClick={handleSaveAlert}
                  className="pv-transition w-full rounded-xl border border-white/14 bg-white/8 px-4 py-2.5 button-sm text-white hover:bg-[#F4EFEA] hover:text-[#120D0B]"
                >
                  Add to Watchlist
                </button>

                {alertSaved && (
                  <p className="inline-flex items-center gap-1.5 caption-3 text-emerald-400">
                    <CheckCircle size={15} weight="fill" />
                    Added! View in{" "}
                    <Link href="/vault" className="underline">
                      My Vault
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
