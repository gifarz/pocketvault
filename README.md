<div align="center">

<img src="./src/app/icon.svg" alt="PocketVault Logo" width="84" height="84" />

# PocketVault

### Save in Gold, S&P 500, US Treasuries & Top Stocks on Solana — with Plain-English Fair Price Checks & Long-Tail Token Safety Powered by CoinGecko

<p>
  <a href="https://pocketvault-sol.pages.dev">
    <img src="https://img.shields.io/badge/Live%20App-pocketvault--sol.pages.dev-FF3B22?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Live App" />
  </a>
  <a href="https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data">
    <img src="https://img.shields.io/badge/Track-Long%20Tail%20Consumer%20Apps-16110F?style=for-the-badge" alt="Track" />
  </a>
  <a href="https://www.coingecko.com/en/api">
    <img src="https://img.shields.io/badge/Data-CoinGecko%20API-8DC63F?style=for-the-badge&logo=coingecko&logoColor=white" alt="CoinGecko API" />
  </a>
  <a href="https://solana.com">
    <img src="https://img.shields.io/badge/Solana-Mainnet%20%2B%20Devnet-9945FF?style=for-the-badge&logo=solana&logoColor=white" alt="Solana" />
  </a>
</p>

<p>
  <a href="https://pocketvault-sol.pages.dev/explore"><strong>Explore Assets</strong></a> ·
  <a href="https://pocketvault-sol.pages.dev/check"><strong>Check Any Token</strong></a> ·
  <a href="https://pocketvault-sol.pages.dev/simulator"><strong>Goal Simulator</strong></a> ·
  <a href="https://pocketvault-sol.pages.dev/vault"><strong>My Vault</strong></a> ·
  <a href="https://pocketvault-sol.pages.dev/gift"><strong>Gift Blink</strong></a>
</p>

</div>

---

## Live Resources & Endpoints

