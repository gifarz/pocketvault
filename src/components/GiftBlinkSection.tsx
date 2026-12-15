"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { ArrowSquareOut, Check, Copy, Gift } from "@phosphor-icons/react";
import type { LiveRwaAsset } from "@/lib/coingecko";
import { formatFiat, type CurrencyConfig } from "@/lib/rwa-catalog";
import { useSolanaNetwork } from "@/lib/network-context";

interface GiftBlinkSectionProps {
  assets: LiveRwaAsset[];
  currency: CurrencyConfig;
  fxRate: number;
}

export function GiftBlinkSection({
  assets,
  currency,
  fxRate,
}: GiftBlinkSectionProps) {
  const { isDevnet } = useSolanaNetwork();
  const [assetId, setAssetId] = useState("gold");
  const [recipient, setRecipient] = useState("");
  const [note, setNote] = useState("Happy birthday! Start your savings vault.");
  const [copied, setCopied] = useState(false);

  const selectedAsset = assets.find((a) => a.id === assetId) ?? assets[0];

  const baseUrl = useMemo(() => {
    if (typeof window !== "undefined") return window.location.origin;
    return (
      process.env.NEXT_PUBLIC_APP_URL || "https://pocketvault-sol.pages.dev"
    );
  }, []);

  const actionUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (recipient.trim()) params.set("to", recipient.trim());
    if (note.trim()) params.set("note", note.trim());
    if (isDevnet) params.set("network", "devnet");
    const qs = params.toString();
    return `${baseUrl}/api/actions/gift/${assetId}${qs ? `?${qs}` : ""}`;
  }, [baseUrl, assetId, recipient, note, isDevnet]);

  const blinkShareUrl = `https://dial.to/?action=solana-action:${encodeURIComponent(
    actionUrl
  )}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(blinkShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <section id="gift" aria-labelledby="gift-heading" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div>
          <span className="glass-pill caption-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[#C88D5C]">
            <Gift size={14} weight="bold" />
            Solana Actions and Blinks
          </span>
          <h2 id="gift-heading" className="heading-2 mt-4 text-white">
            Gift a share with a Solana Blink
          </h2>
          <p className="body-3 mt-2 max-w-[580px] text-[#F4EFEA]/65">
            Create a shareable Solana Blink card so friends or family can gift
            Gold, S&P 500, or Apple shares straight from X, Telegram, or a QR
            code.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 redshift-card rounded-2xl p-6 space-y-4">
            <div>
              <label
                htmlFor="gift-asset"
                className="title-4 text-[#F4EFEA] block"
              >
                Asset to gift
              </label>
              <select
                id="gift-asset"
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#0D0A09] px-3 py-2.5 body-5 text-white focus:border-[#FF3B22]/70 focus:outline-none"
              >
                {assets.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#16110F]">
                    {a.shortName} ({a.tokenSymbol}) ·{" "}
                    {formatFiat(a.priceUsd, currency, fxRate)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="gift-recipient"
                className="title-4 text-[#F4EFEA] block"
              >
                Recipient Solana address (optional)
              </label>
              <input
                id="gift-recipient"
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Leave blank to let sender gift their own vault"
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#0D0A09] px-3 py-2.5 body-6 font-mono text-white placeholder:font-sans placeholder:text-[#F4EFEA]/35 focus:border-[#FF3B22]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gift-note"
                className="title-4 text-[#F4EFEA] block"
              >
                Personal note
              </label>
              <input
                id="gift-note"
                type="text"
                maxLength={80}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#0D0A09] px-3 py-2.5 body-6 text-white focus:border-[#FF3B22]/70 focus:outline-none"
              />
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleCopy}
                className="pv-transition redshift-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 button-sm"
              >
                {copied ? <Check size={16} weight="bold" /> : <Copy size={16} />}
                {copied ? "Blink link copied" : "Copy Solana Blink URL"}
              </motion.button>
              <a
                href={actionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pv-transition inline-flex items-center gap-1.5 rounded-xl border border-white/14 bg-white/5 px-4 py-2.5 button-sm text-[#F4EFEA] hover:bg-white/10"
              >
                Inspect Action JSON
                <ArrowSquareOut size={16} />
              </a>
            </div>
          </div>

          {/* Live Blink Card Preview + QR */}
          <div className="lg:col-span-6 redshift-card rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="rounded-xl bg-[#F4EFEA] p-4 shrink-0 shadow-[0_12px_40px_rgba(255,59,34,0.16)]">
              <QRCodeSVG
                value={blinkShareUrl}
                size={148}
                bgColor="#F4EFEA"
                fgColor="#120D0B"
                level="M"
              />
              <p className="caption-5 mt-2 text-center text-[#525252] font-medium">
                Scan with Blink wallet
              </p>
            </div>

            {selectedAsset && (
              <div className="flex-1 space-y-3">
                <span className="caption-4 inline-flex rounded-md border border-[#FF3B22]/30 bg-[#FF3B22]/15 px-2.5 py-0.5 text-[#FF8A70]">
                  Live Blink Preview
                </span>
                <h3 className="heading-4 text-white">
                  Gift {selectedAsset.shortName} ({selectedAsset.tokenSymbol})
                </h3>
                <p className="caption-2 text-[#F4EFEA]/65">
                  Live price {formatFiat(selectedAsset.priceUsd, currency, fxRate)}{" "}
                  · {selectedAsset.fairPrice.label} via CoinGecko.
                </p>
                <p className="caption-1 rounded-xl border border-white/8 bg-[#0D0A09] px-3 py-2 text-[#F4EFEA]">
                  &ldquo;{note || "Happy saving!"}&rdquo;
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {["$10", "$25", "$50"].map((amt) => (
                    <span
                      key={amt}
                      className="rounded-lg bg-[#F4EFEA] py-2 text-center button-xsm text-[#120D0B]"
                    >
                      Gift {amt}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
