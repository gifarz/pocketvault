import { NextRequest, NextResponse } from "next/server";
import { CURATED_SOLANA_RWAS, SOL_NATIVE_MINT, USDC_SOLANA_MINT } from "@/lib/rwa-catalog";
import { getLiveRwaMarkets } from "@/lib/coingecko";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const assetId = req.nextUrl.searchParams.get("assetId") ?? "";
  const payToken = req.nextUrl.searchParams.get("payToken") === "SOL" ? "SOL" : "USDC";
  const amountUsd = Number(req.nextUrl.searchParams.get("amountUsd") ?? "25");

  const asset = CURATED_SOLANA_RWAS.find((a) => a.id === assetId);
  if (!asset) {
    return NextResponse.json({ error: "Unknown asset selected." }, { status: 400 });
  }
  if (!Number.isFinite(amountUsd) || amountUsd <= 0 || amountUsd > 100_000) {
    return NextResponse.json(
      { error: "Enter a deposit amount between $1 and $100,000." },
      { status: 400 }
    );
  }

  const markets = await getLiveRwaMarkets();
  const liveAsset = markets.assets.find((a) => a.id === asset.id) ?? markets.assets[0];

  const inputMint = payToken === "SOL" ? SOL_NATIVE_MINT : USDC_SOLANA_MINT;
  const inputAmountUnits =
    payToken === "SOL"
      ? Math.max(10_000, Math.round((amountUsd / markets.solPriceUsd) * 1e9))
      : Math.max(10_000, Math.round(amountUsd * 1e6));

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
      const outTokens = Number(quote.outAmount ?? 0) / Math.pow(10, asset.decimals);
      const priceImpactPct = Number(quote.priceImpactPct ?? 0) * 100;
      const routeDexes = Array.isArray(quote.routePlan)
        ? quote.routePlan
            .map((r: { swapInfo?: { label?: string } }) => r.swapInfo?.label)
            .filter(Boolean)
        : [];

      return NextResponse.json({
        mode: "live-jupiter",
        payToken,
        amountUsd,
        inputAmountDisplay:
          payToken === "SOL"
            ? Number((inputAmountUnits / 1e9).toFixed(4))
            : Number((inputAmountUnits / 1e6).toFixed(2)),
        estimatedOutputTokens: Number(outTokens.toFixed(6)),
        priceImpactPct: Number(priceImpactPct.toFixed(3)),
        routeSummary:
          routeDexes.length > 0 ? routeDexes.join(" -> ") : liveAsset.fairPrice.topDex,
        rawQuoteResponse: quote,
      });
    }
  } catch {
    // Fall through to CoinGecko-derived estimate below
  }

  // Fallback estimate powered by CoinGecko onchain price when Jupiter is unreachable
  const estimatedOutputTokens =
    liveAsset.fairPrice.onchainPriceUsd > 0
      ? amountUsd / liveAsset.fairPrice.onchainPriceUsd
      : 0;

  return NextResponse.json({
    mode: "coingecko-estimate",
    payToken,
    amountUsd,
    inputAmountDisplay:
      payToken === "SOL"
        ? Number((amountUsd / markets.solPriceUsd).toFixed(4))
        : Number(amountUsd.toFixed(2)),
    estimatedOutputTokens: Number(estimatedOutputTokens.toFixed(6)),
    priceImpactPct: liveAsset.fairPrice.estimatedSlippageFor100UsdPct,
    routeSummary: `${liveAsset.fairPrice.topDex} (CoinGecko pool quote)`,
    rawQuoteResponse: null,
  });
}
