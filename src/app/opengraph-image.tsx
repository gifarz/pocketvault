import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const alt =
  "PocketVault — Save in Gold, S&P 500, and top stocks on Solana with CoinGecko Fair Price checks";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 88%, rgba(255,59,34,0.42) 0%, rgba(168,109,67,0.18) 38%, #0D0A09 75%)",
          color: "#FFFFFF",
          padding: "56px 72px",
          position: "relative",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Vertical Redshift Light Beam */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: 4,
            height: 200,
            background:
              "linear-gradient(180deg, rgba(255,59,34,0) 0%, rgba(255,107,74,0.9) 65%, #FF3B22 100%)",
          }}
        />

        {/* Brand Pill with Vault Emblem */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 24px 10px 14px",
            borderRadius: 999,
            background: "rgba(22, 17, 15, 0.82)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            fontFamily: "sans-serif",
            fontSize: 18,
            color: "#F4EFEA",
            marginBottom: 28,
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              border: "2px solid #E6C3A0",
              background: "#120D0B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                background: "#FF3B22",
              }}
            />
          </div>
          <span>PocketVault · Powered by CoinGecko API & Solana</span>
        </div>

        {/* Hero Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            fontSize: 72,
            lineHeight: 1.06,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
            maxWidth: 960,
          }}
        >
          <span>Save in Gold, S&P 500,</span>
          <span>and top stocks on Solana</span>
        </div>

        {/* Subtitle */}
        <div
          style={{
            marginTop: 26,
            fontFamily: "sans-serif",
            fontSize: 24,
            lineHeight: 1.45,
            color: "rgba(244, 239, 234, 0.78)",
            textAlign: "center",
            maxWidth: 760,
          }}
        >
          Live Fair Price Checks against real market prices and Solana pool
          liquidity — zero jargon, local fiat ready.
        </div>
      </div>
    ),
    { ...size }
  );
}
