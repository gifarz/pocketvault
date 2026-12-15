import type { Metadata } from "next";
import { ExplorePageClient } from "@/components/ExplorePageClient";

export const metadata: Metadata = {
  title: "Explore Assets",
  description:
    "Browse verified tokenized Gold, S&P 500, US Treasuries, Apple, NVIDIA, and Tesla on Solana with live CoinGecko Fair Price Checks.",
  alternates: {
    canonical: "/explore",
  },
};

export default function ExplorePage() {
  return <ExplorePageClient />;
}
