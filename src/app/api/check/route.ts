import { NextRequest, NextResponse } from "next/server";
import { checkSolanaToken } from "@/lib/token-checker";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q || q.length > 100) {
    return NextResponse.json(
      { error: "Enter a Solana token name, symbol, or mint address." },
      { status: 400 }
    );
  }

  const result = await checkSolanaToken(q);
  if (!result) {
    return NextResponse.json(
      {
        error:
          "No active Solana pools found for that token. Try a mint address or popular symbol like JUP, BONK, WIF, or PAXG.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, max-age=20, stale-while-revalidate=40",
    },
  });
}
