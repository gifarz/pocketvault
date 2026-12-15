"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowSquareOut,
  Check,
  CheckCircle,
  Copy,
  MagnifyingGlass,
  ShieldCheck,
  ShieldWarning,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  checkViaDexScreenerFallback,
  type TokenCheckPayload,
} from "@/lib/token-checker";
import { formatCompactUsd, formatFiat } from "@/lib/rwa-catalog";
import { useAppState } from "@/lib/app-state-context";

const EASE = [0.22, 1, 0.36, 1] as const;

const QUICK_TOKENS = [
  { label: "JUP", query: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" },
  { label: "BONK", query: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
  { label: "WIF", query: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm" },
  { label: "PAXG (Gold)", query: "5GgRAEmv8ZxF2PR5hY72Qs5x1bnQ6UK2RbTPoqJ3wSwW" },
  { label: "SPYx (S&P 500)", query: "XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W" },
];

export function TokenCheckerClient() {
  const { currency, fxRate, data, setActiveAsset } = useAppState();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<TokenCheckPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const runCheck = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/check?q=${encodeURIComponent(trimmed)}`);
      if (res.ok) {
        const body = (await res.json()) as TokenCheckPayload;
        setResult(body);
        if (typeof window !== "undefined") {
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set("q", trimmed);
          window.history.replaceState({}, "", nextUrl.toString());
        }
      } else {
        // Fallback to direct browser Solana DEX query if edge worker is rate-limited
        const fallbackResult = await checkViaDexScreenerFallback(trimmed);
        if (fallbackResult) {
          setResult(fallbackResult);
          if (typeof window !== "undefined") {
            const nextUrl = new URL(window.location.href);
            nextUrl.searchParams.set("q", trimmed);
            window.history.replaceState({}, "", nextUrl.toString());
          }
        } else {
          const body = await res.json().catch(() => ({}));
          setResult(null);
          setError(
            body.error ||
              "No active Solana pools found for that token. Try a mint address or popular symbol like JUP, BONK, WIF, or PAXG."
          );
        }
      }
    } catch {
      const fallbackResult = await checkViaDexScreenerFallback(trimmed);
      if (fallbackResult) {
        setResult(fallbackResult);
      } else {
        setError("Network error while checking Solana token.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-load ?q=... from URL or default to JUP on initial visit
  useEffect(() => {
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const initial = params?.get("q")?.trim() || QUICK_TOKENS[0].query;
    setQuery(params?.get("q")?.trim() || "JUP");
    void runCheck(initial);
  }, [runCheck]);

  async function handleCopyShareLink() {
    if (!result || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/check?q=${encodeURIComponent(
      result.token.address
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  const verdictStyle =
    result?.scorecard.verdict === "safe"
      ? {
          ring: "#34d399",
          badge: "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
        }
      : result?.scorecard.verdict === "caution"
        ? {
            ring: "#fbbf24",
            badge: "border-amber-500/30 bg-amber-500/12 text-amber-300",
          }
        : {
            ring: "#ff3b22",
            badge: "border-red-500/35 bg-red-500/12 text-red-300",
          };

  const goldAsset = data.assets.find((a) => a.id === "gold") ?? data.assets[0];

  return (
    <section
      aria-labelledby="check-heading"
      className="pt-28 pb-20 sm:pt-36 sm:pb-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <span className="glass-pill caption-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[#C88D5C]">
            <ShieldCheck size={14} weight="bold" />
            CoinGecko Long-Tail Onchain Scanner
          </span>
          <h1 id="check-heading" className="heading-2 mt-4 text-white">
            Check any Solana token before you buy
          </h1>
          <p className="body-6 mt-2 max-w-2xl text-[#F4EFEA]/65">
            Paste any Solana mint address or search any long-tail token.
            PocketVault scans live Solana DEX liquidity, pool age, buy/sell
            pressure, and CoinGecko Trust Score in plain English.
          </p>
        </motion.div>

        {/* Search Input + Quick Picks */}
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
          onSubmit={(e) => {
            e.preventDefault();
            void runCheck(query);
          }}
          className="mt-7 redshift-card rounded-2xl p-4 sm:p-5"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <MagnifyingGlass
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#F4EFEA]/45"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Paste Solana mint address or type JUP, BONK, WIF, PENGU..."
                aria-label="Solana token name or mint address"
                className="w-full rounded-xl border border-white/12 bg-[#0D0A09] py-3 pl-11 pr-4 body-5 text-white placeholder:text-[#F4EFEA]/38 focus:border-[#FF3B22]/75 focus:outline-none"
              />
            </div>
            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading || !query.trim()}
              className="pv-transition redshift-cta inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 button-sm disabled:opacity-50"
            >
              {loading ? "Scanning..." : "Run Safety Check"}
            </motion.button>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="caption-4 text-[#F4EFEA]/50">Try live:</span>
            {QUICK_TOKENS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setQuery(item.query);
                  void runCheck(item.query);
                }}
                className="pv-transition rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 caption-4 font-mono text-[#F4EFEA]/80 hover:border-[#FF3B22]/50 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </div>
        </motion.form>

        {/* Error State */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200 body-5"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Skeleton */}
        {loading && !result && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 h-72 rounded-2xl bg-[#16110F] animate-pulse border border-white/8" />
            <div className="lg:col-span-7 h-72 rounded-2xl bg-[#16110F] animate-pulse border border-white/8" />
          </div>
        )}

        {/* Scorecard Result */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={result.token.address}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="mt-7 space-y-6"
            >
              {/* Search Matches Bar (when user typed a symbol) */}
              {result.matches.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="caption-4 text-[#F4EFEA]/55">
                    Other Solana matches:
                  </span>
                  {result.matches.slice(0, 5).map((m) => (
                    <button
                      key={m.address}
                      type="button"
                      onClick={() => {
                        setQuery(m.address);
                        void runCheck(m.address);
                      }}
                      className={`pv-transition rounded-lg border px-2.5 py-1 caption-4 font-mono ${
                        m.address === result.token.address
                          ? "border-[#FF3B22]/60 bg-[#FF3B22]/15 text-white"
                          : "border-white/10 bg-[#16110F] text-[#F4EFEA]/70 hover:text-white"
                      }`}
                    >
                      {m.symbol} · {formatCompactUsd(m.liquidityUsd)}
                    </button>
                  ))}
                </div>
              )}

              {/* Top Grid: Verdict Gauge + Checklist */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Token Identity + Animated Score Ring */}
                <div className="lg:col-span-5 redshift-card rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {result.token.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={result.token.imageUrl}
                            alt={result.token.name}
                            width={44}
                            height={44}
                            className="h-11 w-11 rounded-full border border-white/15 bg-[#0D0A09] object-cover shrink-0"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0D0A09] font-mono text-sm font-semibold text-[#C88D5C]">
                            {result.token.symbol.slice(0, 3)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="title-1 truncate text-white">
                            {result.token.name}
                          </h2>
                          <p className="caption-4 font-mono text-[#F4EFEA]/55">
                            {result.token.symbol} ·{" "}
                            {result.token.address.slice(0, 6)}...
                            {result.token.address.slice(-4)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1 caption-4 font-semibold ${verdictStyle.badge}`}
                      >
                        {result.scorecard.verdictLabel}
                      </span>
                    </div>

                    {/* Score Ring + Live Price */}
                    <div className="mt-6 flex items-center gap-6">
                      <div className="relative h-28 w-28 shrink-0">
                        <svg
                          viewBox="0 0 100 100"
                          className="h-full w-full -rotate-90"
                        >
                          <circle
                            cx="50"
                            cy="50"
                            r="42"
                            stroke="rgba(255,255,255,0.08)"
                            strokeWidth="8"
                            fill="none"
                          />
                          <motion.circle
                            cx="50"
                            cy="50"
                            r="42"
                            stroke={verdictStyle.ring}
                            strokeWidth="8"
                            strokeLinecap="round"
                            fill="none"
                            initial={{ pathLength: 0 }}
                            animate={{
                              pathLength: result.scorecard.score / 100,
                            }}
                            transition={{ duration: 0.9, ease: EASE }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="heading-5 font-mono text-white tabular-nums">
                            {result.scorecard.score}
                          </span>
                          <span className="caption-5 text-[#F4EFEA]/50">
                            / 100
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="caption-4 text-[#F4EFEA]/55">
                          Live Solana price
                        </div>
                        <div className="heading-5 font-mono text-white tabular-nums mt-0.5">
                          {result.token.priceUsd >= 0.01
                            ? formatFiat(result.token.priceUsd, currency, fxRate)
                            : `$${result.token.priceUsd.toPrecision(4)}`}
                        </div>
                        <div
                          className={`caption-3 font-mono mt-1 ${
                            result.token.change24hPct >= 0
                              ? "text-emerald-400"
                              : "text-[#FF6B4A]"
                          }`}
                        >
                          {result.token.change24hPct >= 0 ? "+" : ""}
                          {result.token.change24hPct.toFixed(2)}% (24h)
                        </div>
                      </div>
                    </div>

                    <p className="body-6 mt-5 text-[#F4EFEA]/75">
                      {result.scorecard.summary}
                    </p>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-6 flex flex-wrap gap-2.5 pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="pv-transition inline-flex items-center gap-1.5 rounded-xl border border-white/14 bg-white/6 px-3.5 py-2 caption-3 text-white hover:bg-white/12"
                    >
                      {copiedLink ? (
                        <>
                          <Check size={14} className="text-emerald-400" />
                          Copied check link
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          Share scorecard
                        </>
                      )}
                    </button>

                    <a
                      href={`https://solscan.io/token/${result.token.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pv-transition inline-flex items-center gap-1.5 rounded-xl border border-white/14 bg-white/6 px-3.5 py-2 caption-3 text-[#F4EFEA]/85 hover:bg-white/12 hover:text-white"
                    >
                      Solscan
                      <ArrowSquareOut size={14} />
                    </a>
                  </div>
                </div>

                {/* Right: Plain-English Checklist + Buy/Sell Pressure */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Key Telemetry Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="redshift-card rounded-2xl p-4">
                      <div className="caption-5 text-[#F4EFEA]/55">
                        Pool liquidity
                      </div>
                      <div className="title-2 font-mono text-white mt-1 tabular-nums">
                        {formatCompactUsd(result.token.totalLiquidityUsd)}
                      </div>
                    </div>
                    <div className="redshift-card rounded-2xl p-4">
                      <div className="caption-5 text-[#F4EFEA]/55">
                        24h volume
                      </div>
                      <div className="title-2 font-mono text-white mt-1 tabular-nums">
                        {formatCompactUsd(result.token.volume24hUsd)}
                      </div>
                    </div>
                    <div className="redshift-card rounded-2xl p-4">
                      <div className="caption-5 text-[#F4EFEA]/55">
                        Oldest pool
                      </div>
                      <div className="title-2 font-mono text-white mt-1 tabular-nums">
                        {result.scorecard.oldestPoolAgeDays !== null
                          ? `${result.scorecard.oldestPoolAgeDays}d`
                          : "—"}
                      </div>
                    </div>
                    <div className="redshift-card rounded-2xl p-4">
                      <div className="caption-5 text-[#F4EFEA]/55">
                        GT Trust Score
                      </div>
                      <div className="title-2 font-mono text-white mt-1 tabular-nums">
                        {result.token.gtScore !== null
                          ? `${result.token.gtScore}/100`
                          : "Unrated"}
                      </div>
                    </div>
                  </div>

                  {/* Animated 24h Buy vs Sell Pressure Bar */}
                  <div className="redshift-card rounded-2xl p-5">
                    <div className="flex items-center justify-between caption-3">
                      <span className="text-emerald-400 font-mono">
                        Buys {result.scorecard.buyPressurePct}% (
                        {result.scorecard.buys24h.toLocaleString()})
                      </span>
                      <span className="text-[#F4EFEA]/50 caption-4">
                        24h onchain flow
                      </span>
                      <span className="text-[#FF6B4A] font-mono">
                        Sells {100 - result.scorecard.buyPressurePct}% (
                        {result.scorecard.sells24h.toLocaleString()})
                      </span>
                    </div>
                    <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#FF3B22]/45">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${result.scorecard.buyPressurePct}%`,
                        }}
                        transition={{ duration: 0.8, ease: EASE }}
                        className="h-full rounded-full bg-emerald-400"
                      />
                    </div>
                  </div>

                  {/* Plain-English Safety Checks */}
                  <div className="redshift-card rounded-2xl p-5 space-y-3">
                    <h3 className="title-3 text-white">
                      Plain-English safety breakdown
                    </h3>
                    {result.scorecard.checks.map((item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: idx * 0.06,
                          ease: EASE,
                        }}
                        className="flex items-start gap-3 rounded-xl border border-white/8 bg-[#0D0A09]/70 p-3.5"
                      >
                        {item.status === "pass" ? (
                          <CheckCircle
                            size={18}
                            weight="fill"
                            className="shrink-0 mt-0.5 text-emerald-400"
                          />
                        ) : item.status === "warn" ? (
                          <WarningCircle
                            size={18}
                            weight="fill"
                            className="shrink-0 mt-0.5 text-amber-400"
                          />
                        ) : (
                          <ShieldWarning
                            size={18}
                            weight="fill"
                            className="shrink-0 mt-0.5 text-[#FF3B22]"
                          />
                        )}
                        <div>
                          <div className="title-4 text-white">{item.label}</div>
                          <p className="caption-2 text-[#F4EFEA]/65 mt-0.5">
                            {item.detail}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Solana DEX Pools Table */}
              {result.pools.length > 0 && (
                <div className="redshift-card rounded-2xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="title-2 text-white">
                      Top Solana DEX pools ({result.pools.length})
                    </h3>
                    <span className="caption-4 font-mono text-[#F4EFEA]/45 inline-flex items-center gap-1.5">
                      <Sparkle size={12} weight="fill" className="text-[#C88D5C]" />
                      Source: CoinGecko Onchain API
                    </span>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 caption-4 text-[#F4EFEA]/50">
                          <th className="py-2.5 pr-4 font-medium">Pool</th>
                          <th className="py-2.5 pr-4 font-medium">DEX</th>
                          <th className="py-2.5 pr-4 font-medium">Liquidity</th>
                          <th className="py-2.5 pr-4 font-medium">24h Volume</th>
                          <th className="py-2.5 pr-4 font-medium">24h Trades</th>
                          <th className="py-2.5 font-medium">Age</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8 caption-2">
                        {result.pools.map((pool) => (
                          <tr
                            key={pool.address || pool.name}
                            className="hover:bg-white/4"
                          >
                            <td className="py-3 pr-4 font-medium text-white">
                              {pool.name}
                            </td>
                            <td className="py-3 pr-4 text-[#C88D5C]">
                              {pool.dex}
                            </td>
                            <td className="py-3 pr-4 font-mono text-white tabular-nums">
                              {formatCompactUsd(pool.liquidityUsd)}
                            </td>
                            <td className="py-3 pr-4 font-mono text-[#F4EFEA]/80 tabular-nums">
                              {formatCompactUsd(pool.volume24hUsd)}
                            </td>
                            <td className="py-3 pr-4 font-mono text-[#F4EFEA]/70 tabular-nums">
                              <span className="text-emerald-400">
                                {pool.buys24h}B
                              </span>{" "}
                              /{" "}
                              <span className="text-[#FF6B4A]">
                                {pool.sells24h}S
                              </span>
                            </td>
                            <td className="py-3 font-mono text-[#F4EFEA]/65 tabular-nums">
                              {pool.ageDays !== null ? `${pool.ageDays}d` : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Consumer Bridge CTA: Prefer Safer Real-World Assets? */}
              {goldAsset && (
                <div className="redshift-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#C88D5C]/25">
                  <div>
                    <div className="title-3 text-white">
                      Want to rotate volatile tokens into Gold or S&P 500?
                    </div>
                    <p className="caption-2 text-[#F4EFEA]/65 mt-0.5">
                      Use PocketVault&apos;s wallet-token converter to turn idle
                      Solana tokens into verified real world assets in one tap.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveAsset(goldAsset)}
                      className="pv-transition redshift-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 button-sm"
                    >
                      Convert to Gold
                      <ArrowRight size={15} weight="bold" />
                    </button>
                    <Link
                      href="/explore"
                      className="pv-transition rounded-xl border border-white/14 bg-white/6 px-4 py-2 button-sm text-[#F4EFEA] hover:bg-white/12"
                    >
                      Browse RWAs
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
