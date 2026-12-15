import type { Metadata } from "next";
import { VaultPageClient } from "@/components/VaultPageClient";

export const metadata: Metadata = {
  title: "My Vault",
  description:
    "Track live Solana SPL and Token-2022 RWA balances, Practice Vault deposits, and weekly savings goals in your local currency.",
  alternates: {
    canonical: "/vault",
  },
};

export default function VaultPage() {
  return <VaultPageClient />;
}
