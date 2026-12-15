import type { Metadata } from "next";
import { GiftPageClient } from "@/components/GiftPageClient";

export const metadata: Metadata = {
  title: "Gift a Share (Solana Blink)",
  description:
    "Create a shareable Solana Blink card and QR code so friends or family can gift Gold, S&P 500, or Apple shares anywhere.",
  alternates: {
    canonical: "/gift",
  },
};

export default function GiftPage() {
  return <GiftPageClient />;
}
