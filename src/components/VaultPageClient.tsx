"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  CheckCircle,
  ShareNetwork,
  Trash,
} from "@phosphor-icons/react";
import { formatFiat } from "@/lib/rwa-catalog";
import { useAppState } from "@/lib/app-state-context";
import { MyVaultSection } from "./MyVaultSection";
import { ShareVaultCardModal } from "./ShareVaultCardModal";

export function VaultPageClient() {
  const {
    data,
    currency,
    fxRate,
    goals,
    practicePositions,
    removeGoal,
    setActiveAsset,
    clearPractice,
    priceAlerts,
    addPriceAlert,
    removePriceAlert,
  } = useAppState();

  const [shareOpen, setShareOpen] = useState(false);
  const [alertAssetId, setAlertAssetId] = useState("gold");
  const [alertTargetUsd, setAlertTargetUsd] = useState("");

  const assetMap = new Map(data.assets.map((a) => [a.id, a]));
  const selectedAlertAsset =
    assetMap.get(alertAssetId) ?? data.assets[0];

  function handleQuickAddAlert() {
    if (!selectedAlertAsset) return;
    const parsed = Number(alertTargetUsd);
    const target =
      Number.isFinite(parsed) && parsed > 0
        ? parsed
        : Math.round(selectedAlertAsset.priceUsd * 0.98 * 100) / 100;

    addPriceAlert({
      id: `alert-${Date.now()}`,
      assetId: selectedAlertAsset.id,
      targetPriceUsd: target,
      requireFairPrice: true,
      createdAt: new Date().toISOString(),
    });
    setAlertTargetUsd("");
  }

  return (
    <div className="pt-12 sm:pt-16">
      <MyVaultSection
        assets={data.assets}
        currency={currency}
        fxRate={fxRate}
        goals={goals}
        practicePositions={practicePositions}
        onRemoveGoal={removeGoal}
        onQuickSaveAsset={(asset) => setActiveAsset(asset)}
        onClearPractice={clearPractice}
      />

      {/* Fair-Price Watchlist & Shareable Milestone Card */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 space-y-6">
        <div className="redshift-card rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 title-2 text-white">
                <Bell size={20} weight="duotone" className="text-[#FF6B4A]" />
                Fair-Price Watchlist
              </div>
              <p className="caption-2 text-[#F4EFEA]/65 mt-1">
                Get an instant green signal when your target RWA dips to your
                entry price with healthy Solana pool liquidity.
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShareOpen(true)}
              className="pv-transition self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-[#FF3B22]/40 bg-[#FF3B22]/15 px-4 py-2.5 button-sm text-white hover:bg-[#FF3B22]/25"
            >
              <ShareNetwork size={16} weight="bold" />
              Share Vault Card
            </motion.button>
          </div>

          {/* Quick Add Watch Alert */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <select
              value={alertAssetId}
              onChange={(e) => setAlertAssetId(e.target.value)}
              aria-label="Asset to watch"
              className="rounded-xl border border-white/12 bg-[#0D0A09] px-3.5 py-2.5 body-6 text-white focus:border-[#FF3B22]/70 focus:outline-none"
            >
              {data.assets.map((a) => (
                <option key={a.id} value={a.id} className="bg-[#16110F]">
                  {a.shortName} ({a.tokenSymbol}) · Now{" "}
                  {formatFiat(a.priceUsd, currency, fxRate)}
                </option>
              ))}
            </select>

            <input
              type="number"
              step="0.01"
              min="0.01"
              value={alertTargetUsd}
              onChange={(e) => setAlertTargetUsd(e.target.value)}
              placeholder={
                selectedAlertAsset
                  ? `Target USD (e.g. ${(
                      selectedAlertAsset.priceUsd * 0.98
                    ).toFixed(2)})`
                  : "Target price (USD)"
              }
              aria-label="Target entry price in USD"
              className="flex-1 rounded-xl border border-white/12 bg-[#0D0A09] px-3.5 py-2.5 font-mono body-6 text-white placeholder:font-sans placeholder:text-[#F4EFEA]/40 focus:border-[#FF3B22]/70 focus:outline-none"
            />

            <button
              type="button"
              onClick={handleQuickAddAlert}
              className="pv-transition redshift-cta rounded-xl px-5 py-2.5 button-sm"
            >
              Add Alert
            </button>
          </div>

          {/* Active Alerts List */}
          {priceAlerts.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
              {priceAlerts.map((alert) => {
                const asset = assetMap.get(alert.assetId);
                if (!asset) return null;
                const priceMet = asset.priceUsd <= alert.targetPriceUsd;
                const fairMet =
                  !alert.requireFairPrice || asset.fairPrice.status === "fair";
                const triggered = priceMet && fairMet;

                return (
                  <div
                    key={alert.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                      triggered
                        ? "border-emerald-500/35 bg-emerald-500/10"
                        : "border-white/10 bg-[#0D0A09]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="title-4 text-white">
                          {asset.shortName}
                        </span>
                        {triggered ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 caption-5 font-mono text-emerald-300">
                            <CheckCircle size={12} weight="fill" />
                            Triggered!
                          </span>
                        ) : (
                          <span className="rounded-full bg-white/8 px-2 py-0.5 caption-5 font-mono text-[#C88D5C]">
                            Watching
                          </span>
                        )}
                      </div>
                      <p className="caption-3 font-mono text-[#F4EFEA]/70 mt-1">
                        Target ≤{" "}
                        {formatFiat(alert.targetPriceUsd, currency, fxRate)} ·
                        Now {formatFiat(asset.priceUsd, currency, fxRate)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {triggered && (
                        <button
                          type="button"
                          onClick={() => setActiveAsset(asset)}
                          className="rounded-lg bg-[#F4EFEA] px-2.5 py-1.5 caption-4 font-semibold text-[#120D0B]"
                        >
                          Save
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removePriceAlert(alert.id)}
                        aria-label={`Remove ${asset.shortName} alert`}
                        className="rounded-lg p-1.5 text-[#F4EFEA]/45 hover:bg-white/8 hover:text-white"
                      >
                        <Trash size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="caption-2 text-[#F4EFEA]/50 mt-4">
              No price alerts yet. Add a target above or from any asset chart
              page.
            </p>
          )}
        </div>

        {/* Navigation Bridge */}
        <div className="redshift-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-5">
          <p className="body-5 text-[#F4EFEA]/80">
            Want to add a new asset, scan a long-tail token, or backtest a
            weekly habit?
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/explore"
              className="pv-transition inline-flex items-center gap-2 rounded-xl bg-[#F4EFEA] px-4 py-2 button-sm text-[#120D0B] hover:bg-white"
            >
              Explore assets
              <ArrowRight size={15} weight="bold" />
            </Link>
            <Link
              href="/check"
              className="pv-transition inline-flex items-center gap-2 rounded-xl border border-white/14 bg-white/6 px-4 py-2 button-sm text-[#F4EFEA] hover:bg-white/12"
            >
              Check any token
            </Link>
            <Link
              href="/simulator"
              className="pv-transition inline-flex items-center gap-2 rounded-xl border border-white/14 bg-white/6 px-4 py-2 button-sm text-[#F4EFEA] hover:bg-white/12"
            >
              Goal Simulator
            </Link>
          </div>
        </div>
      </section>

      <ShareVaultCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        assets={data.assets}
        currency={currency}
        fxRate={fxRate}
        goals={goals}
        practicePositions={practicePositions}
      />
    </div>
  );
}
