"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  VersionedTransaction,
} from "@solana/web3.js";
import {
  ArrowSquareOut,
  CheckCircle,
  Drop,
  ShieldCheck,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import type { LiveRwaAsset } from "@/lib/coingecko";
import {
  formatCompactUsd,
  formatFiat,
  type CurrencyConfig,
} from "@/lib/rwa-catalog";
import { useSolanaNetwork } from "@/lib/network-context";
import { AssetIcon } from "./AssetIcon";

const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);
const TOKEN_PROGRAM_ID = new PublicKey(
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
);

interface WalletSplToken {
  mint: string;
  uiAmount: number;
  decimals: number;
  symbol: string;
  priceUsd: number;
  valueUsd: number;
}

interface QuotePayload {
  mode: "live-jupiter" | "coingecko-estimate";
  payToken: string;
  amountUsd: number;
  inputAmountDisplay: number;
  estimatedOutputTokens: number;
  priceImpactPct: number;
  routeSummary: string;
  rawQuoteResponse: unknown | null;
}

interface SaveAssetModalProps {
  asset: LiveRwaAsset | null;
  currency: CurrencyConfig;
  fxRate: number;
  onClose: () => void;
  onPracticeDeposit: (assetId: string, amountUsd: number, tokens: number) => void;
}

const PRESET_USD = [10, 25, 50, 100];

