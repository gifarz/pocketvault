import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How PocketVault handles non-custodial Solana wallet reads, local savings goals, and CoinGecko API data.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#0D0A09] text-white">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <Link
          href="/"
          className="caption-3 text-[#C88D5C] underline hover:text-white"
        >
          Back to PocketVault
        </Link>
        <h1 className="heading-2 mt-5 text-white">Privacy Policy</h1>
        <div className="mt-6 space-y-4 body-3 text-[#F4EFEA]/70">
          <p>
            PocketVault is a non custodial consumer web application. We never
            ask for, store, or transmit your private keys or seed phrases.
          </p>
          <p>
            Your savings goals and Practice Vault entries are stored strictly in
            your own browser local storage. When you connect a Solana wallet,
            PocketVault reads public onchain SPL token balances directly from
            Solana RPC.
          </p>
          <p>
            Market prices, RWA metadata, and Solana pool liquidity are fetched
            server side from the CoinGecko API without attaching your personal
            identity.
          </p>
        </div>
      </div>
    </main>
  );
}
