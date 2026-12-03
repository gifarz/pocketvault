export type AssetCategory = "stock" | "etf" | "commodity" | "treasury";

export type SupportedCurrency =
  | "usd"
  | "eur"
  | "gbp"
  | "idr"
  | "php"
  | "sgd"
  | "myr"
  | "ngn";

export interface CurrencyConfig {
  code: SupportedCurrency;
  symbol: string;
  label: string;
  locale: string;
  decimals: number;
  fallbackRateFromUsd: number;
}

export const SUPPORTED_CURRENCIES: CurrencyConfig[] = [
  { code: "usd", symbol: "$", label: "USD", locale: "en-US", decimals: 2, fallbackRateFromUsd: 1 },
  { code: "eur", symbol: "€", label: "EUR", locale: "de-DE", decimals: 2, fallbackRateFromUsd: 0.92 },
  { code: "gbp", symbol: "£", label: "GBP", locale: "en-GB", decimals: 2, fallbackRateFromUsd: 0.79 },
  { code: "idr", symbol: "Rp ", label: "IDR", locale: "id-ID", decimals: 0, fallbackRateFromUsd: 15850 },
  { code: "php", symbol: "₱", label: "PHP", locale: "en-PH", decimals: 2, fallbackRateFromUsd: 58.2 },
  { code: "sgd", symbol: "S$", label: "SGD", locale: "en-SG", decimals: 2, fallbackRateFromUsd: 1.34 },
  { code: "myr", symbol: "RM ", label: "MYR", locale: "ms-MY", decimals: 2, fallbackRateFromUsd: 4.42 },
  { code: "ngn", symbol: "₦", label: "NGN", locale: "en-NG", decimals: 0, fallbackRateFromUsd: 1620 },
];

export interface CuratedRwaAsset {
  id: string;
  rwaId: string;
  coingeckoCoinId: string;
  symbol: string;
  tokenSymbol: string;
  name: string;
  shortName: string;
  category: AssetCategory;
  issuer: string;
  solanaMint: string;
  decimals: number;
  accentColor: string;
  fallbackImageUrl: string;
  plainEnglishSummary: string;
  whyPeopleSaveInIt: string;
  referencePriceUsd: number;
  referenceChange24h: number;
  referenceLiquidityUsd: number;
  referenceVolume24hUsd: number;
  referenceTopDex: string;
  referenceSparkline7d: number[];
}

export const USDC_SOLANA_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const SOL_NATIVE_MINT = "So11111111111111111111111111111111111111112";

