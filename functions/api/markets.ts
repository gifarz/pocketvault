import { getLiveRwaMarkets } from "../../src/lib/coingecko";

interface Env {
  COINGECKO_API_KEY?: string;
  COINGECKO_DEMO_API_KEY?: string;
}

export async function onRequestGet(context: { env: Env }) {
  try {
    const payload = await getLiveRwaMarkets({
      COINGECKO_API_KEY: context.env.COINGECKO_API_KEY,
      COINGECKO_DEMO_API_KEY: context.env.COINGECKO_DEMO_API_KEY,
    });
    return new Response(JSON.stringify(payload), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
      },
    });
  } catch {
    return new Response(
      JSON.stringify({
        error: "Unable to load live market data right now. Please try again.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
