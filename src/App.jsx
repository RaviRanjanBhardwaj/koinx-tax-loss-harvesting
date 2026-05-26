import { useState, useMemo } from "react";
import "./App.css";
import { mockHoldings, realizedGains } from "./data/mockHoldings";
import { useCryptoPrices } from "./hooks/useCryptoPrices";
import {
  calculateUnrealizedPnL,
  calculateCapitalGainsSummary,
  formatCurrency,
  formatPercentage,
  getHarvestingOpportunities,
  calculateTax,
} from "./utils/calculations";

function App() {
  const [theme, setTheme] = useState("dark");
  const [sortConfig, setSortConfig] = useState({
    key: "pnl",
    direction: "asc",
  });

  // Get coin IDs for API call
  const coinIds = useMemo(() => mockHoldings.map((h) => h.id), []);
  const { prices, loading, error } = useCryptoPrices(coinIds);

  // Toggle theme
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  // Calculate summary
  const summary = useMemo(() => {
    if (!prices || Object.keys(prices).length === 0) return null;
    return calculateCapitalGainsSummary(mockHoldings, prices, realizedGains);
  }, [prices]);

  // Calculate enriched holdings with P&L
  const enrichedHoldings = useMemo(() => {
    if (!prices || Object.keys(prices).length === 0) return [];
    return mockHoldings.map((holding) => {
      const currentPrice = prices[holding.id]?.usd || holding.avgBuyPrice;
      const change24h = prices[holding.id]?.usd_24h_change || 0;
      const pnlData = calculateUnrealizedPnL(holding, currentPrice);
      return { ...holding, currentPrice, change24h, ...pnlData };
    });
  }, [prices]);

  // Sort holdings
  const sortedHoldings = useMemo(() => {
    const sorted = [...enrichedHoldings];
    sorted.sort((a, b) => {
      let aVal, bVal;
      switch (sortConfig.key) {
        case "coin":
          aVal = a.coin;
          bVal = b.coin;
          return sortConfig.direction === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        case "price":
          aVal = a.currentPrice;
          bVal = b.currentPrice;
          break;
        case "holdings":
          aVal = a.currentValue;
          bVal = b.currentValue;
          break;
        case "pnl":
          aVal = a.pnl;
          bVal = b.pnl;
          break;
        default:
          return 0;
      }
      return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
    });
    return sorted;
  }, [enrichedHoldings, sortConfig]);

  // Harvesting opportunities
  const opportunities = useMemo(() => {
    if (!prices || Object.keys(prices).length === 0) return [];
    return getHarvestingOpportunities(mockHoldings, prices);
  }, [prices]);

  // Handle sorting
  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return "↕";
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  return (
    <div className="app" data-theme={theme}>
      {/* ============ HEADER ============ */}
      <header className="header">
        <div className="header-inner">
          <div className="header-left">
            <a href="/" className="header-logo" aria-label="KoinX Home">
              <div className="header-logo-icon">K</div>
              <span className="header-logo-text">KoinX</span>
            </a>
            <div className="header-divider" />
            <span className="header-title">Tax Loss Harvesting</span>
          </div>
          <div className="header-right">
            <div className="live-badge">
              <div className="live-dot" />
              <span>Live Prices</span>
            </div>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              id="theme-toggle-btn"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      </header>

      {/* ============ MAIN ============ */}
      <main className="main-content">
        <div className="container">
          {/* Page Title */}
          <div className="page-title-section">
            <h1 className="page-title">Tax Loss Harvesting</h1>
            <p className="page-subtitle">
              Identify unrealized losses in your portfolio to offset capital
              gains and reduce your tax liability.
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="error-banner" role="alert">
              <span className="error-icon">⚠️</span>
              Using cached prices — live data temporarily unavailable. Prices
              auto-refresh every 60s.
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="loading-container" role="status">
              <div className="loading-spinner" />
              <div className="loading-text">Fetching live crypto prices...</div>
              <div className="loading-subtext">
                Connecting to CoinGecko API
              </div>
              <span className="sr-only">Loading portfolio data</span>
            </div>
          )}

          {/* Content */}
          {!loading && summary && (
            <>
              {/* ============ CAPITAL GAINS SUMMARY ============ */}
              <section aria-label="Capital Gains Summary">
                <div className="section-header">
                  <h2 className="section-title">
                    <span className="section-title-icon">📊</span>
                    Capital Gains Overview
                  </h2>
                </div>
                <div className="gains-grid">
                  {/* STCG Card */}
                  <div className="gains-card" id="stcg-card">
                    <div className="gains-card-header">
                      <span className="gains-card-label">
                        Short-Term Capital Gains
                      </span>
                      <span className="gains-card-badge stcg">STCG</span>
                    </div>
                    <div
                      className={`gains-card-value ${
                        summary.realizedSTCG >= 0 ? "profit" : "loss"
                      }`}
                    >
                      {formatCurrency(Math.abs(summary.realizedSTCG))}
                    </div>
                    <div className="gains-card-detail">
                      Profits:{" "}
                      <span className="profit-text">
                        {formatCurrency(summary.realizedGains.shortTerm.profits)}
                      </span>{" "}
                      · Losses:{" "}
                      <span className="loss-text">
                        {formatCurrency(summary.realizedGains.shortTerm.losses)}
                      </span>
                    </div>
                  </div>

                  {/* LTCG Card */}
                  <div className="gains-card" id="ltcg-card">
                    <div className="gains-card-header">
                      <span className="gains-card-label">
                        Long-Term Capital Gains
                      </span>
                      <span className="gains-card-badge ltcg">LTCG</span>
                    </div>
                    <div
                      className={`gains-card-value ${
                        summary.realizedLTCG >= 0 ? "profit" : "loss"
                      }`}
                    >
                      {formatCurrency(Math.abs(summary.realizedLTCG))}
                    </div>
                    <div className="gains-card-detail">
                      Profits:{" "}
                      <span className="profit-text">
                        {formatCurrency(summary.realizedGains.longTerm.profits)}
                      </span>{" "}
                      · Losses:{" "}
                      <span className="loss-text">
                        {formatCurrency(summary.realizedGains.longTerm.losses)}
                      </span>
                    </div>
                  </div>

                  {/* Tax Savings Card */}
                  <div
                    className="gains-card savings-card"
                    id="tax-savings-card"
                  >
                    <div className="gains-card-header">
                      <span className="gains-card-label">
                        Potential Tax Savings
                      </span>
                      <span className="gains-card-badge savings">
                        Harvest
                      </span>
                    </div>
                    <div className="gains-card-value profit">
                      {formatCurrency(summary.taxSavings)}
                    </div>
                    <div className="gains-card-detail">
                      By harvesting{" "}
                      <span className="loss-text">
                        {formatCurrency(summary.totalUnrealizedLoss)}
                      </span>{" "}
                      in unrealized losses
                    </div>
                    <div className="savings-breakdown">
                      <div className="savings-item">
                        <div className="savings-item-label">Pre-Harvest Tax</div>
                        <div className="savings-item-value loss">
                          {formatCurrency(summary.totalTaxBeforeHarvesting)}
                        </div>
                      </div>
                      <div className="savings-item">
                        <div className="savings-item-label">
                          Post-Harvest Tax
                        </div>
                        <div className="savings-item-value profit">
                          {formatCurrency(summary.totalTaxAfterHarvesting)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* ============ HOLDINGS TABLE ============ */}
              <section aria-label="Portfolio Holdings">
                <div className="section-header">
                  <h2 className="section-title">
                    <span className="section-title-icon">💰</span>
                    Holdings
                  </h2>
                  <span className="section-badge">
                    {sortedHoldings.length} Assets
                  </span>
                </div>
                <div className="table-container" id="holdings-table">
                  <div className="table-scroll">
                    <table className="holdings-table">
                      <thead>
                        <tr>
                          <th
                            className="sortable"
                            onClick={() => handleSort("coin")}
                          >
                            Asset{" "}
                            <span
                              className={`sort-icon ${
                                sortConfig.key === "coin" ? "active" : ""
                              }`}
                            >
                              {getSortIcon("coin")}
                            </span>
                          </th>
                          <th
                            className="align-right sortable"
                            onClick={() => handleSort("price")}
                          >
                            Current Price{" "}
                            <span
                              className={`sort-icon ${
                                sortConfig.key === "price" ? "active" : ""
                              }`}
                            >
                              {getSortIcon("price")}
                            </span>
                          </th>
                          <th className="align-right">Avg. Buy Price</th>
                          <th className="align-right">Quantity</th>
                          <th
                            className="align-right sortable"
                            onClick={() => handleSort("holdings")}
                          >
                            Current Value{" "}
                            <span
                              className={`sort-icon ${
                                sortConfig.key === "holdings" ? "active" : ""
                              }`}
                            >
                              {getSortIcon("holdings")}
                            </span>
                          </th>
                          <th
                            className="align-right sortable"
                            onClick={() => handleSort("pnl")}
                          >
                            Unrealized P&L{" "}
                            <span
                              className={`sort-icon ${
                                sortConfig.key === "pnl" ? "active" : ""
                              }`}
                            >
                              {getSortIcon("pnl")}
                            </span>
                          </th>
                          <th className="align-right">Period</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedHoldings.map((holding) => (
                          <tr key={holding.id} id={`holding-${holding.id}`}>
                            <td>
                              <div className="coin-cell">
                                <img
                                  className="coin-logo"
                                  src={holding.logo}
                                  alt={holding.coin}
                                  onError={(e) => {
                                    e.target.src = `https://ui-avatars.com/api/?name=${holding.symbol}&background=1f2133&color=f1f5f9&size=36&bold=true`;
                                  }}
                                />
                                <div className="coin-info">
                                  <span className="coin-name">
                                    {holding.coin}
                                  </span>
                                  <span className="coin-symbol">
                                    {holding.symbol}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="align-right">
                              <div className="value-primary">
                                {formatCurrency(holding.currentPrice)}
                              </div>
                              <div
                                className="value-secondary"
                                style={{
                                  color:
                                    holding.change24h >= 0
                                      ? "var(--profit)"
                                      : "var(--loss)",
                                }}
                              >
                                {holding.change24h >= 0 ? "+" : ""}
                                {holding.change24h?.toFixed(2) || "0.00"}%
                              </div>
                            </td>
                            <td className="align-right">
                              <div className="value-primary">
                                {formatCurrency(holding.avgBuyPrice)}
                              </div>
                            </td>
                            <td className="align-right">
                              <div className="value-primary">
                                {holding.quantity.toLocaleString()}
                              </div>
                              <div className="value-secondary">
                                {holding.symbol}
                              </div>
                            </td>
                            <td className="align-right">
                              <div className="value-primary">
                                {formatCurrency(holding.currentValue)}
                              </div>
                              <div className="value-secondary">
                                Cost: {formatCurrency(holding.costBasis)}
                              </div>
                            </td>
                            <td className="align-right">
                              <div className="pnl-cell">
                                <span
                                  className={`pnl-value ${
                                    holding.isProfit ? "profit" : "loss"
                                  }`}
                                >
                                  {holding.isProfit ? "+" : ""}
                                  {formatCurrency(holding.pnl)}
                                </span>
                                <span
                                  className={`pnl-percentage ${
                                    holding.isProfit ? "profit" : "loss"
                                  }`}
                                >
                                  {formatPercentage(holding.pnlPercentage)}
                                </span>
                              </div>
                            </td>
                            <td className="align-right">
                              <span
                                className={`holding-badge ${holding.holdingPeriod}`}
                              >
                                {holding.holdingPeriod === "short"
                                  ? "Short"
                                  : "Long"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              {/* ============ HARVESTING OPPORTUNITIES ============ */}
              {opportunities.length > 0 && (
                <section
                  className="harvesting-section"
                  aria-label="Tax Loss Harvesting Opportunities"
                >
                  <div className="section-header">
                    <h2 className="section-title">
                      <span className="section-title-icon">🌾</span>
                      Harvesting Opportunities
                    </h2>
                    <span className="section-badge">
                      {opportunities.length} Assets
                    </span>
                  </div>
                  <div className="harvesting-grid">
                    {opportunities.map((opp) => {
                      const taxSaved = calculateTax(
                        Math.abs(opp.pnl),
                        opp.holdingPeriod === "short" ? "STCG" : "LTCG"
                      );
                      return (
                        <div
                          className="harvest-card"
                          key={opp.id}
                          id={`harvest-${opp.id}`}
                        >
                          <div className="harvest-card-top">
                            <div className="harvest-coin">
                              <img
                                className="harvest-coin-logo"
                                src={opp.logo}
                                alt={opp.coin}
                                onError={(e) => {
                                  e.target.src = `https://ui-avatars.com/api/?name=${opp.symbol}&background=1f2133&color=f1f5f9&size=32&bold=true`;
                                }}
                              />
                              <div>
                                <div className="harvest-coin-name">
                                  {opp.coin}
                                </div>
                                <div className="harvest-coin-symbol">
                                  {opp.symbol}
                                </div>
                              </div>
                            </div>
                            <div className="harvest-loss-badge">
                              {formatCurrency(opp.pnl)}
                            </div>
                          </div>
                          <div className="harvest-card-details">
                            <div className="harvest-detail">
                              <span className="harvest-detail-label">
                                Quantity
                              </span>
                              <span className="harvest-detail-value">
                                {opp.quantity.toLocaleString()} {opp.symbol}
                              </span>
                            </div>
                            <div className="harvest-detail">
                              <span className="harvest-detail-label">
                                Avg. Buy
                              </span>
                              <span className="harvest-detail-value">
                                {formatCurrency(opp.avgBuyPrice)}
                              </span>
                            </div>
                            <div className="harvest-detail">
                              <span className="harvest-detail-label">
                                Current Price
                              </span>
                              <span className="harvest-detail-value">
                                {formatCurrency(opp.currentPrice)}
                              </span>
                            </div>
                            <div className="harvest-detail">
                              <span className="harvest-detail-label">
                                Period
                              </span>
                              <span className="harvest-detail-value">
                                {opp.holdingPeriod === "short"
                                  ? "Short Term"
                                  : "Long Term"}
                              </span>
                            </div>
                          </div>
                          <div className="harvest-savings">
                            <span className="harvest-savings-text">
                              Est. Tax Savings
                            </span>
                            <span className="harvest-savings-value">
                              +{formatCurrency(taxSaved)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* ============ DISCLAIMER ============ */}
              <div className="disclaimer" id="disclaimer">
                <span className="disclaimer-icon">ℹ️</span>
                <p>
                  <strong>Disclaimer:</strong> Tax-loss harvesting involves
                  risks and may not be suitable for everyone. The calculations
                  shown are estimates based on current market prices and may not
                  reflect your actual tax liability. Please consult a qualified
                  tax professional before making any investment decisions. Wash
                  sale rules may apply.
                </p>
              </div>
            </>
          )}
        </div>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="footer">
        <p className="footer-text">
          Built with ❤️ for{" "}
          <a
            href="https://koinx.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            KoinX
          </a>{" "}
          · Tax Loss Harvesting Dashboard ·{" "}
          <a
            href="https://github.com/RaviRanjanBhardwaj"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ravi Ranjan Bhardwaj
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