export const CURATED_SOLANA_RWAS: CuratedRwaAsset[] = [
  {
    id: "sp500",
    rwaId: "spdr-s-p-500-etf-trust",
    coingeckoCoinId: "sp500-xstock",
    symbol: "SPY",
    tokenSymbol: "SPYx",
    name: "S&P 500 Index",
    shortName: "S&P 500",
    category: "etf",
    issuer: "Backed xStocks",
    solanaMint: "XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W",
    decimals: 8,
    accentColor: "#0F766E",
    fallbackImageUrl: "/assets/sp500.svg",
    plainEnglishSummary:
      "Tracks the 500 largest public companies in the United States in a single share.",
    whyPeopleSaveInIt:
      "Popular for steady long term savings without picking individual companies.",
    referencePriceUsd: 598.42,
    referenceChange24h: 0.64,
    referenceLiquidityUsd: 4_820_000,
    referenceVolume24hUsd: 1_940_000,
    referenceTopDex: "Raydium CLMM",
    referenceSparkline7d: [591.2, 593.4, 592.1, 594.8, 596.3, 595.7, 598.42],
  },
  {
    id: "gold",
    rwaId: "gold",
    coingeckoCoinId: "pax-gold",
    symbol: "XAU",
    tokenSymbol: "PAXG",
    name: "Physical Gold",
    shortName: "Gold",
    category: "commodity",
    issuer: "Paxos",
    solanaMint: "5GgRAEmv8ZxF2PR5hY72Qs5x1bnQ6UK2RbTPoqJ3wSwW",
    decimals: 8,
    accentColor: "#B45309",
    fallbackImageUrl: "/assets/gold.svg",
    plainEnglishSummary:
      "Each token represents one fine troy ounce of physical London Good Delivery gold held in vaults.",
    whyPeopleSaveInIt:
      "Used worldwide to protect savings against local currency inflation.",
    referencePriceUsd: 2648.75,
    referenceChange24h: 0.41,
    referenceLiquidityUsd: 2_310_000,
    referenceVolume24hUsd: 890_000,
    referenceTopDex: "Orca Whirlpool",
    referenceSparkline7d: [2618.4, 2624.1, 2631.0, 2629.2, 2638.6, 2642.9, 2648.75],
  },
  {
    id: "usdy",
    rwaId: "us-treasury-bills",
    coingeckoCoinId: "ondo-us-dollar-yield",
    symbol: "USDY",
    tokenSymbol: "USDY",
    name: "US Treasury Yield",
    shortName: "US Treasuries",
    category: "treasury",
    issuer: "Ondo Finance",
    solanaMint: "A1KLoBrKBde8Ty9qtNQUtq3C2ortoC3u7twggz7sEto6",
    decimals: 6,
    accentColor: "#1D4ED8",
    fallbackImageUrl: "/assets/usdy.svg",
    plainEnglishSummary:
      "Backed by short term United States Treasury bills and bank demand deposits that accrue daily yield.",
    whyPeopleSaveInIt:
      "Built for calm, dollar denominated emergency funds that quietly earn yield.",
    referencePriceUsd: 1.074,
    referenceChange24h: 0.02,
    referenceLiquidityUsd: 18_400_000,
    referenceVolume24hUsd: 6_120_000,
    referenceTopDex: "Orca Whirlpool",
    referenceSparkline7d: [1.0721, 1.0724, 1.0727, 1.073, 1.0733, 1.0737, 1.074],
  },
  {
    id: "apple",
    rwaId: "apple",
    coingeckoCoinId: "apple-xstock",
    symbol: "AAPL",
    tokenSymbol: "AAPLx",
    name: "Apple Inc.",
    shortName: "Apple",
    category: "stock",
    issuer: "Backed xStocks",
    solanaMint: "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp",
    decimals: 8,
    accentColor: "#171717",
    fallbackImageUrl: "/assets/apple.svg",
    plainEnglishSummary:
      "Tokenized share tracking Apple, the maker of iPhone, Mac, and global consumer services.",
    whyPeopleSaveInIt:
      "Fractional ownership lets you save as little as ten dollars in a global brand.",
    referencePriceUsd: 234.85,
    referenceChange24h: 1.18,
    referenceLiquidityUsd: 3_640_000,
    referenceVolume24hUsd: 1_520_000,
    referenceTopDex: "Raydium CLMM",
    referenceSparkline7d: [229.4, 230.8, 231.5, 230.9, 232.6, 233.1, 234.85],
  },
  {
    id: "nvidia",
    rwaId: "nvidia",
    coingeckoCoinId: "nvidia-xstock",
    symbol: "NVDA",
    tokenSymbol: "NVDAx",
    name: "NVIDIA Corp.",
    shortName: "NVIDIA",
    category: "stock",
    issuer: "Backed xStocks",
    solanaMint: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh",
    decimals: 8,
    accentColor: "#15803D",
    fallbackImageUrl: "/assets/nvidia.svg",
    plainEnglishSummary:
      "Tokenized share tracking NVIDIA, the leading designer of chips powering modern AI and graphics.",
    whyPeopleSaveInIt:
      "Chosen by savers looking for long term technology growth alongside index funds.",
    referencePriceUsd: 141.62,
    referenceChange24h: 2.34,
    referenceLiquidityUsd: 5_290_000,
    referenceVolume24hUsd: 3_410_000,
    referenceTopDex: "Raydium CLMM",
    referenceSparkline7d: [134.8, 136.2, 137.9, 136.5, 138.8, 139.9, 141.62],
  },
  {
    id: "tesla",
    rwaId: "tesla",
    coingeckoCoinId: "tesla-xstock",
    symbol: "TSLA",
    tokenSymbol: "TSLAx",
    name: "Tesla Inc.",
    shortName: "Tesla",
    category: "stock",
    issuer: "Backed xStocks",
    solanaMint: "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB",
    decimals: 8,
    accentColor: "#B91C1C",
    fallbackImageUrl: "/assets/tesla.svg",
    plainEnglishSummary:
      "Tokenized share tracking Tesla, focused on electric vehicles, batteries, and energy storage.",
    whyPeopleSaveInIt:
      "Higher price swings than index funds, so Fair Price checks matter even more before buying.",
    referencePriceUsd: 352.18,
    referenceChange24h: -0.87,
    referenceLiquidityUsd: 4_120_000,
    referenceVolume24hUsd: 2_870_000,
    referenceTopDex: "Meteora DLMM",
    referenceSparkline7d: [358.4, 356.1, 359.0, 355.2, 354.6, 353.4, 352.18],
  },
];

export function formatFiat(
  amountUsd: number,
  currency: CurrencyConfig,
  rateFromUsd?: number
): string {
  const rate = rateFromUsd ?? currency.fallbackRateFromUsd;
  const converted = amountUsd * rate;
  const abs = Math.abs(converted);
  const formatted = new Intl.NumberFormat(currency.locale, {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  }).format(abs);
  return `${converted < 0 ? "-" : ""}${currency.symbol}${formatted}`;
}

export function formatCompactUsd(amountUsd: number): string {
  if (amountUsd >= 1_000_000_000) {
    return `$${(amountUsd / 1_000_000_000).toFixed(2)}B`;
  }
  if (amountUsd >= 1_000_000) {
    return `$${(amountUsd / 1_000_000).toFixed(2)}M`;
  }
  if (amountUsd >= 1_000) {
    return `$${(amountUsd / 1_000).toFixed(1)}K`;
  }
  return `$${amountUsd.toFixed(0)}`;
}