| Resource | Live Link |
| --- | --- |
| **Live Consumer App** | [https://pocketvault-sol.pages.dev](https://pocketvault-sol.pages.dev) |
| **Explore RWAs + Charts** | [https://pocketvault-sol.pages.dev/explore](https://pocketvault-sol.pages.dev/explore) |
| **Long-Tail Token Scanner** | [https://pocketvault-sol.pages.dev/check](https://pocketvault-sol.pages.dev/check) |
| **Live Markets API** | [https://pocketvault-sol.pages.dev/api/markets](https://pocketvault-sol.pages.dev/api/markets) |
| **Live Token Safety API** | [https://pocketvault-sol.pages.dev/api/check?q=JUP](https://pocketvault-sol.pages.dev/api/check?q=JUP) |
| **Solana Actions Discovery** | [https://pocketvault-sol.pages.dev/actions.json](https://pocketvault-sol.pages.dev/actions.json) |
| **Solana Blink Endpoint** | [https://pocketvault-sol.pages.dev/api/actions/gift/gold](https://pocketvault-sol.pages.dev/api/actions/gift/gold) |
| **Demo Video (3 min)** | `<Add YouTube / Loom / X video link>` |

---

## Why PocketVault?

**The Problem:** Everyday users understand **Gold**, the **S&P 500**, **US Treasuries**, **Apple**, **NVIDIA**, and **Tesla** far better than complex DeFi terminals. Tokenized real-world assets (RWAs) and millions of long-tail tokens now trade natively on Solana, yet beginners face three invisible traps:
1. **Hidden DEX Premiums & Thin Liquidity:** A tokenized stock or long-tail token can trade 2%–5% above its real market price or sit in a dangerously thin pool.
2. **Intimidating Multi-Tab Terminals:** Raw pool addresses, slippage curves, and contract hashes scare away everyday savers.
3. **Idle Long-Tail Wallet Dust:** Users collect random SPL tokens and airdrops that sit idle instead of compounding in real-world assets.

**The Solution:** PocketVault hides all CoinGecko onchain & RWA data processing behind **five calm, focused consumer pages**:

| Page | Consumer Experience | CoinGecko & Solana Powering It |
| --- | --- | --- |
| **`/explore` & `/explore/[assetId]`** | Browse Gold, S&P 500, Treasuries, and top stocks with **Fair Price Check** badges, interactive **7D–1Y charts**, and **1-tap USDC / SOL / Wallet-Token (Dust)** swaps | CoinGecko RWA Markets + Onchain Pools + Historical Charts + Jupiter v1 Swap + Devnet Memo Receipts |
| **`/check`** | Paste **any** Solana mint address or symbol to get a **0–100 plain-English Safety Scorecard**, 24h Buy vs. Sell pressure bar, pool age, GT Trust Score, and top DEX pools | CoinGecko Onchain API (`/tokens`, `/info`, `/search/pools`) with automatic edge fallback |
| **`/simulator`** | Backtest a weekly savings habit (3m / 6m / 1y) in your local currency and turn any projection into an active goal | CoinGecko Historical Market Charts + Multi-Fiat FX (`USD`, `EUR`, `GBP`, `IDR`, `PHP`, `SGD`, `MYR`, `NGN`) |
| **`/vault`** | View live **Solana SPL + Token-2022** balances, Practice Vault deposits, **Fair-Price Watchlist** entry alerts, and export a **1200×630 PNG Savings Milestone Card** | Live Solana RPC reads + CoinGecko FX + HTML5 Canvas PNG export |
| **`/gift`** | Generate a spec-compliant **Solana Blink** URL and scannable QR code so friends can gift Gold or Apple shares straight from X or Telegram | Solana Actions (`/actions.json`, `/api/actions/gift/[assetId]`) enriched with live CoinGecko pricing |

---

## 30-Second Judge Verification Guide

1. **Inspect Live CoinGecko Fair Price Checks (`/explore`):** Open `/explore` — switch your local currency in the top bar (`IDR`, `EUR`, `GBP`, `PHP`, etc.) and click **Chart** on any asset (e.g. `/explore/gold`) to scrub the interactive 7D–1Y chart and inspect the live Fair Price math proof.
2. **Scan Any Long-Tail Solana Token (`/check`):** Open `/check`, click any quick pill (`JUP`, `BONK`, `WIF`, `PAXG`, `SPYx`) or paste any Solana mint address to see the animated safety ring, buy/sell pressure bar, and Solana DEX pool breakdown.
3. **Test Zero-Cost Onchain Execution (Devnet):** Toggle **Devnet** in the navbar, connect Phantom or Solflare, click **Save** on any asset, tap **Get 1 Devnet SOL**, and sign a real Solana Devnet transaction — then open the live `solscan.io/tx/...?cluster=devnet` receipt.
4. **Test Dust-to-RWA or Practice Vault:** Inside the **Save** drawer, switch to **Wallet Token** (Mainnet) to convert idle SPL tokens into Gold/S&P 500 via Jupiter, or tap **Try in Practice Vault** without a wallet and inspect `/vault`.
5. **Watchlist, Shareable Card & Solana Blink (`/vault` & `/gift`):** Set a Fair-Price Watch Alert and click **Share Vault Card** in `/vault` to download a branded 1200×630 PNG card, or create a custom QR Blink in `/gift`.

---

## System Architecture

```mermaid
flowchart LR
  U["Consumer Browser<br/>(5 Focused Pages + Zero Jargon)"] -->|Markets, Charts & Token Checks| EDGE["Cloudflare Pages Functions<br/>/ Next.js Route Handlers"]
  EDGE -->|RWA Markets, Pools, FX, Charts & Onchain Info| CG["CoinGecko API<br/>(Analyst Pro / Onchain)"]
  U -->|Wallet Standard| W["Solana Wallet<br/>(Phantom / Solflare / Backpack)"]
  W -->|Mainnet USDC / SOL / Any SPL Dust| JUP["Jupiter Swap API<br/>(/api/jupiter/quote & swap)"]
  W -->|Devnet Free Test Receipt| DEV["Solana Devnet<br/>(SOL + Memo Program)"]
  U -->|Shareable Blink & QR| BLINK["Solana Actions<br/>(/actions.json & /api/actions/gift)"]
```

---

## How CoinGecko API is Used

All CoinGecko calls run **server side** inside Cloudflare Pages Functions / Next.js Route Handlers with caching. API keys are **never** exposed to the client.

| Endpoint | Plan Support | Exact Role in PocketVault |
| --- | --- | --- |
| `GET /rwas/markets` | Analyst / Pro | Reference RWA market prices, 24h changes, 7d sparklines, official asset logos, and issuer metadata. |
| `GET /onchain/networks/solana/tokens/{address}` & `/pools` & `/info` | Analyst / Pro (+ GeckoTerminal mirror) | Live Solana DEX pool prices (Raydium, Orca, Meteora), USD liquidity depth, 24h buys/sells, pool age, and GT Trust Score powering both **Fair Price Checks** and **`/check`**. |
| `GET /onchain/networks/solana/tokens/multi/{addresses}` | Analyst / Pro (+ GeckoTerminal mirror) | Live USD pricing for connected wallet SPL tokens powering the **Dust-to-RWA Converter**. |
| `GET /simple/price` | All Plans | Live multi-fiat FX rates (`USD`, `EUR`, `GBP`, `IDR`, `PHP`, `SGD`, `MYR`, `NGN`) and live `SOL/USD` rate. |
| `GET /rwas/{id}/market_chart` & `GET /coins/{id}/market_chart` | Analyst / Pro & Public | 7d, 30d, 90d, 180d, and 365d historical price series powering **`/explore/[assetId]`** charts and the weekly DCA **`/simulator`**. |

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
npm ci --legacy-peer-deps

# 2. Configure environment (optional — works out of the box without keys)
cp .env.example .env.local
# Add COINGECKO_API_KEY for Analyst/Pro endpoints (/rwas/markets, higher RPM)

# 3. Start locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Deploy to Cloudflare Pages
```bash
npm run build:pages
npx wrangler pages deploy out --project-name pocketvault-sol --branch main
```

---

## Project Structure

```text
├── functions/                           # Cloudflare Pages Edge Functions
│   ├── actions.json.ts                  # Solana Actions discovery
│   └── api/
│       ├── markets.ts                   # CoinGecko RWA + Solana pools + FX
│       ├── check.ts                     # Long-Tail Solana token safety scanner
│       ├── token-prices.ts              # Multi-mint SPL pricing for Dust-to-RWA
│       ├── history/[assetId].ts         # Historical price series
│       ├── jupiter/quote.ts & swap.ts   # Jupiter v1 swap routing (USDC/SOL/Any SPL)
│       └── actions/gift/[assetId].ts    # Solana Blink gift endpoint
└── src/
    ├── app/
    │   ├── page.tsx                     # Home overview + WebApplication & FAQPage JSON-LD
    │   ├── explore/page.tsx             # Live RWA catalog + Fair Price Checks
    │   ├── explore/[assetId]/page.tsx   # Interactive 7D–1Y chart + Fair Price Math Proof
    │   ├── check/page.tsx               # Long-Tail Solana Token Safety Scanner
    │   ├── simulator/page.tsx           # Weekly DCA Goal Simulator
    │   ├── vault/page.tsx               # My Vault + Fair-Price Watchlist + PNG Card
    │   ├── gift/page.tsx                # Gift a Share (Solana Blinks + QR)
    │   ├── layout.tsx                   # SEO metadata + AppStateProvider + PocketVaultShell
    │   ├── icon.svg / apple-icon.tsx    # Redesigned PocketVault emblem icons
    │   └── opengraph-image.tsx          # Dynamic 1200x630 OpenGraph preview card
    ├── components/                      # PocketVaultShell, HomeOverview, ExplorePageClient, AssetDetailClient, TokenCheckerClient, SaveAssetModal, ShareVaultCardModal, GoalSimulator, MyVaultSection, GiftBlinkSection
    └── lib/                             # app-state-context.tsx, coingecko.ts, token-checker.ts, rwa-catalog.ts, network-context.tsx, vault-storage.ts
```

---

## Attribution

Market prices, RWA data, historical charts, asset imagery, and Solana onchain liquidity are powered by **[CoinGecko API](https://www.coingecko.com/en/api)**, attributed in accordance with the [CoinGecko Attribution Guide](https://brand.coingecko.com/resources/attribution-guide).
