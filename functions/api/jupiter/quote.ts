import {
  CURATED_SOLANA_RWAS,
  SOL_NATIVE_MINT,
  USDC_SOLANA_MINT,
} from "../../../src/lib/rwa-catalog";
import { getLiveRwaMarkets } from "../../../src/lib/coingecko";

interface Env {
  COINGECKO_API_KEY?: string;
  COINGECKO_DEMO_API_KEY?: string;
}

const SOLANA_MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export async function onRequestGet(context: { request: Request; env: Env }) {
  const url = new URL(context.request.url);
  const assetId = url.searchParams.get("assetId") ?? "";
  const rawPayToken = url.searchParams.get("payToken") ?? "USDC";
  const payToken: "USDC" | "SOL" | "CUSTOM" =
    rawPayToken === "SOL"
      ? "SOL"
      : rawPayToken === "CUSTOM"
        ? "CUSTOM"
        : "USDC";
  const amountUsd = Number(url.searchParams.get("amountUsd") ?? "25");

  const customMint = url.searchParams.get("inputMint") ?? "";
  const customDecimals = Number(url.searchParams.get("inputDecimals") ?? "6");
  const customAmountUi = Number(url.searchParams.get("inputAmountUi") ?? "0");
  const customSymbol =
    url.searchParams.get("inputSymbol")?.slice(0, 12) || "TOKEN";

  const asset = CURATED_SOLANA_RWAS.find((a) => a.id === assetId);
  if (!asset) {
    return new Response(JSON.stringify({ error: "Unknown asset selected." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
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
      return new Response(
        JSON.stringify({
          error: "Select a valid wallet token and amount to convert.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
  } else if (!Number.isFinite(amountUsd) || amountUsd <= 0 || amountUsd > 100_000) {
    return new Response(
      JSON.stringify({
        error: "Enter a deposit amount between $1 and $100,000.",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const markets = await getLiveRwaMarkets({
    COINGECKO_API_KEY: context.env.COINGECKO_API_KEY,
    COINGECKO_DEMO_API_KEY: context.env.COINGECKO_DEMO_API_KEY,
  });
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
    const res = await fetch(jupUrl, { headers: { accept: "application/json" } });

    if (res.ok) {
      const quote: {
        outAmount?: string;
        priceImpactPct?: string;
        routePlan?: Array<{ swapInfo?: { label?: string } }>;
      } = await res.json();
      const outTokens =
        Number(quote.outAmount ?? 0) / Math.pow(10, asset.decimals);
      const priceImpactPct = Number(quote.priceImpactPct ?? 0) * 100;
      const routeDexes = Array.isArray(quote.routePlan)
        ? quote.routePlan.map((r) => r.swapInfo?.label).filter(Boolean)
        : [];

      return new Response(
        JSON.stringify({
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
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }
  } catch {
    // Fall through to CoinGecko estimate
  }

  const estimatedOutputTokens =
    liveAsset.fairPrice.onchainPriceUsd > 0 && amountUsd > 0
      ? amountUsd / liveAsset.fairPrice.onchainPriceUsd
      : 0;

  return new Response(
    JSON.stringify({
      mode: "coingecko-estimate",
      payToken: payToken === "CUSTOM" ? customSymbol : payToken,
      amountUsd,
      inputAmountDisplay: displayAmount,
      estimatedOutputTokens: Number(estimatedOutputTokens.toFixed(6)),
      priceImpactPct: liveAsset.fairPrice.estimatedSlippageFor100UsdPct,
      routeSummary: `${liveAsset.fairPrice.topDex} (CoinGecko pool quote)`,
      rawQuoteResponse: null,
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}
