# Tax Impact Calculator

Real-time tax impact analysis for brokerage trades. Calculate capital gains, detect wash sales, and optimize gain timing.

## Features

- **Tax Impact Calculation**: Real-time capital gains analysis (short-term vs long-term)
- **Wash Sale Detection**: Identify wash sale risks within the 30-day window
- **Gain Timing Optimizer**: Recommendations to maximize tax efficiency
- **Provider-Agnostic Data Layer**: Easily swap brokerage APIs without rewriting tax engine
- **Real-Time Dashboard**: Live preview of trade tax impact before execution

## Quick Start

### Backend
```bash
npm install
npm start
```

Server runs on `http://localhost:3001`

### Frontend
Open `client.html` in your browser (or serve via simple HTTP server)

## API Endpoints

### GET `/api/portfolio`
Returns current holdings and cash balance.

### POST `/api/simulate-trade`
Simulate a trade without executing.
```json
{
  "symbol": "AAPL",
  "quantity": 10,
  "price": 195,
  "tradeType": "sell"
}
```

### POST `/api/execute-trade`
Execute a trade and update portfolio.

### GET `/api/cost-basis/:symbol`
Get cost basis details for a position.

## Architecture

```
├── server.js              # Express API server
├── lib/
│   ├── tax-engine.js      # Core tax calculations
│   └── mock-data.js       # Mock brokerage data
├── client.html            # Standalone frontend
└── README.md
```

## Planned Enhancements

- [ ] Real brokerage API integration (Alpaca, IB, etc.)
- [ ] CSV import for positions
- [ ] Advanced wash sale tracking
- [ ] Tax lot optimization
- [ ] Multi-account support
- [ ] Year-end tax projection

## Tax Engine

The core calculation engine is provider-agnostic and handles:

1. **Capital Gains**: Short-term (ordinary income rates) vs long-term (reduced rates)
2. **Wash Sale Rules**: 30-day window enforcement, disallowed loss tracking
3. **Gain Timing**: Recommendations to hold for long-term status

## Development

Built with Node.js + Express (backend) and vanilla JS (frontend).

## License

MIT