export function SaveAssetModal({
  asset,
  currency,
  fxRate,
  onClose,
  onPracticeDeposit,
}: SaveAssetModalProps) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { isDevnet, solscanClusterQuery } = useSolanaNetwork();

  const [payToken, setPayToken] = useState<"USDC" | "SOL" | "CUSTOM">("USDC");
  const [amountUsdInput, setAmountUsdInput] = useState("25");
  const [walletTokens, setWalletTokens] = useState<WalletSplToken[]>([]);
  const [loadingTokens, setLoadingTokens] = useState(false);
  const [selectedWalletMint, setSelectedWalletMint] = useState<string>("");
  const [dustPercent, setDustPercent] = useState<number>(100);
  const [quote, setQuote] = useState<QuotePayload | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [airdropping, setAirdropping] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [txSignature, setTxSignature] = useState<string | null>(null);

  const selectedCustomToken =
    walletTokens.find((t) => t.mint === selectedWalletMint) ??
    walletTokens[0] ??
    null;

  const customAmountUi = selectedCustomToken
    ? (selectedCustomToken.uiAmount * dustPercent) / 100
    : 0;
  const customValueUsd = selectedCustomToken
    ? (selectedCustomToken.valueUsd * dustPercent) / 100
    : 0;

  const amountUsd =
    payToken === "CUSTOM" ? Math.max(0, customValueUsd) : Number(amountUsdInput);
  const isValidAmount =
    payToken === "CUSTOM"
      ? Boolean(selectedCustomToken && customAmountUi > 0)
      : Number.isFinite(amountUsd) && amountUsd >= 1 && amountUsd <= 100_000;

  useEffect(() => {
    if (!asset) return;
    queueMicrotask(() => {
      setStatusMessage(null);
      setErrorMessage(null);
      setTxSignature(null);
      if (isDevnet) setPayToken("SOL");
    });
  }, [asset, isDevnet]);

  // Scan connected wallet SPL tokens for Dust-to-RWA conversion
  useEffect(() => {
    if (!asset || isDevnet || !connected || !publicKey || payToken !== "CUSTOM") {
      return;
    }

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setLoadingTokens(true);
    });

    connection
      .getParsedTokenAccountsByOwner(publicKey, {
        programId: TOKEN_PROGRAM_ID,
      })
      .then(async (res) => {
        if (cancelled) return;
        const raw: Array<{ mint: string; uiAmount: number; decimals: number }> =
          [];
        for (const acct of res.value) {
          const info = acct.account.data.parsed?.info;
          const mint: string | undefined = info?.mint;
          const uiAmount: number = info?.tokenAmount?.uiAmount ?? 0;
          const decimals: number = info?.tokenAmount?.decimals ?? 6;
          if (mint && uiAmount > 0 && mint !== asset.solanaMint) {
            raw.push({ mint, uiAmount, decimals });
          }
        }
        if (raw.length === 0) {
          setWalletTokens([]);
          setSelectedWalletMint("");
          return;
        }

        const priceRes = await fetch(
          `/api/token-prices?mints=${encodeURIComponent(
            raw.map((r) => r.mint).join(",")
          )}`
        );
        const priceJson = priceRes.ok ? await priceRes.json() : { prices: {} };
        const priceMap: Record<
          string,
          { priceUsd: number; symbol?: string; name?: string }
        > = priceJson.prices ?? {};

        const enriched: WalletSplToken[] = raw
          .map((item) => {
            const p = priceMap[item.mint];
            const priceUsd = p?.priceUsd ?? 0;
            return {
              mint: item.mint,
              uiAmount: item.uiAmount,
              decimals: item.decimals,
              symbol:
                p?.symbol ||
                `${item.mint.slice(0, 4)}...${item.mint.slice(-3)}`,
              priceUsd,
              valueUsd: item.uiAmount * priceUsd,
            };
          })
          .sort((a, b) => b.valueUsd - a.valueUsd);

        if (!cancelled) {
          setWalletTokens(enriched);
          setSelectedWalletMint((prev) =>
            enriched.some((t) => t.mint === prev)
              ? prev
              : (enriched[0]?.mint ?? "")
          );
        }
      })
      .catch(() => {
        if (!cancelled) setWalletTokens([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingTokens(false);
      });

    return () => {
      cancelled = true;
    };
  }, [asset, isDevnet, connected, publicKey, payToken, connection]);

  useEffect(() => {
    if (!asset || !isValidAmount) {
      queueMicrotask(() => setQuote(null));
      return;
    }

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setQuoteLoading(true);
        setErrorMessage(null);
      }
    });

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          assetId: asset.id,
          payToken,
          amountUsd: String(Math.max(1, Number(amountUsd.toFixed(2)))),
        });
        if (payToken === "CUSTOM" && selectedCustomToken) {
          params.set("inputMint", selectedCustomToken.mint);
          params.set("inputDecimals", String(selectedCustomToken.decimals));
          params.set("inputAmountUi", String(customAmountUi));
          params.set("inputSymbol", selectedCustomToken.symbol);
        }

        const res = await fetch(`/api/jupiter/quote?${params.toString()}`);
        const data = await res.json();
        if (!cancelled) {
          if (res.ok) {
            setQuote(data as QuotePayload);
          } else {
            setErrorMessage(data.error || "Unable to fetch quote right now.");
          }
        }
      } catch {
        if (!cancelled) {
          setErrorMessage("Network error while fetching swap quote.");
        }
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    asset,
    payToken,
    amountUsd,
    isValidAmount,
    selectedCustomToken,
    customAmountUi,
  ]);

  async function handleDevnetAirdrop() {
    if (!connected || !publicKey) {
      setErrorMessage("Connect your Solana wallet first to receive Devnet SOL.");
      return;
    }
    setAirdropping(true);
    setErrorMessage(null);
    setStatusMessage("Requesting 1 free Devnet SOL...");
    try {
      const sig = await connection.requestAirdrop(publicKey, LAMPORTS_PER_SOL);
      await connection.confirmTransaction(sig, "confirmed");
      setStatusMessage("Received 1 Devnet SOL. You can sign a deposit now.");
    } catch {
      setStatusMessage(null);
      setErrorMessage(
        "Devnet faucet is temporarily rate limited. Grab free test SOL at faucet.solana.com."
      );
    } finally {
      setAirdropping(false);
    }
  }

  async function handleOnchainSave() {
    if (!asset || !connected || !publicKey) {
      setErrorMessage(
        "Connect your Solana wallet first to complete an onchain deposit."
      );
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    // Devnet path: Real onchain Solana Devnet transaction with Memo receipt
    if (isDevnet) {
      try {
        const estimatedTokens =
          quote?.estimatedOutputTokens ??
          Number((amountUsd / asset.fairPrice.onchainPriceUsd).toFixed(6));

        setStatusMessage("Preparing your Solana Devnet deposit transaction...");
        const { blockhash } = await connection.getLatestBlockhash("confirmed");
        const tx = new Transaction({
          feePayer: publicKey,
          recentBlockhash: blockhash,
        });

        // Self-transfer of 0.001 SOL as a verifiable onchain receipt + Memo with CoinGecko Fair Price data
        tx.add(
          SystemProgram.transfer({
            fromPubkey: publicKey,
            toPubkey: publicKey,
            lamports: Math.round(0.001 * LAMPORTS_PER_SOL),
          })
        );

        const memoText = `PocketVault Devnet Deposit | $${amountUsd} -> ${estimatedTokens.toFixed(
          4
        )} ${asset.tokenSymbol} @ $${asset.priceUsd} (${asset.fairPrice.label} via CoinGecko)`;

        tx.add(
          new TransactionInstruction({
            keys: [{ pubkey: publicKey, isSigner: true, isWritable: false }],
            programId: MEMO_PROGRAM_ID,
            data: Buffer.from(memoText, "utf-8"),
          })
        );

        setStatusMessage("Approve the Devnet deposit in your Solana wallet.");
        const sig = await sendTransaction(tx, connection);
        setTxSignature(sig);
        onPracticeDeposit(asset.id, amountUsd, estimatedTokens);
        setStatusMessage(
          `Confirmed on Solana Devnet: recorded ${estimatedTokens.toFixed(4)} ${asset.tokenSymbol} in My Vault.`
        );
      } catch (err) {
        setStatusMessage(null);
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Devnet transaction was cancelled or failed."
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Mainnet path: Real Jupiter VersionedTransaction swap
    if (!quote?.rawQuoteResponse) {
      setSubmitting(false);
      setErrorMessage(
        "Live Jupiter route is temporarily unavailable. Switch to Devnet or try Practice Vault below."
      );
      return;
    }

    setStatusMessage("Preparing your Solana Mainnet swap...");
    try {
      const swapRes = await fetch("/api/jupiter/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteResponse: quote.rawQuoteResponse,
          userPublicKey: publicKey.toBase58(),
        }),
      });
      const swapData = await swapRes.json();
      if (!swapRes.ok || !swapData.swapTransaction) {
        throw new Error(swapData.error || "Failed to build swap transaction.");
      }

      const rawTx = Uint8Array.from(atob(swapData.swapTransaction), (c) =>
        c.charCodeAt(0)
      );
      const versionedTx = VersionedTransaction.deserialize(rawTx);

      setStatusMessage("Approve the deposit in your Solana wallet.");
      const sig = await sendTransaction(versionedTx, connection);
      setTxSignature(sig);
      setStatusMessage(
        `Deposit submitted for ${quote.estimatedOutputTokens.toFixed(4)} ${asset.tokenSymbol}.`
      );
    } catch (err) {
      setStatusMessage(null);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Transaction was cancelled or failed. Your funds did not move."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handlePracticeSave() {
    if (!asset || !isValidAmount) return;
    const tokens =
      quote?.estimatedOutputTokens ??
      Number((amountUsd / asset.fairPrice.onchainPriceUsd).toFixed(6));
    onPracticeDeposit(asset.id, amountUsd, tokens);
    setStatusMessage(
      `Saved ${formatFiat(amountUsd, currency, fxRate)} (${tokens.toFixed(4)} ${asset.tokenSymbol}) to your Practice Vault.`
    );
  }

  return (
    <AnimatePresence>
      {asset && (
        <motion.div
          key="save-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-modal-title"
        >
          <motion.div
            key="save-modal-sheet"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-white/12 bg-[#16110F] p-6 max-h-[92vh] overflow-y-auto shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <AssetIcon
                  src={asset.imageUrl}
                  fallbackSrc={asset.fallbackImageUrl}
                  alt={asset.name}
                  size={44}
                />
                <div>
                  <h2 id="save-modal-title" className="heading-4 text-white">
                    Save in {asset.shortName}
                  </h2>
                  <p className="caption-4 text-[#F4EFEA]/60">
                    {asset.tokenSymbol} · Issued by {asset.issuer}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close save drawer"
                className="pv-transition rounded-xl border border-white/10 bg-white/5 p-2 text-[#F4EFEA]/70 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B22]"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {isDevnet && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C88D5C]/35 bg-[#C88D5C]/12 px-3.5 py-2.5">
                <span className="caption-3 text-[#F4EFEA]">
                  Solana Devnet active · Free onchain test receipts
                </span>
                <button
                  type="button"
                  disabled={airdropping || !connected}
                  onClick={handleDevnetAirdrop}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F4EFEA] px-2.5 py-1 button-xsm text-[#120D0B] hover:bg-white disabled:opacity-45"
                >
                  <Drop size={13} weight="fill" />
                  {airdropping ? "Requesting..." : "Get 1 Devnet SOL"}
                </button>
              </div>
            )}

            <p className="body-6 mt-3 text-[#F4EFEA]/70">
              {asset.plainEnglishSummary}
            </p>

            {/* Fair Price Check Panel */}
            <div
              className={`mt-4 rounded-xl border p-4 ${
                asset.fairPrice.status === "fair"
                  ? "bg-emerald-500/10 text-emerald-200 border-emerald-500/25"
                  : asset.fairPrice.status === "caution"
                    ? "bg-amber-500/10 text-amber-200 border-amber-500/25"
                    : "bg-red-500/10 text-red-200 border-red-500/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {asset.fairPrice.status === "fair" ? (
                    <ShieldCheck size={18} weight="fill" />
                  ) : (
                    <WarningCircle size={18} weight="fill" />
                  )}
                  <span className="body-4">
                    Fair Price Check: {asset.fairPrice.label}
                  </span>
                </div>
                <span className="caption-3 font-mono">
                  {asset.fairPrice.spreadPct >= 0 ? "+" : ""}
                  {asset.fairPrice.spreadPct.toFixed(2)}%
                </span>
              </div>
              <p className="caption-2 mt-1 opacity-85">
                {asset.fairPrice.explanation}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-white/8 bg-[#0D0A09]/70 p-3 text-white">
                <div>
                  <div className="caption-5 text-[#F4EFEA]/55">Market ref</div>
                  <div className="caption-3 font-mono mt-0.5">
                    {formatFiat(asset.fairPrice.referencePriceUsd, currency, fxRate)}
                  </div>
                </div>
                <div>
                  <div className="caption-5 text-[#F4EFEA]/55">Solana pool</div>
                  <div className="caption-3 font-mono mt-0.5">
                    {formatFiat(asset.fairPrice.onchainPriceUsd, currency, fxRate)}
                  </div>
                </div>
                <div>
                  <div className="caption-5 text-[#F4EFEA]/55">Pool depth</div>
                  <div className="caption-3 font-mono mt-0.5">
                    {formatCompactUsd(asset.fairPrice.liquidityUsd)}
                  </div>
                </div>
              </div>
            </div>

            {/* Amount Input / Dust-to-RWA Converter */}
            <div className="mt-4 rounded-xl border border-white/10 bg-[#0D0A09] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="deposit-usd-input"
                  className="title-4 text-[#F4EFEA]"
                >
                  {payToken === "CUSTOM"
                    ? "Convert wallet token"
                    : "Deposit amount (USD value)"}
                </label>
                {!isDevnet && (
                  <div className="inline-flex rounded-lg border border-white/10 bg-[#16110F] p-1">
                    {(
                      [
                        { id: "USDC", label: "USDC" },
                        { id: "SOL", label: "SOL" },
                        { id: "CUSTOM", label: "Wallet Token" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPayToken(tab.id)}
                        className={`pv-transition rounded-md px-2.5 py-1 button-xsm transition-colors duration-300 ${
                          payToken === tab.id
                            ? "bg-[#F4EFEA] text-[#120D0B]"
                            : "text-[#F4EFEA]/60 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {payToken === "CUSTOM" ? (
                <div className="mt-3 space-y-3">
                  {!connected ? (
                    <p className="caption-2 rounded-xl border border-white/10 bg-[#16110F] p-3 text-[#F4EFEA]/70">
                      Connect your Solana Mainnet wallet to scan idle SPL tokens
                      or airdrops and convert them directly into{" "}
                      {asset.shortName} via Jupiter.
                    </p>
                  ) : loadingTokens ? (
                    <div className="h-11 rounded-xl bg-white/8 animate-pulse" />
                  ) : walletTokens.length === 0 ? (
                    <p className="caption-2 rounded-xl border border-white/10 bg-[#16110F] p-3 text-[#F4EFEA]/70">
                      No convertible SPL tokens found in this wallet. Switch to
                      USDC or SOL above, or try Practice Vault below.
                    </p>
                  ) : (
                    <>
                      <select
                        value={selectedCustomToken?.mint ?? ""}
                        onChange={(e) => setSelectedWalletMint(e.target.value)}
                        aria-label="Select wallet token to convert"
                        className="w-full rounded-xl border border-white/12 bg-[#16110F] px-3 py-2.5 body-5 text-white focus:border-[#FF3B22]/70 focus:outline-none"
                      >
                        {walletTokens.map((t) => (
                          <option
                            key={t.mint}
                            value={t.mint}
                            className="bg-[#16110F]"
                          >
                            {t.symbol} · {t.uiAmount.toFixed(4)}{" "}
                            {t.valueUsd > 0
                              ? `(~${formatFiat(t.valueUsd, currency, fxRate)})`
                              : ""}
                          </option>
                        ))}
                      </select>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="caption-4 text-[#F4EFEA]/60">
                          Convert portion:
                        </span>
                        <div className="flex gap-1.5">
                          {[25, 50, 75, 100].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => setDustPercent(pct)}
                              className={`pv-transition rounded-lg border px-2.5 py-1 button-xsm font-mono ${
                                dustPercent === pct
                                  ? "border-[#F4EFEA] bg-[#F4EFEA] text-[#120D0B]"
                                  : "border-white/10 bg-[#16110F] text-[#F4EFEA]/80 hover:text-white"
                              }`}
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="title-2 font-mono text-[#F4EFEA]/50">
                      $
                    </span>
                    <input
                      id="deposit-usd-input"
                      type="number"
                      min="1"
                      max="100000"
                      step="1"
                      value={amountUsdInput}
                      onChange={(e) => setAmountUsdInput(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#16110F] px-3 py-2 font-mono title-2 text-white focus:border-[#FF3B22]/70 focus:outline-none"
                    />
                  </div>

                  {isValidAmount && currency.code !== "usd" && (
                    <p className="caption-4 mt-2 text-[#F4EFEA]/60 font-mono">
                      Approx. {formatFiat(amountUsd, currency, fxRate)} in{" "}
                      {currency.label}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {PRESET_USD.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmountUsdInput(String(preset))}
                        className={`pv-transition rounded-lg border px-3 py-1.5 button-xsm font-mono transition-colors duration-300 ${
                          amountUsd === preset
                            ? "border-[#F4EFEA] bg-[#F4EFEA] text-[#120D0B]"
                            : "border-white/10 bg-[#16110F] text-[#F4EFEA]/80 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        ${preset}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Live Quote Summary */}
            <div className="mt-4 rounded-xl border border-white/10 bg-[#1E1714]/60 p-4">
              {quoteLoading ? (
                <div
                  className="space-y-2 animate-pulse"
                  aria-label="Loading live quote"
                >
                  <div className="h-4 w-2/3 rounded bg-white/10" />
                  <div className="h-4 w-1/2 rounded bg-white/10" />
                </div>
              ) : quote ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="caption-2 text-[#F4EFEA]/60">
                      {isDevnet ? "Recorded allocation" : "You receive"}
                    </span>
                    <span className="body-4 font-mono text-white">
                      {quote.estimatedOutputTokens.toFixed(5)} {asset.tokenSymbol}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="caption-2 text-[#F4EFEA]/60">
                      {isDevnet ? "Devnet fee / receipt" : "You pay"}
                    </span>
                    <span className="caption-1 font-mono text-white">
                      {isDevnet
                        ? "0.001 Devnet SOL + Memo"
                        : `${quote.inputAmountDisplay} ${quote.payToken}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="caption-2 text-[#F4EFEA]/60">
                      Route and impact
                    </span>
                    <span className="caption-4 font-mono text-[#F4EFEA]/70">
                      {isDevnet
                        ? "Solana Devnet Memo Receipt"
                        : `${quote.routeSummary} · ${quote.priceImpactPct.toFixed(2)}%`}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="caption-2 text-[#F4EFEA]/60">
                  Enter a deposit amount of at least $1 to preview your Solana
                  quote.
                </p>
              )}
            </div>

            {/* Verified Contract Link */}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-white/8 bg-[#0D0A09] px-3 py-2">
              <span className="caption-4 text-[#F4EFEA]/60">
                Mainnet RWA mint:{" "}
                <span className="font-mono text-[#F4EFEA]">
                  {asset.solanaMint.slice(0, 6)}...{asset.solanaMint.slice(-6)}
                </span>
              </span>
              <a
                href={`https://solscan.io/token/${asset.solanaMint}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 caption-3 text-[#C88D5C] underline underline-offset-2 hover:text-white"
              >
                Solscan
                <ArrowSquareOut size={14} />
              </a>
            </div>

            {/* Status / Error Feedback */}
            {errorMessage && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 caption-2 text-red-200">
                {errorMessage}
              </div>
            )}
            {statusMessage && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 caption-2 text-emerald-200">
                <CheckCircle size={18} weight="fill" className="shrink-0 mt-0.5" />
                <div>
                  <p>{statusMessage}</p>
                  {txSignature && (
                    <a
                      href={`https://solscan.io/tx/${txSignature}${solscanClusterQuery}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 caption-3 underline"
                    >
                      View {isDevnet ? "Devnet " : ""}transaction on Solscan
                      <ArrowSquareOut size={14} />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={!isValidAmount || submitting || !connected}
                onClick={handleOnchainSave}
                className="pv-transition redshift-cta flex-1 rounded-xl px-4 py-3 button-md transition-[transform,background-color,box-shadow] duration-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {connected
                  ? submitting
                    ? `Confirming on ${isDevnet ? "Devnet" : "Solana"}...`
                    : `Save ${isValidAmount ? `$${amountUsd}` : ""} on ${
                        isDevnet ? "Devnet" : "Mainnet"
                      }`
                  : `Connect wallet (${isDevnet ? "Devnet" : "Mainnet"})`}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={!isValidAmount}
                onClick={handlePracticeSave}
                className="pv-transition rounded-xl border border-white/14 bg-white/5 px-4 py-3 button-sm text-[#F4EFEA] transition-colors duration-300 hover:bg-white/10 disabled:opacity-40"
              >
                Try in Practice Vault
              </motion.button>
            </div>

            <p className="caption-5 mt-3 text-center text-[#F4EFEA]/50">
              Market prices and pool liquidity powered by{" "}
              <a
                href="https://www.coingecko.com/en/api"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                CoinGecko API
              </a>
              .
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
