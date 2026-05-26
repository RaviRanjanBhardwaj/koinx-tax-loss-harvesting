/**
 * Tax calculation utilities for crypto tax loss harvesting
 */

// Tax rates (India - flat 30% on crypto)
export const TAX_RATES = {
  STCG: 0.30, // Short-Term Capital Gains - 30%
  LTCG: 0.30, // Long-Term Capital Gains - 30%
  CESS: 0.04, // Health & Education Cess - 4%
};

/**
 * Calculate unrealized P&L for a holding
 */
export function calculateUnrealizedPnL(holding, currentPrice) {
  const costBasis = holding.quantity * holding.avgBuyPrice;
  const currentValue = holding.quantity * currentPrice;
  const pnl = currentValue - costBasis;
  const pnlPercentage = costBasis > 0 ? (pnl / costBasis) * 100 : 0;

  return {
    costBasis,
    currentValue,
    pnl,
    pnlPercentage,
    isProfit: pnl >= 0,
    isLoss: pnl < 0,
  };
}

/**
 * Calculate the tax on a given capital gain
 */
export function calculateTax(amount, type = "STCG") {
  if (amount <= 0) return 0;
  const rate = TAX_RATES[type] || TAX_RATES.STCG;
  const baseTax = amount * rate;
  const cess = baseTax * TAX_RATES.CESS;
  return baseTax + cess;
}

/**
 * Calculate total capital gains summary
 */
export function calculateCapitalGainsSummary(holdings, prices, realizedGains) {
  let stcgUnrealized = 0;
  let ltcgUnrealized = 0;
  let totalUnrealizedLoss = 0;
  let totalUnrealizedProfit = 0;

  holdings.forEach((holding) => {
    const price = prices[holding.id]?.usd || holding.avgBuyPrice;
    const { pnl } = calculateUnrealizedPnL(holding, price);

    if (holding.holdingPeriod === "short") {
      stcgUnrealized += pnl;
    } else {
      ltcgUnrealized += pnl;
    }

    if (pnl < 0) {
      totalUnrealizedLoss += Math.abs(pnl);
    } else {
      totalUnrealizedProfit += pnl;
    }
  });

  // Realized values
  const realizedSTCG = realizedGains.shortTerm.profits - realizedGains.shortTerm.losses;
  const realizedLTCG = realizedGains.longTerm.profits - realizedGains.longTerm.losses;

  // Tax before harvesting
  const taxOnSTCG = calculateTax(Math.max(0, realizedSTCG), "STCG");
  const taxOnLTCG = calculateTax(Math.max(0, realizedLTCG), "LTCG");
  const totalTaxBeforeHarvesting = taxOnSTCG + taxOnLTCG;

  // Tax after harvesting (offsetting losses)
  const adjustedSTCG = Math.max(0, realizedSTCG - totalUnrealizedLoss * 0.5); // split losses
  const adjustedLTCG = Math.max(0, realizedLTCG - totalUnrealizedLoss * 0.5);
  const taxAfterSTCG = calculateTax(adjustedSTCG, "STCG");
  const taxAfterLTCG = calculateTax(adjustedLTCG, "LTCG");
  const totalTaxAfterHarvesting = taxAfterSTCG + taxAfterLTCG;

  const taxSavings = totalTaxBeforeHarvesting - totalTaxAfterHarvesting;

  return {
    realizedSTCG,
    realizedLTCG,
    stcgUnrealized,
    ltcgUnrealized,
    totalUnrealizedLoss,
    totalUnrealizedProfit,
    totalTaxBeforeHarvesting,
    totalTaxAfterHarvesting,
    taxSavings,
    realizedGains,
  };
}

/**
 * Format currency
 */
export function formatCurrency(amount, decimals = 2) {
  if (Math.abs(amount) >= 1e9) {
    return `$${(amount / 1e9).toFixed(2)}B`;
  }
  if (Math.abs(amount) >= 1e6) {
    return `$${(amount / 1e6).toFixed(2)}M`;
  }
  if (Math.abs(amount) >= 1e3) {
    return `$${amount.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }
  return `$${amount.toFixed(decimals)}`;
}

/**
 * Format percentage
 */
export function formatPercentage(value) {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Get harvesting opportunities (assets with unrealized losses)
 */
export function getHarvestingOpportunities(holdings, prices) {
  return holdings
    .map((holding) => {
      const price = prices[holding.id]?.usd || holding.avgBuyPrice;
      const pnlData = calculateUnrealizedPnL(holding, price);
      return { ...holding, currentPrice: price, ...pnlData };
    })
    .filter((h) => h.isLoss)
    .sort((a, b) => a.pnl - b.pnl); // sort by biggest loss first
}
