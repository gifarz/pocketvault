import type { Metadata } from "next";
import { SimulatorPageClient } from "@/components/SimulatorPageClient";

export const metadata: Metadata = {
  title: "Goal Simulator",
  description:
    "Backtest a weekly savings habit in Gold, S&P 500, or top stocks using real CoinGecko historical market data.",
  alternates: {
    canonical: "/simulator",
  },
};

export default function SimulatorPage() {
  return <SimulatorPageClient />;
}
