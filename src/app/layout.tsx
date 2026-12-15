import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource/instrument-serif/400.css";
import "./globals.css";
import { getLiveRwaMarkets } from "@/lib/coingecko";
import { SolanaProvider } from "@/components/SolanaProvider";
import { AppStateProvider } from "@/lib/app-state-context";
import { PocketVaultShell } from "@/components/PocketVaultShell";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://pocketvault-sol.pages.dev";

export const viewport: Viewport = {
  themeColor: "#0D0A09",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "PocketVault | Save in Gold, S&P 500, and Top Stocks on Solana",
    template: "%s | PocketVault",
  },
  description:
    "Everyday consumer savings app for tokenized stocks, S&P 500 ETFs, physical gold, and US Treasuries on Solana. Live Fair Price Checks powered by CoinGecko RWA and Solana Onchain APIs.",
  applicationName: "PocketVault",
  keywords: [
    "PocketVault",
    "Solana RWA",
    "tokenized stocks Solana",
    "CoinGecko RWA API",
    "buy gold on Solana",
    "S&P 500 Solana",
    "SPYx",
    "AAPLx",
    "NVDAx",
    "TSLAx",
    "USDY",
    "PAXG Solana",
    "Solana Blinks",
    "Fair Price Check",
  ],
  authors: [{ name: "PocketVault" }],
  creator: "PocketVault",
  publisher: "PocketVault",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_URL,
    siteName: "PocketVault",
    title: "PocketVault — Save in Gold, S&P 500, and Top Stocks on Solana",
    description:
      "Check live Solana DEX liquidity against real market prices via CoinGecko before saving in tokenized Gold, S&P 500, Apple, NVIDIA, Tesla, or US Treasuries.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PocketVault — Real world savings on Solana powered by CoinGecko",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PocketVault | Save in Gold, S&P 500, and Top Stocks on Solana",
    description:
      "Plain English Fair Price Checks powered by CoinGecko RWA & Solana Onchain API. Local fiat ready with one-tap Jupiter swaps and Solana Blinks.",
    images: ["/opengraph-image"],
  },
  category: "finance",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialData = await getLiveRwaMarkets();

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0D0A09] text-white selection:bg-[#FF3B22]/30 selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-[#F4EFEA] focus:px-4 focus:py-2 focus:text-[#120D0B] button-sm"
        >
          Skip to main content
        </a>
        <SolanaProvider>
          <AppStateProvider initialData={initialData}>
            <PocketVaultShell>{children}</PocketVaultShell>
          </AppStateProvider>
        </SolanaProvider>
      </body>
    </html>
  );
}
