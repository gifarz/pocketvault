import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { quoteResponse, userPublicKey } = body ?? {};

    if (!quoteResponse || !userPublicKey) {
      return NextResponse.json(
        { error: "Missing quote or wallet address for swap transaction." },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch("https://lite-api.jup.ag/swap/v1/swap", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        quoteResponse,
        userPublicKey,
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: "auto",
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: `Jupiter swap builder returned an error: ${text.slice(0, 140)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      swapTransaction: data.swapTransaction,
      lastValidBlockHeight: data.lastValidBlockHeight,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not build the Solana swap transaction right now." },
      { status: 500 }
    );
  }
}
