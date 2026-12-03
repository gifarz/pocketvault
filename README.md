# PocketVault

> **Save in Gold, S&P 500, US Treasuries, and top tokenized stocks directly from your Solana wallet — with plain English Fair Price Checks powered by CoinGecko.**

[![Track](https://img.shields.io/badge/Track-Long%20Tail%3A%20Consumer%20Apps-FF3B22?style=flat-square)](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data)
[![Data](https://img.shields.io/badge/Data-CoinGecko%20API-8DC63F?style=flat-square)](https://www.coingecko.com/en/api)
[![Network](https://img.shields.io/badge/Solana-Mainnet%20%2B%20Devnet-9945FF?style=flat-square)](https://solana.com)
[![Stack](https://img.shields.io/badge/Next.js-16%20App%20Router-111111?style=flat-square)](https://nextjs.org)

| Resource | Link |
| --- | --- |
| **Live App** | [https://coingecko-pocketvault.pages.dev](https://coingecko-pocketvault.pages.dev) |
| **Demo Video (3 min)** | `<Add YouTube / Loom / X video link>` |
| **Solana Actions Discovery** | [https://coingecko-pocketvault.pages.dev/actions.json](https://coingecko-pocketvault.pages.dev/actions.json) |
| **Live Markets API** | [https://coingecko-pocketvault.pages.dev/api/markets](https://coingecko-pocketvault.pages.dev/api/markets) |
| **Solana Blink Endpoint** | [https://coingecko-pocketvault.pages.dev/api/actions/gift/gold](https://coingecko-pocketvault.pages.dev/api/actions/gift/gold) |

---

## Executive Summary (For Judges & Evaluators)

**Problem:** Everyday users understand **Gold**, the **S&P 500**, **US Treasuries**, **Apple**, **NVIDIA**, and **Tesla** far better than memecoins. Tokenized real world assets (RWAs) now trade natively on Solana, but beginners run into two invisible traps:
1. **Hidden DEX premiums & thin liquidity:** A tokenized stock can trade 2%–4% above its real Wall Street price onchain.
2. **Jargon & fake copycat mints:** Multi-tab DeFi terminals intimidate first-time users and expose them to lookalike tokens.

**Solution:** PocketVault hides all onchain and market data complexity behind a calm consumer savings interface:
- **Plain English Fair Price Check:** Compares live Solana DEX pool prices against CoinGecko RWA reference prices and pool USD liquidity before every deposit.
- **Local Currency First:** Instant live FX across **8 fiat currencies** (`USD`, `EUR`, `GBP`, `IDR`, `PHP`, `SGD`, `MYR`, `NGN`).
- **Real Solana Execution (Mainnet + Devnet):** One-tap Jupiter swaps on **Mainnet**, plus a **Devnet** mode with 1-click free Devnet SOL airdrop and real Solscan Devnet Memo receipts so judges can test end-to-end signing in 15 seconds with zero real funds.
- **Weekly Goal Simulator:** Backtests a weekly savings habit using real CoinGecko historical market charts.
- **Gift a Share (Solana Blinks):** Spec-compliant Solana Actions + scannable QR codes to gift Gold or stock shares straight from X or Telegram.

---

## 30-Second Judge Verification Guide

1. **Inspect Live CoinGecko Fair Price Checks:** Open `/` (or `GET /api/markets`) — every asset card displays its live price in your selected local currency, 7-day sparkline, and a **Fair Price Check** badge (`Fair price` / `Slight premium` / `Thin liquidity`) with exact spread % and Solana pool depth.
2. **Test Zero-Cost Onchain Execution (Devnet):** Toggle **Devnet** in the top navigation bar, connect Phantom/Solflare, click **Save** on any asset, tap **Get 1 Devnet SOL**, and sign a real Solana Devnet transaction — then open the live `solscan.io/tx/...?cluster=devnet` receipt.
3. **Test Without a Wallet (Practice Vault):** Click **Save** on any asset and tap **Try in Practice Vault** to record a deposit and watch **My Vault** and your savings goal progress bars update live.
4. **Run the Weekly Goal Simulator:** Scroll to **What if you saved every week**, pick Gold or S&P 500, drag the weekly deposit slider, and click **Start this weekly goal**.
5. **Inspect Solana Actions / Blinks:** Open `/actions.json` or `/api/actions/gift/gold` to verify live CoinGecko-enriched Solana Blink metadata, or generate a custom QR code in **Gift a share**.

---

## System Architecture

```mermaid
flowchart LR
  U["Consumer Browser<br/>(Zero Jargon UI)"] -->|GET /api/markets & /api/history| API["Next.js Server Routes"]
  API -->|RWA Markets, Pools, FX, Charts| CG["CoinGecko API<br/>(Analyst Pro / Public)"]
  U -->|Wallet Standard| W["Solana Wallet<br/>(Phantom / Solflare)"]
  W -->|Mainnet Swap| JUP["Jupiter Swap API<br/>(/api/jupiter/quote & swap)"]
  W -->|Devnet Test Receipt| DEV["Solana Devnet<br/>(SOL + Memo Program)"]
  U -->|Shareable Blink & QR| BLINK["Solana Actions<br/>(/actions.json & /api/actions/gift)"]
```

---

## How CoinGecko API is Used

All CoinGecko calls run **server side** inside Next.js Route Handlers with in-memory TTL caching (60s for live markets, 5m for historical charts). API keys are **never** exposed to the client.

| Endpoint | Plan Support | Exact Role in PocketVault |
| --- | --- | --- |
| `GET /rwas/markets` | Analyst / Pro | Reference RWA market prices, 24h changes, 7d sparklines, official asset logos, and issuer metadata. |
| `GET /onchain/networks/solana/tokens/{address}/pools` | Analyst / Pro (+ GeckoTerminal mirror fallback) | Live Solana DEX pool prices (Raydium, Orca, Meteora), total USD liquidity depth, 24h volume, and pool count powering the **Fair Price Check**. |
| `GET /simple/token_price/solana` | All Plans | Direct Solana token price cross-check by verified mint address. |
| `GET /coins/markets` | All Plans | Official CoinGecko asset imagery and 7d sparklines across all curated RWAs. |
| `GET /simple/price` | All Plans | Live multi-fiat FX rates (`USD`, `EUR`, `GBP`, `IDR`, `PHP`, `SGD`, `MYR`, `NGN`) and live `SOL/USD` rate. |
| `GET /rwas/{id}/market_chart` & `GET /coins/{id}/market_chart` | Analyst / Pro & Public | 90d, 180d, and 365d historical price series powering the weekly DCA **Goal Simulator**. |

**Fair Price Verdict Logic (`src/lib/coingecko.ts`):**
- **Fair price:** `|onchain_price - reference_price| <= 0.75%` and Solana pool depth `>= $100,000`
- **Slight premium:** spread `0.75% – 2.5%` or pool depth `$25,000 – $100,000`
- **Thin liquidity / Wide spread:** spread `> 2.5%` or pool depth `< $25,000`

---

## How Solana is Used

| Capability | Implementation | Files |
| --- | --- | --- |
| **Wallet Standard & Network Switcher** | `@solana/wallet-adapter-react` with dynamic **Mainnet** ↔ **Devnet** RPC switching | `src/components/SolanaProvider.tsx`, `src/lib/network-context.tsx` |
| **Mainnet One-Tap RWA Swaps** | Jupiter v1 Quote + `VersionedTransaction` swap builder (`USDC` or `SOL` → verified RWA mint) | `src/app/api/jupiter/quote/route.ts`, `src/app/api/jupiter/swap/route.ts` |
| **Devnet Free Onchain Testing** | 1-click Devnet SOL airdrop + real Devnet SOL transfer & Solana Memo Program receipt with Solscan Devnet link | `src/components/SaveAssetModal.tsx` |
| **Live SPL + Token-2022 Balances** | Reads both `Tokenkeg...` and `TokenzQd...` token accounts from Solana RPC in **My Vault** | `src/components/MyVaultSection.tsx` |
| **Solana Actions & Blinks** | Spec-compliant `/actions.json` + `/api/actions/gift/[assetId]` (`GET` metadata + `POST` serialized tx) + QR generator | `src/app/actions.json/route.ts`, `src/app/api/actions/gift/[assetId]/route.ts` |

### Verified Solana Mainnet RWA Mints Tracked
| Asset | Symbol | Issuer | Verified Solana Mint |
| --- | --- | --- | --- |
| S&P 500 Index | `SPYx` | Backed xStocks | `XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W` |
| Physical Gold | `PAXG` | Paxos | `5GgRAEmv8ZxF2PR5hY72Qs5x1bnQ6UK2RbTPoqJ3wSwW` |
| US Treasury Yield | `USDY` | Ondo Finance | `A1KLoBrKBde8Ty9qtNQUtq3C2ortoC3u7twggz7sEto6` |
| Apple Inc. | `AAPLx` | Backed xStocks | `XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp` |
| NVIDIA Corp. | `NVDAx` | Backed xStocks | `Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh` |
| Tesla Inc. | `TSLAx` | Backed xStocks | `XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB` |

---

## Local Setup (Run in 60 Seconds)

```bash
# 1. Clone and install
git clone https://github.com/gifarz/pocketvault.git
cd pocketvault
npm install

# 2. Configure environment (optional — works out of the box on CoinGecko Public API)
cp .env.example .env.local
# Add COINGECKO_API_KEY for Analyst/Pro endpoints (/rwas/markets, higher RPM)

# 3. Start locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables (`.env.example`)
| Variable | Required | Description |
| --- | --- | --- |
| `COINGECKO_API_KEY` | Optional (Recommended) | CoinGecko Analyst / Pro API key (`x-cg-pro-api-key`) |
| `COINGECKO_DEMO_API_KEY` | Optional | CoinGecko Demo API key fallback |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Optional | Solana Mainnet RPC (defaults to `https://api.mainnet-beta.solana.com`) |
| `NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL` | Optional | Solana Devnet RPC (defaults to `https://api.devnet.solana.com`) |
| `NEXT_PUBLIC_APP_URL` | Optional | Public origin for OpenGraph metadata and Solana Actions |

> **Security:** `.env*` is gitignored (with `!.env.example` allowed). Never commit real API keys.

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                         # Server-rendered home + WebApplication & FAQPage JSON-LD
│   ├── layout.tsx                       # SEO metadata, self-hosted Geist & Instrument Serif fonts
│   ├── icon.svg / apple-icon.tsx        # Branded PocketVault favicon & Apple Touch Icon
│   ├── opengraph-image.tsx              # Dynamic 1200x630 OpenGraph preview card
│   ├── robots.ts / sitemap.ts / manifest.ts
│   ├── actions.json/route.ts            # Solana Actions discovery
│   └── api/
│       ├── markets/route.ts             # CoinGecko RWA + Solana pools + multi-fiat FX
│       ├── history/[assetId]/route.ts   # CoinGecko historical price series
│       ├── jupiter/quote & swap/        # Solana Mainnet Jupiter swap routing
│       └── actions/gift/[assetId]/      # Solana Blink gift endpoint (Mainnet + Devnet)
├── components/                          # PocketVaultApp, SaveAssetModal, GoalSimulator, MyVaultSection, GiftBlinkSection
└── lib/                                 # coingecko.ts, rwa-catalog.ts, network-context.tsx, vault-storage.ts
```

---

## Screenshots & Demo

> *Add 2–4 screenshots or GIFs here before final submission:*
> 1. Peakline Redshift hero + Live RWA cards with CoinGecko Fair Price badges
> 2. 1-Tap Save Drawer (Mainnet Jupiter quote + Devnet 1-click airdrop & Solscan receipt)
> 3. Weekly Goal Simulator + My Vault onchain SPL balances
> 4. Gift a Share Solana Blink card & QR code

---

## Attribution

Market prices, RWA data, historical charts, asset imagery, and Solana onchain liquidity are powered by **[CoinGecko API](https://www.coingecko.com/en/api)**, attributed in accordance with the [CoinGecko Attribution Guide](https://brand.coingecko.com/resources/attribution-guide).
