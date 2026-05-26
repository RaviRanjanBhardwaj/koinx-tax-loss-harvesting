import { useState, useEffect } from "react";

const COINGECKO_API = "https://api.coingecko.com/api/v3/simple/price";

/**
 * Custom hook to fetch live crypto prices from CoinGecko
 */
export function useCryptoPrices(coinIds) {
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!coinIds || coinIds.length === 0) return;

    const fetchPrices = async () => {
      try {
        setLoading(true);
        const ids = coinIds.join(",");
        const response = await fetch(
          `${COINGECKO_API}?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch prices");
        }

        const data = await response.json();
        setPrices(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching crypto prices:", err);
        setError(err.message);
        // Use fallback prices if API fails
        const fallbackPrices = generateFallbackPrices(coinIds);
        setPrices(fallbackPrices);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();

    // Refresh prices every 60 seconds
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, [coinIds.join(",")]);

  return { prices, loading, error };
}

/**
 * Fallback prices in case CoinGecko API is unavailable
 */
function generateFallbackPrices(coinIds) {
  const fallback = {
    bitcoin: { usd: 67500, usd_24h_change: 2.1 },
    ethereum: { usd: 3450, usd_24h_change: 1.8 },
    solana: { usd: 178, usd_24h_change: -3.2 },
    binancecoin: { usd: 620, usd_24h_change: 0.5 },
    ripple: { usd: 0.62, usd_24h_change: -1.5 },
    cardano: { usd: 0.48, usd_24h_change: -4.2 },
    dogecoin: { usd: 0.15, usd_24h_change: 5.3 },
    polkadot: { usd: 7.2, usd_24h_change: -2.8 },
    "avalanche-2": { usd: 38, usd_24h_change: -1.1 },
    chainlink: { usd: 15, usd_24h_change: 0.8 },
    "matic-network": { usd: 0.58, usd_24h_change: -6.5 },
    uniswap: { usd: 8.5, usd_24h_change: -3.9 },
  };

  const result = {};
  coinIds.forEach((id) => {
    result[id] = fallback[id] || { usd: 0, usd_24h_change: 0 };
  });
  return result;
}
