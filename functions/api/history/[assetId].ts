import { getAssetHistoricalSeries } from "../../../src/lib/coingecko";

interface Env {
  COINGECKO_API_KEY?: string;
  COINGECKO_DEMO_API_KEY?: string;
}

export async function onRequestGet(context: {
  request: Request;
  params: { assetId: string };
  env: Env;
}) {
  try {
    const url = new URL(context.request.url);
    const daysParam = Number(url.searchParams.get("days") ?? "365");
    const payload = await getAssetHistoricalSeries(
      context.params.assetId,
      daysParam,
      {
        COINGECKO_API_KEY: context.env.COINGECKO_API_KEY,
        COINGECKO_DEMO_API_KEY: context.env.COINGECKO_DEMO_API_KEY,
      }
    );
    return new Response(JSON.stringify(payload), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=120, stale-while-revalidate=300",
      },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Unable to load historical price chart right now." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
