import { NextRequest, NextResponse } from "next/server";
import { getAssetHistoricalSeries } from "@/lib/coingecko";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ assetId: string }> }
) {
  try {
    const { assetId } = await context.params;
    const daysParam = Number(req.nextUrl.searchParams.get("days") ?? "365");
    const payload = await getAssetHistoricalSeries(assetId, daysParam);
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load historical price chart right now." },
      { status: 500 }
    );
  }
}
