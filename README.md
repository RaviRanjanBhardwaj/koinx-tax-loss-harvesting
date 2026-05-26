# KoinX - Tax Loss Harvesting Dashboard

A modern, responsive cryptocurrency **Tax Loss Harvesting Dashboard** built with React and Vite. This application helps users identify unrealized losses in their crypto portfolio to offset capital gains and reduce tax liability.

![KoinX Tax Loss Harvesting](https://img.shields.io/badge/KoinX-Tax%20Loss%20Harvesting-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite)

## 🚀 Live Demo

> [Deployed on Vercel/Netlify — Link Here]

## ✨ Features

- **📊 Capital Gains Overview** — Real-time summary of Short-Term (STCG) and Long-Term (LTCG) capital gains with pre-tax and post-tax comparisons
- **💰 Portfolio Holdings Table** — Sortable table displaying all crypto assets with current price, average buy price, quantity, current value, and unrealized P&L
- **🌾 Harvesting Opportunities** — Automatically identifies assets with unrealized losses and calculates estimated tax savings for each
- **🔄 Live Crypto Prices** — Fetches real-time prices from CoinGecko API with automatic refresh every 60 seconds
- **🌙 Dark/Light Theme** — Toggle between premium dark and clean light themes
- **📱 Fully Responsive** — Optimized for mobile, tablet, and desktop screens
- **⚡ Performance** — Built with Vite for lightning-fast HMR and optimized builds

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **React 19** | UI Components & State Management |
| **Vite 6** | Build tool & Dev Server |
| **Vanilla CSS** | Custom design system with CSS variables |
| **CoinGecko API** | Live cryptocurrency price data |
| **JavaScript (ES6+)** | Application logic & tax calculations |

## 📁 Project Structure

```
koinx-tax-loss-harvesting/
├── public/
│   └── favicon.svg
├── src/
│   ├── data/
│   │   └── mockHoldings.js      # Mock portfolio data
│   ├── hooks/
│   │   └── useCryptoPrices.js   # Custom hook for live prices
│   ├── utils/
│   │   └── calculations.js      # Tax calculation utilities
│   ├── App.jsx                   # Main application component
│   ├── App.css                   # Component styles
│   ├── index.css                 # Design system & global styles
│   └── main.jsx                  # React entry point
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9

### Installation

```bash
# Clone the repository
git clone https://github.com/RaviRanjanBhardwaj/koinx-tax-loss-harvesting.git

# Navigate to project directory
cd koinx-tax-loss-harvesting

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 📊 How It Works

### Tax Loss Harvesting Strategy

1. **Identify Unrealized Losses** — The app scans your portfolio for assets currently valued below their purchase price
2. **Calculate Tax Impact** — Estimates how much tax you can save by selling those assets to realize the losses
3. **Offset Capital Gains** — Realized losses can be used to offset capital gains from profitable trades, reducing overall tax liability

### Calculations

- **Unrealized P&L** = (Current Price - Avg. Buy Price) × Quantity
- **Tax on Gains** = Capital Gain × Tax Rate (30% for India + 4% cess)
- **Tax Savings** = Tax that would be saved by harvesting all unrealized losses

### Data Sources

- **Portfolio Data:** Mock holdings data simulating a real portfolio with 12 crypto assets
- **Live Prices:** CoinGecko free API (auto-refreshes every 60 seconds)
- **Fallback:** Cached prices are used if the API is temporarily unavailable

## 🎨 Design

- Premium dark theme with gradient accents
- Glassmorphism header with backdrop blur
- Smooth animations and micro-interactions
- Color-coded P&L indicators (green = profit, red = loss)
- Responsive grid layout with mobile-first approach
- Custom CSS design system with CSS variables for theming

## 👨‍💻 Author

**Ravi Ranjan Bhardwaj**

- GitHub: [@RaviRanjanBhardwaj](https://github.com/RaviRanjanBhardwaj)

## 📄 License

This project is built as an assignment for [KoinX](https://koinx.com).
