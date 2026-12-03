# PocketVault

**Save in Gold, S&P 500, US Treasuries, and top stocks directly from your Solana wallet — with plain English Fair Price checks powered by CoinGecko.**

Built for the **Long Tail: Consumer Apps with CoinGecko Data** track (CoinGecko API × Superteam Solana Hackathon).

---

## Why PocketVault?

Everyday people understand **Gold**, the **S&P 500**, **US Treasuries**, **Apple**, **NVIDIA**, and **Tesla** far better than memecoins. Tokenized real world assets (RWAs) now trade natively on Solana — but beginners face two hidden traps:

1. **Overpaying on thin DEX pools:** A tokenized stock can trade 2% to 4% above its real Wall Street reference price onchain.
2. **Intimidating DeFi interfaces:** Complex multi-tab charts, unfamiliar tickers, and copycat fake token mints.

**PocketVault hides all the complexity behind a calm consumer savings interface:**
- **Plain English Fair Price Check:** Compares real market reference prices against live Solana DEX pool prices and liquidity depth before you deposit.
- **Local Currency First:** View prices, weekly goals, and savings balances in USD, EUR, GBP, IDR, PHP, SGD, MYR, or NGN.
- **One Tap Save on Solana (or Practice Vault):** Swap USDC or SOL into verified Solana RWA mints via Jupiter, or test risk free in Practice Vault with zero funds required.
- **Weekly Goal Simulator:** Backtest a calm weekly savings habit using real CoinGecko historical prices.
- **Gift a Share (Solana Blinks):** Generate a shareable Solana Action / Blink link and QR code so friends can gift Gold or stock shares straight from X, Telegram, or any Blink wallet.

---

## How CoinGecko API is used

PocketVault uses the **CoinGecko API** as the core engine driving every consumer decision in the app (supporting the Hackathon **Analyst / Pro API** via `COINGECKO_API_KEY`, with automatic fallback to CoinGecko Public/Demo API):

| CoinGecko Endpoint | How PocketVault Uses It |
| --- | --- |
| `GET /rwas/markets` | Fetches live RWA reference market prices, 24h changes, 7d sparklines, and issuer metadata for tokenized stocks, ETFs, gold, and treasuries. |
| `GET /onchain/networks/solana/tokens/{address}/pools` | Inspects live Solana DEX pools (Raydium, Orca, Meteora) for each verified RWA mint to compute total USD liquidity depth, 24h volume, and the **Fair Price Check** spread against the reference asset price. |
| `GET /simple/token_price/solana` | Cross checks live Solana token prices directly by mint address. |
| `GET /simple/price` | Powers live multi fiat FX conversion across 8 everyday currencies (`USD`, `EUR`, `GBP`, `IDR`, `PHP`, `SGD`, `MYR`, `NGN`) plus live `SOL/USD` pricing. |
| `GET /rwas/{id}/market_chart` & `GET /coins/{id}/market_chart` | Supplies historical price series (90d, 180d, 365d) to power the interactive **"What if you saved every week?"** Goal Simulator. |

All CoinGecko data is fetched server side inside Next.js Route Handlers with short in-memory caching so API keys are never exposed to the browser. CoinGecko attribution is displayed across the app and footer following the [CoinGecko Attribution Guide](https://brand.coingecko.com/resources/attribution-guide).

---

## How Solana is used

- **Mainnet + Devnet Switcher:** Built with `@solana/wallet-adapter-react` (Solana Wallet Standard supporting Phantom, Solflare, Backpack) and live RPC switching between **Solana Mainnet** and **Solana Devnet**.
- **One Tap Swaps on Mainnet via Jupiter:** Fetches live swap quotes (`/api/jupiter/quote`) and builds serialized `VersionedTransaction` payloads (`/api/jupiter/swap`) signed directly in the user's Solana wallet.
- **Free Onchain Testing on Devnet:** Includes a 1-click **Get 1 Devnet SOL** faucet button and signs real Solana Devnet transactions (SOL + Solana Memo Program recording the exact CoinGecko Fair Price & RWA allocation) with clickable `solscan.io/tx/...?cluster=devnet` receipts.
- **Live Onchain Balance Reading:** Queries both SPL Token (`Tokenkeg...`) and Token-2022 (`TokenzQd...`) accounts directly from Solana RPC to value a user's real RWA holdings in **My Vault**.
- **Verified Solana RWA Mints:** Uses verified official Solana mint addresses (`SPYx`, `PAXG`, `USDY`, `AAPLx`, `NVDAx`, `TSLAx`) with direct Solscan links to protect beginners from fake copycat tokens.
- **Spec-Compliant Solana Actions & Blinks:** Exposes `/actions.json` and `/api/actions/gift/[assetId]` (`GET` metadata with live CoinGecko price & Fair Price verdict + `POST` serialized Solana transfer and Memo transaction on Mainnet or Devnet) plus scannable QR codes.

---

## Quick Start (Run Locally)

### 1. Clone and install

```bash
git clone <your-repo-url>
cd coingecko-pocketvault
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Add your CoinGecko Hackathon Analyst API key (optional — the app also runs on CoinGecko's public API out of the box):

```env
COINGECKO_API_KEY=your_coingecko_analyst_api_key
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Security Note:** Never commit `.env.local` or real API keys to git.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Screenshots & Demo

> Add 2–4 screenshots or GIFs here before submitting to Superteam Earn:
> 1. Hero + Live RWA Cards with Fair Price Check badges
> 2. 1-Tap Save Drawer with CoinGecko Market Ref vs Solana Pool Depth
> 3. Weekly Goal Simulator chart + My Vault
> 4. Gift a Share Solana Blink card & QR code

- **Demo Video (3 min):** `<Add YouTube / Loom / X video link>`
- **Live App URL:** `<Add Vercel / Cloudflare deployment URL>`

---

## Attribution

Market data, RWA pricing, historical charts, and Solana onchain liquidity provided by **[CoinGecko API](https://www.coingecko.com/en/api)**.
