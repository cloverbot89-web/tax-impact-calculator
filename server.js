import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { calculateTaxImpact, detectWashSales, optimizeGainTiming } from './lib/tax-engine.js';
import { mockBrokerageData } from './lib/mock-data.js';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Mock portfolio data (in-memory for MVP)
let portfolio = mockBrokerageData.getInitialPortfolio();

// GET /api/portfolio - Current holdings
app.get('/api/portfolio', (req, res) => {
  res.json({
    positions: portfolio.positions,
    cashBalance: portfolio.cashBalance,
    unrealizedGains: calculateUnrealizedGains(portfolio),
  });
});

// POST /api/simulate-trade - Simulate a trade and get tax impact
app.post('/api/simulate-trade', (req, res) => {
  const { symbol, quantity, price, tradeType } = req.body;

  if (!symbol || !quantity || !price || !tradeType) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Simulate the trade without executing
  const tradeSimulation = {
    symbol,
    quantity,
    price,
    tradeType,
    totalValue: quantity * price,
  };

  // Calculate tax impact
  const taxImpact = calculateTaxImpact(portfolio, tradeSimulation);

  // Detect wash sales
  const washSaleRisks = detectWashSales(portfolio, symbol, tradeSimulation);

  // Get gain timing recommendations
  const timingOptimization = optimizeGainTiming(portfolio, symbol, tradeSimulation);

  res.json({
    tradeSimulation,
    taxImpact,
    washSaleRisks,
    timingOptimization,
    portfolioImpact: calculatePortfolioImpact(portfolio, tradeSimulation),
  });
});

// POST /api/execute-trade - Execute a trade
app.post('/api/execute-trade', (req, res) => {
  const { symbol, quantity, price, tradeType } = req.body;

  const tradeSimulation = {
    symbol,
    quantity,
    price,
    tradeType,
    totalValue: quantity * price,
  };

  // Update portfolio
  portfolio = updatePortfolio(portfolio, tradeSimulation);

  res.json({
    success: true,
    message: 'Trade executed',
    portfolio,
    taxImpact: calculateTaxImpact(portfolio, tradeSimulation),
  });
});

// GET /api/cost-basis - Get cost basis for a symbol
app.get('/api/cost-basis/:symbol', (req, res) => {
  const { symbol } = req.params;
  const position = portfolio.positions.find(p => p.symbol === symbol);

  if (!position) {
    return res.status(404).json({ error: 'Position not found' });
  }

  res.json({
    symbol,
    shares: position.shares,
    costBasis: position.costBasis,
    currentPrice: position.currentPrice,
    unrealizedGain: (position.currentPrice - position.costBasis) * position.shares,
    percentGain: ((position.currentPrice - position.costBasis) / position.costBasis) * 100,
  });
});

// Helper functions
function calculateUnrealizedGains(portfolio) {
  return portfolio.positions.reduce((total, pos) => {
    return total + (pos.currentPrice - pos.costBasis) * pos.shares;
  }, 0);
}

function calculatePortfolioImpact(portfolio, trade) {
  const impact = {
    currentCashBalance: portfolio.cashBalance,
    cashAfterTrade: portfolio.cashBalance - (trade.tradeType === 'buy' ? trade.totalValue : -trade.totalValue),
    portfolioValue: portfolio.positions.reduce((sum, p) => sum + p.currentPrice * p.shares, 0),
  };
  impact.portfolioValueAfterTrade = impact.portfolioValue + impact.cashAfterTrade - portfolio.cashBalance;
  return impact;
}

function updatePortfolio(portfolio, trade) {
  const newPortfolio = JSON.parse(JSON.stringify(portfolio));
  const existingPosition = newPortfolio.positions.find(p => p.symbol === trade.symbol);

  if (trade.tradeType === 'buy') {
    if (existingPosition) {
      const totalCost = existingPosition.costBasis * existingPosition.shares + trade.totalValue;
      const totalShares = existingPosition.shares + trade.quantity;
      existingPosition.costBasis = totalCost / totalShares;
      existingPosition.shares = totalShares;
    } else {
      newPortfolio.positions.push({
        symbol: trade.symbol,
        shares: trade.quantity,
        costBasis: trade.price,
        currentPrice: trade.price,
        purchaseDate: new Date(),
      });
    }
    newPortfolio.cashBalance -= trade.totalValue;
  } else if (trade.tradeType === 'sell' && existingPosition) {
    existingPosition.shares -= trade.quantity;
    newPortfolio.cashBalance += trade.totalValue;
    if (existingPosition.shares <= 0) {
      newPortfolio.positions = newPortfolio.positions.filter(p => p.symbol !== trade.symbol);
    }
  }

  return newPortfolio;
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Tax Impact Calculator API running on port ${PORT}`);
});
