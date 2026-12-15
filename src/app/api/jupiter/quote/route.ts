import { NextRequest, NextResponse } from "next/server";
import {
  CURATED_SOLANA_RWAS,
  SOL_NATIVE_MINT,
  USDC_SOLANA_MINT,
} from "@/lib/rwa-catalog";
import { getLiveRwaMarkets } from "@/lib/coingecko";

export const dynamic = "force-dynamic";

const SOLANA_MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export async function GET(req: NextRequest) {
  const assetId = req.nextUrl.searchParams.get("assetId") ?? "";
  const rawPayToken = req.nextUrl.searchParams.get("payToken") ?? "USDC";
  const payToken: "USDC" | "SOL" | "CUSTOM" =
    rawPayToken === "SOL"
      ? "SOL"
      : rawPayToken === "CUSTOM"
        ? "CUSTOM"
        : "USDC";
  const amountUsd = Number(req.nextUrl.searchParams.get("amountUsd") ?? "25");

  const customMint = req.nextUrl.searchParams.get("inputMint") ?? "";
  const customDecimals = Number(
    req.nextUrl.searchParams.get("inputDecimals") ?? "6"
  );
  const customAmountUi = Number(
    req.nextUrl.searchParams.get("inputAmountUi") ?? "0"
  );
  const customSymbol =
    req.nextUrl.searchParams.get("inputSymbol")?.slice(0, 12) || "TOKEN";

  const asset = CURATED_SOLANA_RWAS.find((a) => a.id === assetId);
  if (!asset) {
    return NextResponse.json(
      { error: "Unknown asset selected." },
      { status: 400 }
    );
  }

  if (payToken === "CUSTOM") {
    if (
      !SOLANA_MINT_RE.test(customMint) ||
      !Number.isFinite(customAmountUi) ||
      customAmountUi <= 0 ||
      !Number.isInteger(customDecimals) ||
      customDecimals < 0 ||
      customDecimals > 12
    ) {
      return NextResponse.json(
        { error: "Select a valid wallet token and amount to convert." },
        { status: 400 }
      );
    }
  } else if (!Number.isFinite(amountUsd) || amountUsd <= 0 || amountUsd > 100_000) {
    return NextResponse.json(
      { error: "Enter a deposit amount between $1 and $100,000." },
      { status: 400 }
    );
  }

  const markets = await getLiveRwaMarkets();
  const liveAsset =
    markets.assets.find((a) => a.id === asset.id) ?? markets.assets[0];

  const inputMint =
    payToken === "CUSTOM"
      ? customMint
      : payToken === "SOL"
        ? SOL_NATIVE_MINT
        : USDC_SOLANA_MINT;

  const inputAmountUnits =
    payToken === "CUSTOM"
      ? Math.max(1, Math.round(customAmountUi * Math.pow(10, customDecimals)))
      : payToken === "SOL"
        ? Math.max(10_000, Math.round((amountUsd / markets.solPriceUsd) * 1e9))
        : Math.max(10_000, Math.round(amountUsd * 1e6));

  const displayAmount =
    payToken === "CUSTOM"
      ? Number(customAmountUi.toFixed(4))
      : payToken === "SOL"
        ? Number((inputAmountUnits / 1e9).toFixed(4))
        : Number((inputAmountUnits / 1e6).toFixed(2));

  try {
    const jupUrl = `https://lite-api.jup.ag/swap/v1/quote?inputMint=${inputMint}&outputMint=${asset.solanaMint}&amount=${inputAmountUnits}&slippageBps=100`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(jupUrl, {
      headers: { accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const quote = await res.json();
      const outTokens =
        Number(quote.outAmount ?? 0) / Math.pow(10, asset.decimals);
      const priceImpactPct = Number(quote.priceImpactPct ?? 0) * 100;
      const routeDexes = Array.isArray(quote.routePlan)
        ? quote.routePlan
            .map((r: { swapInfo?: { label?: string } }) => r.swapInfo?.label)
            .filter(Boolean)
        : [];

      return NextResponse.json({
        mode: "live-jupiter",
        payToken: payToken === "CUSTOM" ? customSymbol : payToken,
        amountUsd,
        inputAmountDisplay: displayAmount,
        estimatedOutputTokens: Number(outTokens.toFixed(6)),
        priceImpactPct: Number(priceImpactPct.toFixed(3)),
        routeSummary:
          routeDexes.length > 0
            ? routeDexes.join(" -> ")
            : liveAsset.fairPrice.topDex,
        rawQuoteResponse: quote,
      });
    }
  } catch {
    // Fall through to CoinGecko-derived estimate below
  }

  const estimatedOutputTokens =
    liveAsset.fairPrice.onchainPriceUsd > 0 && amountUsd > 0
      ? amountUsd / liveAsset.fairPrice.onchainPriceUsd
      : 0;

  return NextResponse.json({
    mode: "coingecko-estimate",
    payToken: payToken === "CUSTOM" ? customSymbol : payToken,
    amountUsd,
    inputAmountDisplay: displayAmount,
    estimatedOutputTokens: Number(estimatedOutputTokens.toFixed(6)),
    priceImpactPct: liveAsset.fairPrice.estimatedSlippageFor100UsdPct,
    routeSummary: `${liveAsset.fairPrice.topDex} (CoinGecko pool quote)`,
    rawQuoteResponse: null,
  });
}
