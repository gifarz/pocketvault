"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, CheckCircle, TrendUp } from "@phosphor-icons/react";
import type { HistoricalSeriesPayload, LiveRwaAsset } from "@/lib/coingecko";
import { formatFiat, type CurrencyConfig } from "@/lib/rwa-catalog";
import type { SavingsGoal } from "@/lib/vault-storage";
import { AssetIcon } from "./AssetIcon";

interface GoalSimulatorProps {
  assets: LiveRwaAsset[];
  currency: CurrencyConfig;
  fxRate: number;
  onAddGoal: (goal: SavingsGoal) => void;
}

const TIMEFRAMES = [
  { days: 90, label: "3 months" },
  { days: 180, label: "6 months" },
  { days: 365, label: "1 year" },
];

export function GoalSimulator({
  assets,
  currency,
  fxRate,
  onAddGoal,
}: GoalSimulatorProps) {
  const [selectedAssetId, setSelectedAssetId] = useState<string>("gold");
  const [weeklyUsd, setWeeklyUsd] = useState<number>(25);
  const [days, setDays] = useState<number>(365);
  const [series, setSeries] = useState<HistoricalSeriesPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const selectedAsset =
    assets.find((a) => a.id === selectedAssetId) ?? assets[0];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSavedNotice(null);

    fetch(`/api/history/${encodeURIComponent(selectedAssetId)}?days=${days}`)
      .then((res) => res.json())
      .then((data: HistoricalSeriesPayload) => {
        if (!cancelled && Array.isArray(data.points)) {
          setSeries(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedAssetId, days]);

  const simulation = useMemo(() => {
    const pts = series?.points ?? [];
    if (pts.length < 2) return null;

    const totalWeeks = Math.max(4, Math.round(days / 7));
    const depositPerPoint = (weeklyUsd * totalWeeks) / pts.length;

    let cumulativeTokens = 0;
    let cumulativeDeposited = 0;

    const timeline = pts.map((pt) => {
      cumulativeDeposited += depositPerPoint;
      cumulativeTokens += pt.priceUsd > 0 ? depositPerPoint / pt.priceUsd : 0;
      const portfolioValueUsd = cumulativeTokens * pt.priceUsd;
      return {
        timestamp: pt.timestamp,
        depositedUsd: cumulativeDeposited,
        valueUsd: portfolioValueUsd,
      };
    });

    const last = timeline[timeline.length - 1];
    const profitUsd = last.valueUsd - last.depositedUsd;
    const profitPct =
      last.depositedUsd > 0 ? (profitUsd / last.depositedUsd) * 100 : 0;

    return {
      timeline,
      totalDepositedUsd: last.depositedUsd,
      endingValueUsd: last.valueUsd,
      profitUsd,
      profitPct,
      totalTokens: cumulativeTokens,
    };
  }, [series, weeklyUsd, days]);

  const chartSvg = useMemo(() => {
    if (!simulation || simulation.timeline.length < 2) return null;
    const W = 600;
    const H = 210;
    const padX = 12;
    const padY = 18;

    const maxVal = Math.max(
      ...simulation.timeline.map((p) => Math.max(p.valueUsd, p.depositedUsd)),
      1
    );

    const toX = (idx: number) =>
      padX + (idx / (simulation.timeline.length - 1)) * (W - padX * 2);
    const toY = (val: number) => H - padY - (val / maxVal) * (H - padY * 2);

    const valueLine = simulation.timeline
      .map((p, i) => `${toX(i).toFixed(1)},${toY(p.valueUsd).toFixed(1)}`)
      .join(" ");

    const depositLine = simulation.timeline
      .map((p, i) => `${toX(i).toFixed(1)},${toY(p.depositedUsd).toFixed(1)}`)
      .join(" ");

    const areaPath = `M ${toX(0).toFixed(1)},${H - padY} L ${valueLine.replace(
      / /g,
      " L "
    )} L ${toX(simulation.timeline.length - 1).toFixed(1)},${H - padY} Z`;

    return { W, H, valueLine, depositLine, areaPath };
  }, [simulation]);

  function handleSaveGoal() {
    if (!selectedAsset) return;
    const targetUsd = Math.round(weeklyUsd * Math.max(12, Math.round(days / 7)));
    const newGoal: SavingsGoal = {
      id: `goal-${selectedAsset.id}-${Date.now()}`,
      title: `Weekly ${selectedAsset.shortName} vault`,
      assetId: selectedAsset.id,
      weeklyUsd,
      targetUsd,
      createdAt: new Date().toISOString(),
    };
    onAddGoal(newGoal);
    setSavedNotice(`Added weekly ${selectedAsset.shortName} goal to My Vault.`);
  }

  return (
    <section
      id="simulator"
      aria-labelledby="simulator-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="glass-pill caption-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[#C88D5C]">
              <TrendUp size={14} weight="bold" />
              Powered by CoinGecko Historical Prices
            </span>
            <h2 id="simulator-heading" className="heading-2 mt-4 text-white">
              What if you saved every week
            </h2>
            <p className="body-3 mt-2 max-w-[580px] text-[#F4EFEA]/65">
              Test a calm weekly deposit habit using real historical CoinGecko
              price data before you commit a single dollar.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-5 redshift-card rounded-2xl p-6 space-y-6">
            <div>
              <label className="title-4 text-[#F4EFEA] block">
                1. Pick an asset
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {assets.map((asset) => {
                  const active = asset.id === selectedAssetId;
                  return (
                    <motion.button
                      key={asset.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedAssetId(asset.id)}
                      className={`pv-transition flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors duration-300 ${
                        active
                          ? "border-[#F4EFEA] bg-[#F4EFEA] text-[#120D0B]"
                          : "border-white/10 bg-[#0D0A09] text-[#F4EFEA]/80 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <AssetIcon
                        src={asset.imageUrl}
                        fallbackSrc={asset.fallbackImageUrl}
                        alt={asset.shortName}
                        size={22}
                        className="rounded-md"
                      />
                      <span className="button-sm truncate">
                        {asset.shortName}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="weekly-slider" className="title-4 text-[#F4EFEA]">
                  2. Weekly deposit
                </label>
                <span className="title-3 font-mono text-white">
                  {formatFiat(weeklyUsd, currency, fxRate)} / wk
                </span>
              </div>
              <input
                id="weekly-slider"
                type="range"
                min={5}
                max={250}
                step={5}
                value={weeklyUsd}
                onChange={(e) => setWeeklyUsd(Number(e.target.value))}
                className="mt-3 w-full accent-[#FF3B22] cursor-pointer"
              />
              <div className="mt-1 flex justify-between caption-5 font-mono text-[#F4EFEA]/50">
                <span>{formatFiat(5, currency, fxRate)}</span>
                <span>{formatFiat(100, currency, fxRate)}</span>
                <span>{formatFiat(250, currency, fxRate)}</span>
              </div>
            </div>

            <div>
              <span className="title-4 text-[#F4EFEA] block">3. Time window</span>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.days}
                    type="button"
                    onClick={() => setDays(tf.days)}
                    className={`pv-transition rounded-xl border px-3 py-2 button-sm transition-colors duration-300 ${
                      days === tf.days
                        ? "border-[#F4EFEA] bg-[#F4EFEA] text-[#120D0B]"
                        : "border-white/10 bg-[#0D0A09] text-[#F4EFEA]/75 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleSaveGoal}
              className="pv-transition redshift-cta w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 button-md transition-[transform,background-color,box-shadow] duration-300"
            >
              <CalendarCheck size={18} weight="bold" />
              Start this weekly goal
            </motion.button>

            {savedNotice && (
              <p className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 caption-2 text-emerald-200">
                <CheckCircle size={16} weight="fill" className="shrink-0" />
                {savedNotice}
              </p>
            )}
          </div>

          {/* Chart & Outcome */}
          <div className="lg:col-span-7 redshift-card rounded-2xl p-6 flex flex-col justify-between">
            {loading || !simulation || !chartSvg ? (
              <div className="space-y-4 animate-pulse py-8">
                <div className="h-8 w-48 rounded-lg bg-white/10" />
                <div className="h-44 w-full rounded-xl bg-white/5" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-xl border border-white/8 bg-[#0D0A09] p-4">
                    <div className="caption-4 text-[#F4EFEA]/55">
                      Total deposited
                    </div>
                    <div className="heading-6 font-mono mt-1 text-white tabular-nums">
                      {formatFiat(simulation.totalDepositedUsd, currency, fxRate)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-[#0D0A09] p-4">
                    <div className="caption-4 text-[#F4EFEA]/55">
                      Estimated value
                    </div>
                    <div className="heading-6 font-mono mt-1 text-white tabular-nums">
                      {formatFiat(simulation.endingValueUsd, currency, fxRate)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-[#0D0A09] p-4">
                    <div className="caption-4 text-[#F4EFEA]/55">Net growth</div>
                    <div
                      className={`heading-6 font-mono mt-1 tabular-nums ${
                        simulation.profitUsd >= 0
                          ? "text-emerald-400"
                          : "text-[#FF6B4A]"
                      }`}
                    >
                      {simulation.profitUsd >= 0 ? "+" : ""}
                      {simulation.profitPct.toFixed(1)}%
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <svg
                    viewBox={`0 0 ${chartSvg.W} ${chartSvg.H}`}
                    className="w-full h-52 overflow-visible"
                    role="img"
                    aria-label={`Weekly savings projection chart for ${selectedAsset?.shortName}`}
                  >
                    <defs>
                      <linearGradient
                        id="pvAreaGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={
                            simulation.profitUsd >= 0 ? "#34D399" : "#FF3B22"
                          }
                          stopOpacity="0.28"
                        />
                        <stop
                          offset="100%"
                          stopColor={
                            simulation.profitUsd >= 0 ? "#34D399" : "#FF3B22"
                          }
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    <path d={chartSvg.areaPath} fill="url(#pvAreaGrad)" />
                    <polyline
                      fill="none"
                      stroke="rgba(244,239,234,0.3)"
                      strokeWidth="1.75"
                      strokeDasharray="5 5"
                      points={chartSvg.depositLine}
                    />
                    <polyline
                      fill="none"
                      stroke={simulation.profitUsd >= 0 ? "#34D399" : "#FF6B4A"}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={chartSvg.valueLine}
                    />
                  </svg>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 caption-4 text-[#F4EFEA]/60">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-4 rounded-full bg-emerald-400" />
                        Vault value ({simulation.totalTokens.toFixed(4)}{" "}
                        {selectedAsset?.tokenSymbol})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-4 bg-white/30" />
                        Cash deposited
                      </span>
                    </div>
                    <span className="caption-5 text-[#F4EFEA]/45">
                      Historical CoinGecko market chart · Past results do not
                      guarantee future returns
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
