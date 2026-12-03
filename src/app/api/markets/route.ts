import { NextResponse } from "next/server";
import { getLiveRwaMarkets } from "@/lib/coingecko";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getLiveRwaMarkets();
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load live market data right now. Please try again." },
      { status: 500 }
    );
  }
}
