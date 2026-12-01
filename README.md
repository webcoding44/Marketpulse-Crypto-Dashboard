<div align="center">

# 📈 MarketPulse

![logo](./marketpulse.png)

[![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![CoinGecko](https://img.shields.io/badge/CoinGecko_API-8DC63F?style=for-the-badge&logo=coingecko&logoColor=white)](https://www.coingecko.com/en/api)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

### A modern, fully dynamic cryptocurrency market dashboard

Track global market data, trending coins, DeFi, NFTs, exchanges and more, all in one sleek dark-themed interface.

</div>

---

## ✨ Overview

**MarketPulse** is a responsive crypto analytics dashboard built with **Next.js** and **Tailwind CSS**. It uses the **CoinGecko API** to deliver live market data, and **every section of the app is dynamic**: stats, charts, lists, and navigation are all driven by data.

The goal of this project is to showcase a production-style dashboard UI with clean architecture, smooth UX and real-world API integration.


## 🔥 Features

- 🌍 **Global Market Overview**: total market cap, 24h trading volume, BTC & ETH dominance with sparkline trends
- 🪙 **Top Coins Snapshot**: Bitcoin, Ethereum, Solana, BNB with live price and 24h change
- 📊 **Interactive Charts**: switch between chart types (Area and more) and timeframes (`24H` `7D` `30D` `90D` `1Y` `ALL`)
- 🍩 **Market Composition**: donut chart showing the share of each asset in total market cap
- 🧭 **Rich Navigation**
  - **Markets**: All Coins, Trending, Gainers & Losers, Categories
  - **Exchanges** and **Derivatives**
  - **DeFi & On-chain**: DeFi Overview, DEX Pools, Tokens
  - **NFT Explorer**
  - **Real World Assets**
- 🔎 **Global Search**: find coins, tokens, pools and exchanges quickly (`Ctrl + K`)
- 🌙 **Modern Dark UI**: gradient cards, glass-like panels, smooth transitions
- 📱 **Fully Responsive**: optimized for desktop, tablet and mobile
- ⚡ **Fast & Optimized**: powered by Next.js rendering and data fetching

---

## 🛠️ Tech Stack

| Category | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) |
| UI Library | [React](https://react.dev/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| Data Source | [CoinGecko API](https://www.coingecko.com/en/api) |
| Deployment | [Vercel](https://vercel.com/) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js `18+`
- npm / yarn / pnpm
- A CoinGecko API key (free Demo plan works)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/marketpulse.git

# 2. Go to the project folder
cd marketpulse

# 3. Install dependencies
npm install
```

### Environment Variables

Create a `.env.local` file in the root of the project:

```env
DATA_BASE_URL=

# S3-compatible storage. Generate a credential to fill in the key ID + secret.

AWS_ENDPOINT_URL_S3=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
DATABASE_URL=""
DATABASE_URL_UNPOOLED=""
NEON_BRANCH=
NEON_BRANCH_ID=
NEON_AUTH_BASE_URL=
NEON_AUTH_JWKS_URL=
NEON_FUNCTION_HOST_SUFFIX=

NEON_AUTH_COOKIE_SECRET=


COINGECKO_API_KEY=
NEXT_PUBLIC_COINGECKO_BASE_URL=
```

> 🔑 Get your free API key from the [CoinGecko Developer Dashboard](https://www.coingecko.com/en/developers/dashboard).

### Run the project

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

### Build for production

```bash
npm run build
npm start
```

---