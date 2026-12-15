import { checkSolanaToken } from "../../src/lib/token-checker";

interface Env {
  COINGECKO_API_KEY?: string;
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  const url = new URL(context.request.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  if (!q || q.length > 100) {
    return new Response(
      JSON.stringify({
        error: "Enter a Solana token name, symbol, or mint address.",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const result = await checkSolanaToken(q, {
    COINGECKO_API_KEY: context.env.COINGECKO_API_KEY,
  });

  if (!result) {
    return new Response(
      JSON.stringify({
        error:
          "No active Solana pools found for that token. Try a mint address or popular symbol like JUP, BONK, WIF, or PAXG.",
      }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(JSON.stringify(result), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=20, stale-while-revalidate=40",
    },
  });
}
