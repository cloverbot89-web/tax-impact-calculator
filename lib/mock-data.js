/**
 * Mock brokerage data for MVP testing
 * Provides realistic portfolio scenarios
 */

export const mockBrokerageData = {
  getInitialPortfolio() {
    return {
      cashBalance: 50000,
      positions: [
        {
          symbol: 'AAPL',
          shares: 100,
          costBasis: 150,
          currentPrice: 195,
          purchaseDate: new Date('2023-06-15'),
        },
        {
          symbol: 'MSFT',
          shares: 50,
          costBasis: 300,
          currentPrice: 420,
          purchaseDate: new Date('2022-01-20'),
        },
        {
          symbol: 'TSLA',
          shares: 25,
          costBasis: 180,
          currentPrice: 245,
          purchaseDate: new Date('2025-11-01'),
        },
        {
          symbol: 'GOOGL',
          shares: 30,
          costBasis: 140,
          currentPrice: 160,
          purchaseDate: new Date('2024-03-10'),
        },
        {
          symbol: 'NVDA',
          shares: 10,
          costBasis: 850,
          currentPrice: 920,
          purchaseDate: new Date('2023-01-05'),
        },
      ],
    };
  },

  // Different portfolio scenarios for testing
  scenarios: {
    aggressive: () => ({
      cashBalance: 10000,
      positions: [
        {
          symbol: 'TSLA',
          shares: 100,
          costBasis: 150,
          currentPrice: 250,
          purchaseDate: new Date('2025-01-01'),
        },
        {
          symbol: 'NVDA',
          shares: 50,
          costBasis: 500,
          currentPrice: 950,
          purchaseDate: new Date('2024-01-01'),
        },
      ],
    }),

    conservative: () => ({
      cashBalance: 100000,
      positions: [
        {
          symbol: 'VTI',
          shares: 200,
          costBasis: 220,
          currentPrice: 245,
          purchaseDate: new Date('2020-01-01'),
        },
        {
          symbol: 'BND',
          shares: 500,
          costBasis: 80,
          currentPrice: 82,
          purchaseDate: new Date('2021-06-01'),
        },
      ],
    }),

    mixed: () => ({
      cashBalance: 25000,
      positions: [
        {
          symbol: 'SPY',
          shares: 50,
          costBasis: 400,
          currentPrice: 470,
          purchaseDate: new Date('2020-03-01'),
        },
        {
          symbol: 'QQQ',
          shares: 30,
          costBasis: 300,
          currentPrice: 380,
          purchaseDate: new Date('2022-12-01'),
        },
        {
          symbol: 'IWM',
          shares: 100,
          costBasis: 180,
          currentPrice: 195,
          purchaseDate: new Date('2025-02-01'),
        },
      ],
    }),
  },

  // Sample market data
  marketData: {
    AAPL: { price: 195, volatility: 0.24 },
    MSFT: { price: 420, volatility: 0.22 },
    TSLA: { price: 245, volatility: 0.35 },
    GOOGL: { price: 160, volatility: 0.26 },
    NVDA: { price: 920, volatility: 0.28 },
    SPY: { price: 470, volatility: 0.18 },
    QQQ: { price: 380, volatility: 0.26 },
    VTI: { price: 245, volatility: 0.20 },
    BND: { price: 82, volatility: 0.08 },
  },
};

export default mockBrokerageData;
