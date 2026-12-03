import { NextRequest, NextResponse } from "next/server";
import {
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { CURATED_SOLANA_RWAS } from "@/lib/rwa-catalog";
import { getLiveRwaMarkets } from "@/lib/coingecko";

export const dynamic = "force-dynamic";

const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

const ACTION_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids",
  "X-Action-Version": "2.1.3",
  "X-Blockchain-Ids": "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: ACTION_HEADERS });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ assetId: string }> }
) {
  const { assetId } = await context.params;
  const recipient = req.nextUrl.searchParams.get("to") ?? "";
  const note = req.nextUrl.searchParams.get("note") ?? "Happy saving!";

  const baseAsset =
    CURATED_SOLANA_RWAS.find((a) => a.id === assetId) ?? CURATED_SOLANA_RWAS[0];
  const markets = await getLiveRwaMarkets();
  const live = markets.assets.find((a) => a.id === baseAsset.id) ?? markets.assets[0];

  const origin = req.nextUrl.origin;
  const queryBase = new URLSearchParams();
  if (recipient) queryBase.set("to", recipient);
  if (note) queryBase.set("note", note);
  const qs = queryBase.toString();

  const payload = {
    type: "action",
    icon: `${origin}/icon.svg`,
    title: `Gift ${live.shortName} (${live.tokenSymbol}) with PocketVault`,
    description: `${live.plainEnglishSummary} Live price: $${live.priceUsd.toFixed(
      live.priceUsd < 5 ? 4 : 2
    )} (${live.fairPrice.label} on Solana via CoinGecko). Note: "${note}"`,
    label: `Gift ${live.shortName}`,
    links: {
      actions: [
        {
          label: "Gift $10",
          href: `${origin}/api/actions/gift/${live.id}?amountUsd=10${qs ? `&${qs}` : ""}`,
        },
        {
          label: "Gift $25",
          href: `${origin}/api/actions/gift/${live.id}?amountUsd=25${qs ? `&${qs}` : ""}`,
        },
        {
          label: "Gift $50",
          href: `${origin}/api/actions/gift/${live.id}?amountUsd=50${qs ? `&${qs}` : ""}`,
        },
      ],
    },
  };

  return NextResponse.json(payload, { headers: ACTION_HEADERS });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ assetId: string }> }
) {
  try {
    const { assetId } = await context.params;
    const body = await req.json();
    const accountStr: string | undefined = body?.account;
    if (!accountStr) {
      return NextResponse.json(
        { error: "Missing sender Solana wallet account." },
        { status: 400, headers: ACTION_HEADERS }
      );
    }

    const sender = new PublicKey(accountStr);
    const amountUsd = Math.max(
      1,
      Math.min(5000, Number(req.nextUrl.searchParams.get("amountUsd") ?? "25"))
    );
    const recipientParam = req.nextUrl.searchParams.get("to");
    const note = (req.nextUrl.searchParams.get("note") ?? "PocketVault RWA Gift").slice(0, 80);

    const recipient = recipientParam ? new PublicKey(recipientParam) : sender;
    const markets = await getLiveRwaMarkets();
    const live =
      markets.assets.find((a) => a.id === assetId) ?? markets.assets[0];

    const solAmount = amountUsd / markets.solPriceUsd;
    const lamports = Math.max(5000, Math.round(solAmount * LAMPORTS_PER_SOL));

    const network =
      req.nextUrl.searchParams.get("network") === "devnet"
        ? "devnet"
        : "mainnet-beta";
    const rpcUrl =
      network === "devnet"
        ? process.env.NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL ||
          "https://api.devnet.solana.com"
        : process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
          "https://api.mainnet-beta.solana.com";
    const connection = new Connection(rpcUrl, "confirmed");
    const { blockhash } = await connection.getLatestBlockhash("confirmed");

    const tx = new Transaction({
      feePayer: sender,
      recentBlockhash: blockhash,
    });

    tx.add(
      SystemProgram.transfer({
        fromPubkey: sender,
        toPubkey: recipient,
        lamports,
      })
    );

    const memoText = `PocketVault Gift: $${amountUsd} toward ${live.tokenSymbol} (${live.shortName}) | ${note}`;
    tx.add(
      new TransactionInstruction({
        keys: [{ pubkey: sender, isSigner: true, isWritable: false }],
        programId: MEMO_PROGRAM_ID,
        data: Buffer.from(memoText, "utf-8"),
      })
    );

    const rawBytes = await tx.serialize({
      requireAllSignatures: false,
      verifySignatures: false,
    });
    const serialized = Buffer.from(rawBytes).toString("base64");

    return NextResponse.json(
      {
        type: "transaction",
        transaction: serialized,
        message: `Sending $${amountUsd} (${solAmount.toFixed(4)} SOL) earmarked for ${live.shortName} (${live.tokenSymbol}).`,
      },
      { headers: ACTION_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create the Solana Blink gift transaction." },
      { status: 400, headers: ACTION_HEADERS }
    );
  }
}
