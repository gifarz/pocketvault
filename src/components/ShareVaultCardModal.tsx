"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DownloadSimple, ShareNetwork, X } from "@phosphor-icons/react";
import type { LiveRwaAsset } from "@/lib/coingecko";
import { formatFiat, type CurrencyConfig } from "@/lib/rwa-catalog";
import type { SavingsGoal, SimulatedPosition } from "@/lib/vault-storage";
import { PocketVaultLogo } from "./PocketVaultLogo";

interface ShareVaultCardModalProps {
  open: boolean;
  onClose: () => void;
  assets: LiveRwaAsset[];
  currency: CurrencyConfig;
  fxRate: number;
  goals: SavingsGoal[];
  practicePositions: SimulatedPosition[];
}

export function ShareVaultCardModal({
  open,
  onClose,
  assets,
  currency,
  fxRate,
  goals,
  practicePositions,
}: ShareVaultCardModalProps) {
  const [downloaded, setDownloaded] = useState(false);

  const assetMap = new Map(assets.map((a) => [a.id, a]));
  const totalWeeklyUsd = goals.reduce((s, g) => s + g.weeklyUsd, 0);
  const practiceTotalUsd = practicePositions.reduce((sum, pos) => {
    const asset = assetMap.get(pos.assetId);
    return sum + (asset ? pos.tokens * asset.priceUsd : pos.totalDepositedUsd);
  }, 0);

  const topAssetNames = Array.from(
    new Set([
      ...goals.map((g) => assetMap.get(g.assetId)?.shortName),
      ...practicePositions.map((p) => assetMap.get(p.assetId)?.shortName),
    ])
  )
    .filter((n): n is string => Boolean(n))
    .slice(0, 3);

  const displayAssets =
    topAssetNames.length > 0 ? topAssetNames : ["Physical Gold", "S&P 500"];

  function handleDownloadPng() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Obsidian + Redshift radial backdrop
    ctx.fillStyle = "#0D0A09";
    ctx.fillRect(0, 0, 1200, 630);

    const glow = ctx.createRadialGradient(600, 560, 40, 600, 540, 560);
    glow.addColorStop(0, "rgba(255, 59, 34, 0.38)");
    glow.addColorStop(0.5, "rgba(200, 141, 92, 0.14)");
    glow.addColorStop(1, "rgba(13, 10, 9, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 630);

    // Outer subtle border
    ctx.strokeStyle = "rgba(244, 239, 234, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 1144, 574);

    // Brand header
    ctx.fillStyle = "#C88D5C";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.fillText("POCKETVAULT · SOLANA RWA SAVINGS", 72, 104);

    // Main serif headline
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "400 64px Georgia, serif";
    ctx.fillText(
      `Saving ${formatFiat(Math.max(totalWeeklyUsd, 25), currency, fxRate)}/week`,
      72,
      206
    );
    ctx.fillStyle = "rgba(244, 239, 234, 0.85)";
    ctx.font = "400 48px Georgia, serif";
    ctx.fillText(`in ${displayAssets.join(", ")}`, 72, 272);

    // Stats row
    const stats = [
      {
        label: "ACTIVE GOALS",
        value: `${goals.length} weekly plans`,
      },
      {
        label: "VAULT SNAPSHOT",
        value:
          practiceTotalUsd > 0
            ? formatFiat(practiceTotalUsd, currency, fxRate)
            : "Ready on Solana",
      },
      {
        label: "FAIR PRICE DATA",
        value: "CoinGecko API Live",
      },
    ];

    stats.forEach((st, i) => {
      const x = 72 + i * 360;
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.fillRect(x, 344, 330, 124);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.strokeRect(x, 344, 330, 124);

      ctx.fillStyle = "rgba(244, 239, 234, 0.55)";
      ctx.font = "600 16px monospace";
      ctx.fillText(st.label, x + 24, 386);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "600 28px monospace";
      ctx.fillText(st.value, x + 24, 434);
    });

    // Footer URL
    ctx.fillStyle = "#FF6B4A";
    ctx.font = "600 22px monospace";
    ctx.fillText("pocketvault-sol.pages.dev", 72, 556);

    ctx.fillStyle = "rgba(244, 239, 234, 0.55)";
    ctx.font = "400 20px system-ui, sans-serif";
    ctx.fillText(
      "Verified Solana RWAs · Plain-English Fair Price Checks",
      460,
      556
    );

    const link = document.createElement("a");
    link.download = "pocketvault-savings-card.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  }

  const shareText = encodeURIComponent(
    `Saving ${formatFiat(
      Math.max(totalWeeklyUsd, 25),
      currency,
      fxRate
    )}/week in ${displayAssets.join(
      " & "
    )} directly from my Solana wallet with @coingecko Fair Price Checks on PocketVault.`
  );
  const shareUrl = encodeURIComponent("https://pocketvault-sol.pages.dev");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-card-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl rounded-2xl border border-white/12 bg-[#16110F] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 id="share-card-title" className="heading-4 text-white">
                Share your savings milestone
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share card modal"
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-[#F4EFEA]/70 hover:bg-white/10 hover:text-white"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Live Card Preview */}
            <div className="mt-5 relative overflow-hidden rounded-2xl border border-white/14 bg-[#0D0A09] p-6 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 105%, rgba(255,59,34,0.34) 0%, rgba(200,141,92,0.12) 45%, transparent 75%)",
                }}
              />
              <div className="relative">
                <div className="flex items-center gap-2.5">
                  <PocketVaultLogo size={30} />
                  <span className="caption-3 font-mono text-[#C88D5C]">
                    POCKETVAULT · SOLANA RWA SAVINGS
                  </span>
                </div>

                <div className="heading-3 mt-5 text-white">
                  Saving{" "}
                  {formatFiat(Math.max(totalWeeklyUsd, 25), currency, fxRate)}
                  /week
                </div>
                <div className="title-1 text-[#F4EFEA]/80 mt-1">
                  in {displayAssets.join(", ")}
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="caption-5 font-mono text-[#F4EFEA]/55">
                      ACTIVE GOALS
                    </div>
                    <div className="caption-1 font-mono text-white mt-1">
                      {goals.length} plans
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="caption-5 font-mono text-[#F4EFEA]/55">
                      VAULT SNAPSHOT
                    </div>
                    <div className="caption-1 font-mono text-white mt-1">
                      {practiceTotalUsd > 0
                        ? formatFiat(practiceTotalUsd, currency, fxRate)
                        : "Solana Ready"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="caption-5 font-mono text-[#F4EFEA]/55">
                      FAIR PRICE DATA
                    </div>
                    <div className="caption-1 font-mono text-emerald-400 mt-1">
                      CoinGecko Live
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between caption-4 font-mono">
                  <span className="text-[#FF6B4A]">
                    pocketvault-sol.pages.dev
                  </span>
                  <span className="text-[#F4EFEA]/50">
                    Verified Solana RWAs
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="pv-transition redshift-cta flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 button-sm"
              >
                <DownloadSimple size={17} weight="bold" />
                {downloaded ? "Downloaded PNG!" : "Download 1200×630 PNG"}
              </button>
              <a
                href={`https://x.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="pv-transition inline-flex items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/6 px-5 py-3 button-sm text-white hover:bg-white/12"
              >
                <ShareNetwork size={16} weight="bold" />
                Post on X
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
