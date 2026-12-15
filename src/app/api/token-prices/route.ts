import { NextRequest, NextResponse } from "next/server";
import { getSolanaTokenPrices } from "@/lib/token-checker";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("mints") ?? "";
  const mints = raw
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  if (mints.length === 0) {
    return NextResponse.json({ prices: {} });
  }

  const prices = await getSolanaTokenPrices(mints);
  return NextResponse.json(
    { prices },
    {
      headers: {
        "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
      },
    }
  );
}
