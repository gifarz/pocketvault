import { getSolanaTokenPrices } from "../../src/lib/token-checker";

interface Env {
  COINGECKO_API_KEY?: string;
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  const url = new URL(context.request.url);
  const raw = url.searchParams.get("mints") ?? "";
  const mints = raw
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  if (mints.length === 0) {
    return new Response(JSON.stringify({ prices: {} }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const prices = await getSolanaTokenPrices(mints, {
    COINGECKO_API_KEY: context.env.COINGECKO_API_KEY,
  });

  return new Response(JSON.stringify({ prices }), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
    },
  });
}
