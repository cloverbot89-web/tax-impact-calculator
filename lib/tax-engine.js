/**
 * Tax Impact Calculation Engine
 * Handles: wash sale detection, gain timing, tax impact calculations
 */

// Calculate tax impact of a trade
export function calculateTaxImpact(portfolio, trade) {
  const position = portfolio.positions.find(p => p.symbol === trade.symbol);

  if (!position || trade.tradeType === 'buy') {
    // Buy trades don't generate immediate tax impact
    return {
      capitalGain: 0,
      gainType: 'none',
      taxableIncome: 0,
      estimatedTaxLiability: 0,
      note: 'Buys defer tax until sale',
    };
  }

  // Selling - calculate realized gain
  const realizedGain = (trade.price - position.costBasis) * trade.quantity;
  const gainType = isLongTermGain(position.purchaseDate) ? 'long-term' : 'short-term';

  // Tax brackets (simplified, 2026 rates)
  const taxRates = {
    'short-term': 0.37, // Treated as ordinary income, top bracket
    'long-term': 0.20,  // Top bracket long-term capital gains
  };

  const taxRate = taxRates[gainType] || 0.20;
  const estimatedTaxLiability = realizedGain > 0 ? realizedGain * taxRate : 0;

  return {
    capitalGain: realizedGain,
    gainType,
    quantitySold: trade.quantity,
    costBasisPerShare: position.costBasis,
    salePrice: trade.price,
    taxableIncome: Math.max(0, realizedGain),
    estimatedTaxLiability,
    taxRate: (taxRate * 100).toFixed(1) + '%',
    note: gainType === 'long-term' ? 'Lower tax rate applies' : 'Higher tax rate, consider timing',
  };
}

// Detect wash sale risks
export function detectWashSales(portfolio, symbol, trade) {
  if (trade.tradeType === 'buy') {
    return { risk: 'none', details: 'Buys do not trigger wash sale rules' };
  }

  // 30-day window for wash sale rule
  const saleDate = new Date();
  const thirtyDaysAgo = new Date(saleDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  const thirtyDaysAhead = new Date(saleDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  // Check if position has losses
  const position = portfolio.positions.find(p => p.symbol === symbol);
  if (!position) {
    return { risk: 'none', details: 'No position found' };
  }

  const realizedLoss = (trade.price - position.costBasis) * trade.quantity;

  if (realizedLoss >= 0) {
    return { risk: 'none', details: 'No loss realized - wash sale rule does not apply' };
  }

  return {
    risk: 'high',
    realizedLoss: Math.abs(realizedLoss),
    disallowedLoss: Math.abs(realizedLoss),
    washSaleWindow: {
      from: thirtyDaysAgo.toISOString().split('T')[0],
      to: thirtyDaysAhead.toISOString().split('T')[0],
    },
    recommendation: `Cannot repurchase ${symbol} within 30 days or loss will be disallowed. Cost basis of new purchase will be increased by ${Math.abs(realizedLoss).toFixed(2)}.`,
  };
}

// Optimize gain timing
export function optimizeGainTiming(portfolio, symbol, trade) {
  if (trade.tradeType === 'buy') {
    return {
      strategy: 'none',
      note: 'Gain timing applies to sales only',
    };
  }

  const position = portfolio.positions.find(p => p.symbol === symbol);
  if (!position) {
    return { strategy: 'none' };
  }

  const holdingPeriod = calculateHoldingDays(position.purchaseDate);
  const daysUntilLongTerm = 365 - holdingPeriod;

  const realizedGain = (trade.price - position.costBasis) * trade.quantity;

  if (holdingPeriod >= 365) {
    return {
      strategy: 'proceed',
      holdingPeriod,
      gainType: 'long-term',
      realizedGain,
      taxBenefit: `Eligible for long-term capital gains rates (~15-20% instead of ~37%)`,
      taxSavings: realizedGain > 0 ? (realizedGain * 0.17).toFixed(2) : 0,
    };
  }

  return {
    strategy: 'wait',
    holdingPeriod,
    daysUntilLongTerm,
    gain: realizedGain,
    note: `Wait ${daysUntilLongTerm} more days to qualify for long-term rates`,
    potentialTaxSavings: realizedGain > 0 ? (realizedGain * 0.17).toFixed(2) : 0,
  };
}

// Helper: Check if holding period qualifies for long-term gains
function isLongTermGain(purchaseDate) {
  const holdingDays = calculateHoldingDays(purchaseDate);
  return holdingDays >= 365;
}

// Helper: Calculate days held
function calculateHoldingDays(purchaseDate) {
  const now = new Date();
  const purchase = new Date(purchaseDate);
  return Math.floor((now - purchase) / (1000 * 60 * 60 * 24));
}

export default {
  calculateTaxImpact,
  detectWashSales,
  optimizeGainTiming,
};
