import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of Use for PocketVault — self-custodial real world asset savings interface on Solana.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#0D0A09] text-white">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <Link
          href="/"
          className="caption-3 text-[#C88D5C] underline hover:text-white"
        >
          Back to PocketVault
        </Link>
        <h1 className="heading-2 mt-5 text-white">Terms of Use</h1>
        <div className="mt-6 space-y-4 body-3 text-[#F4EFEA]/70">
          <p>
            PocketVault is an informational and self custodial software
            interface built for the CoinGecko and Superteam Long Tail Hackathon.
            Nothing on this application constitutes financial, investment, or
            tax advice.
          </p>
          <p>
            Onchain swaps are routed through third party decentralized liquidity
            protocols on Solana via Jupiter. You remain solely responsible for
            reviewing every transaction before signing in your wallet.
          </p>
          <p>
            Real world asset prices and liquidity metrics are provided by the
            CoinGecko API and may experience delays during periods of extreme
            market volatility.
          </p>
        </div>
      </div>
    </main>
  );
}
