import type { Metadata } from "next";
import { TokenCheckerClient } from "@/components/TokenCheckerClient";

export const metadata: Metadata = {
  title: "Check Any Solana Token",
  description:
    "Paste any Solana mint address or search any long-tail token to inspect live DEX liquidity, pool age, buy/sell pressure, and CoinGecko Trust Score in plain English.",
  alternates: {
    canonical: "/check",
  },
};

export default function CheckTokenPage() {
  return <TokenCheckerClient />;
}
