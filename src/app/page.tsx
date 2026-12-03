import { getLiveRwaMarkets } from "@/lib/coingecko";
import { PocketVaultApp } from "@/components/PocketVaultApp";

export const dynamic = "force-dynamic";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://pocketvault.app";

const STRUCTURED_DATA = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "PocketVault",
    url: APP_URL,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    description:
      "Everyday consumer savings app for tokenized stocks, S&P 500 ETFs, physical gold, and US Treasuries on Solana with live CoinGecko Fair Price Checks.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is a tokenized stock or gold token on Solana?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "It is a regulated digital token backed one for one by a real world asset such as physical gold, US Treasury bills, or shares of Apple, NVIDIA, or the S&P 500, held directly in your own Solana wallet.",
        },
      },
      {
        "@type": "Question",
        name: "What does the Fair Price Check measure?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Before you deposit, PocketVault compares the live Solana DEX pool price against the real world reference price from CoinGecko RWA endpoints and checks total Solana pool liquidity.",
        },
      },
      {
        "@type": "Question",
        name: "How does PocketVault use the CoinGecko API?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "PocketVault combines CoinGecko RWA markets, Solana onchain token pool liquidity, multi fiat conversion rates, and historical market charts to give beginners plain English guidance.",
        },
      },
    ],
  },
];

export default async function HomePage() {
  const initialData = await getLiveRwaMarkets();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <PocketVaultApp initialData={initialData} />
    </>
  );
}
