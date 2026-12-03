"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { PiggyBank, Plus, Trash, Wallet } from "@phosphor-icons/react";
import type { LiveRwaAsset } from "@/lib/coingecko";
import { formatFiat, type CurrencyConfig } from "@/lib/rwa-catalog";
import type { SavingsGoal, SimulatedPosition } from "@/lib/vault-storage";

interface MyVaultSectionProps {
  assets: LiveRwaAsset[];
  currency: CurrencyConfig;
  fxRate: number;
  goals: SavingsGoal[];
  practicePositions: SimulatedPosition[];
  onRemoveGoal: (goalId: string) => void;
  onQuickSaveAsset: (asset: LiveRwaAsset) => void;
  onClearPractice: () => void;
}

const TOKEN_PROGRAM_ID = new PublicKey(
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
);
const TOKEN_2022_PROGRAM_ID = new PublicKey(
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
);

export function MyVaultSection({
  assets,
  currency,
  fxRate,
  goals,
  practicePositions,
  onRemoveGoal,
  onQuickSaveAsset,
  onClearPractice,
}: MyVaultSectionProps) {
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();

  const [onchainBalances, setOnchainBalances] = useState<Record<string, number>>(
    {}
  );
  const [loadingWallet, setLoadingWallet] = useState(false);

  useEffect(() => {
    if (!connected || !publicKey) {
      setOnchainBalances({});
      return;
    }

    let cancelled = false;
    setLoadingWallet(true);

    const mintToAssetId = new Map(assets.map((a) => [a.solanaMint, a.id]));

    Promise.allSettled([
      connection.getParsedTokenAccountsByOwner(publicKey, {
        programId: TOKEN_PROGRAM_ID,
      }),
      connection.getParsedTokenAccountsByOwner(publicKey, {
        programId: TOKEN_2022_PROGRAM_ID,
      }),
    ])
      .then((results) => {
        if (cancelled) return;
        const balances: Record<string, number> = {};
        for (const res of results) {
          if (res.status !== "fulfilled") continue;
          for (const acct of res.value.value) {
            const info = acct.account.data.parsed?.info;
            const mint: string | undefined = info?.mint;
            const uiAmount: number = info?.tokenAmount?.uiAmount ?? 0;
            if (mint && uiAmount > 0) {
              const assetId = mintToAssetId.get(mint);
              if (assetId) {
                balances[assetId] = (balances[assetId] ?? 0) + uiAmount;
              }
            }
          }
        }
        setOnchainBalances(balances);
      })
      .finally(() => {
        if (!cancelled) setLoadingWallet(false);
      });

    return () => {
      cancelled = true;
    };
  }, [connected, publicKey, connection, assets]);

  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const onchainTotalUsd = Object.entries(onchainBalances).reduce(
    (sum, [assetId, qty]) => {
      const asset = assetMap.get(assetId);
      return sum + (asset ? qty * asset.priceUsd : 0);
    },
    0
  );

  const practiceTotalUsd = practicePositions.reduce((sum, pos) => {
    const asset = assetMap.get(pos.assetId);
    return sum + (asset ? pos.tokens * asset.priceUsd : pos.totalDepositedUsd);
  }, 0);

  const combinedTotalUsd = onchainTotalUsd + practiceTotalUsd;

  return (
    <section id="vault" aria-labelledby="vault-heading" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="glass-pill caption-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[#C88D5C]">
              <PiggyBank size={14} weight="bold" />
              Live Solana Balances and Savings Goals
            </span>
            <h2 id="vault-heading" className="heading-2 mt-4 text-white">
              My Vault
            </h2>
          </div>

          <div className="redshift-card rounded-2xl px-5 py-3.5">
            <div className="caption-4 text-[#F4EFEA]/55">
              Total tracked savings
            </div>
            <div className="heading-5 font-mono text-white tabular-nums mt-0.5">
              {formatFiat(combinedTotalUsd, currency, fxRate)}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Holdings */}
          <div className="lg:col-span-6 redshift-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="title-1 text-white">Real world holdings</h3>
              {practicePositions.length > 0 && (
                <button
                  type="button"
                  onClick={onClearPractice}
                  className="caption-4 text-[#F4EFEA]/60 underline hover:text-white"
                >
                  Clear practice
                </button>
              )}
            </div>

            {loadingWallet ? (
              <div className="mt-4 space-y-3 animate-pulse">
                <div className="h-14 rounded-xl bg-white/5" />
                <div className="h-14 rounded-xl bg-white/5" />
              </div>
            ) : combinedTotalUsd <= 0 ? (
              <div className="mt-4 rounded-xl border border-white/8 bg-[#0D0A09] p-5">
                <div className="flex items-center gap-2 title-3 text-white">
                  <Wallet size={18} weight="bold" className="text-[#C88D5C]" />
                  {connected
                    ? "No tokenized stocks or gold in this wallet yet"
                    : "Your vault is ready for your first deposit"}
                </div>
                <p className="body-6 mt-2 text-[#F4EFEA]/65">
                  Select any asset above to save on Solana or try a Practice
                  Vault deposit with zero risk.
                </p>
                {assets[0] && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onQuickSaveAsset(assets[0])}
                    className="pv-transition redshift-cta mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 button-sm"
                  >
                    <Plus size={16} weight="bold" />
                    Save in {assets[0].shortName}
                  </motion.button>
                )}
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {Object.entries(onchainBalances).map(([assetId, qty]) => {
                  const asset = assetMap.get(assetId);
                  if (!asset) return null;
                  const valUsd = qty * asset.priceUsd;
                  return (
                    <li
                      key={`onchain-${assetId}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0A09] p-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="title-3 text-white">
                            {asset.shortName}
                          </span>
                          <span className="caption-5 rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                            Onchain Solana
                          </span>
                        </div>
                        <div className="caption-4 font-mono text-[#F4EFEA]/55 mt-0.5">
                          {qty.toFixed(4)} {asset.tokenSymbol}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="body-1 font-mono text-white tabular-nums">
                          {formatFiat(valUsd, currency, fxRate)}
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickSaveAsset(asset)}
                          className="caption-3 text-[#C88D5C] underline hover:text-white"
                        >
                          Add more
                        </button>
                      </div>
                    </li>
                  );
                })}

                {practicePositions.map((pos) => {
                  const asset = assetMap.get(pos.assetId);
                  if (!asset) return null;
                  const valUsd = pos.tokens * asset.priceUsd;
                  return (
                    <li
                      key={`practice-${pos.assetId}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0A09] p-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="title-3 text-white">
                            {asset.shortName}
                          </span>
                          <span className="caption-5 rounded-md border border-white/12 bg-white/8 px-2 py-0.5 text-[#F4EFEA]/70">
                            Practice
                          </span>
                        </div>
                        <div className="caption-4 font-mono text-[#F4EFEA]/55 mt-0.5">
                          {pos.tokens.toFixed(4)} {asset.tokenSymbol}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="body-1 font-mono text-white tabular-nums">
                          {formatFiat(valUsd, currency, fxRate)}
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickSaveAsset(asset)}
                          className="caption-3 text-[#C88D5C] underline hover:text-white"
                        >
                          Add more
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Savings Goals */}
          <div className="lg:col-span-6 redshift-card rounded-2xl p-6">
            <h3 className="title-1 text-white">Active savings goals</h3>
            {goals.length === 0 ? (
              <p className="body-6 mt-4 text-[#F4EFEA]/65">
                Use the weekly Goal Simulator above to create your first savings
                target.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {goals.map((goal) => {
                  const asset = assetMap.get(goal.assetId);
                  if (!asset) return null;
                  const heldOnchain =
                    (onchainBalances[goal.assetId] ?? 0) * asset.priceUsd;
                  const heldPractice =
                    (practicePositions.find((p) => p.assetId === goal.assetId)
                      ?.tokens ?? 0) * asset.priceUsd;
                  const currentUsd = heldOnchain + heldPractice;
                  const pct = Math.min(
                    100,
                    Math.round((currentUsd / Math.max(1, goal.targetUsd)) * 100)
                  );

                  return (
                    <li
                      key={goal.id}
                      className="rounded-xl border border-white/8 bg-[#0D0A09] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="title-3 text-white">{goal.title}</div>
                          <div className="caption-4 text-[#F4EFEA]/60 mt-0.5">
                            {formatFiat(goal.weeklyUsd, currency, fxRate)} / week
                            in {asset.shortName} ({asset.tokenSymbol})
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveGoal(goal.id)}
                          aria-label={`Remove ${goal.title}`}
                          className="rounded-lg p-1.5 text-[#F4EFEA]/50 hover:bg-white/10 hover:text-white"
                        >
                          <Trash size={16} />
                        </button>
                      </div>

                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(pct, 4)}%` }}
                          transition={{
                            duration: 0.7,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full rounded-full bg-gradient-to-r from-[#FF3B22] to-[#C88D5C]"
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between caption-4 font-mono text-[#F4EFEA]/60">
                        <span>
                          {formatFiat(currentUsd, currency, fxRate)} of{" "}
                          {formatFiat(goal.targetUsd, currency, fxRate)} ({pct}%)
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuickSaveAsset(asset)}
                          className="font-sans caption-3 text-[#F4EFEA] underline hover:text-[#FF6B4A]"
                        >
                          Deposit now
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
