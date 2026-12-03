export async function onRequestPost(context: { request: Request }) {
  try {
    const body: { quoteResponse?: unknown; userPublicKey?: string } =
      await context.request.json();
    const { quoteResponse, userPublicKey } = body ?? {};

    if (!quoteResponse || !userPublicKey) {
      return new Response(
        JSON.stringify({
          error: "Missing quote or wallet address for swap transaction.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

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
    });

    if (!res.ok) {
      const text = await res.text();
      return new Response(
        JSON.stringify({
          error: `Jupiter swap builder returned an error: ${text.slice(0, 140)}`,
        }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }

    const data: {
      swapTransaction?: string;
      lastValidBlockHeight?: number;
    } = await res.json();
    return new Response(
      JSON.stringify({
        swapTransaction: data.swapTransaction,
        lastValidBlockHeight: data.lastValidBlockHeight,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch {
    return new Response(
      JSON.stringify({
        error: "Could not build the Solana swap transaction right now.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
