import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PocketVault — Real World Savings on Solana",
    short_name: "PocketVault",
    description:
      "Save in Gold, S&P 500, US Treasuries, and top tokenized stocks on Solana with live CoinGecko Fair Price checks.",
    start_url: "/",
    display: "standalone",
    background_color: "#0D0A09",
    theme_color: "#0D0A09",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
