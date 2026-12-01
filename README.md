<div align="center">

<img src="./public/screenshots/overview.png" alt="MarketPulse Dashboard" width="100%" />

# 📈 MarketPulse

### A modern, fully dynamic cryptocurrency market dashboard

Track global market data, trending coins, DeFi, NFTs, exchanges and more, all in one sleek dark-themed interface.

[![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![CoinGecko](https://img.shields.io/badge/CoinGecko_API-8DC63F?style=for-the-badge&logo=coingecko&logoColor=white)](https://www.coingecko.com/en/api)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

[🚀 Live Demo](https://your-demo-link.vercel.app) · [🐛 Report Bug](https://github.com/your-username/marketpulse/issues) · [✨ Request Feature](https://github.com/your-username/marketpulse/issues)

</div>

---

## ✨ Overview

**MarketPulse** is a responsive crypto analytics dashboard built with **Next.js** and **Tailwind CSS**. It uses the **CoinGecko API** to deliver live market data, and **every section of the app is dynamic**: stats, charts, lists, and navigation are all driven by data.

The goal of this project is to showcase a production-style dashboard UI with clean architecture, smooth UX and real-world API integration.

---

## 🖼️ Preview

| Market Overview | Global Market Cap Chart |
| :---: | :---: |
| ![Overview](./public/screenshots/overview.png) | ![Chart](./public/screenshots/chart.png) |

---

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
COINGECKO_API_KEY=your_api_key_here
NEXT_PUBLIC_COINGECKO_BASE_URL=https://api.coingecko.com/api/v3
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

## 📁 Project Structure

```bash
marketpulse/
├── app/                # Routes & pages (Next.js App Router)
├── components/         # Reusable UI components (cards, charts, sidebar...)
├── lib/                # API helpers & utilities
├── public/             # Static assets & screenshots
├── styles/             # Global styles
└── ...
```

> Update this section to match your actual folder structure.

---

## 🗺️ Roadmap

- [ ] Watchlist & favorites
- [ ] Light / Dark theme toggle
- [ ] Portfolio tracker
- [ ] Price alerts
- [ ] Multi-currency support
- [ ] Multi-language support (i18n)

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m "Add amazing feature"`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

## 🙌 Acknowledgements

- [CoinGecko](https://www.coingecko.com/) for the market data API
- [Next.js](https://nextjs.org/) & [Tailwind CSS](https://tailwindcss.com/)
- [Shields.io](https://shields.io/) for badges

---

<div align="center">

### 👨‍💻 Author

**Your Name**

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/your-username)
[![Portfolio](https://img.shields.io/badge/Portfolio-6366F1?style=for-the-badge&logo=vercel&logoColor=white)](https://your-portfolio.com)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:your-email@gmail.com)

⭐ If you like this project, give it a star!

</div>