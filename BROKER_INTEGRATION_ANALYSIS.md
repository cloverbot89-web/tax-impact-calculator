# Broker Integration Analysis

## Overview
Analysis of data upload/export capabilities for major brokers to integrate with the tax impact calculator.

## Broker Capabilities

### Robinhood
**Status:** ✅ Possible but Limited

**Export Options:**
- Account → Reports & Statements → Download CSV
- Exports transaction history with dates and prices
- Third-party services (Portseido, TradeViz) can properly extract cost basis

**Limitations:**
- No direct cost basis in standard CSV export
- Unofficial APIs require username/password auth (security risk)
- Transaction data requires parsing to reconstruct positions

**Tech:** CSV parsing or robin_stocks library

---

### E*TRADE
**Status:** ✅ Good Option

**Export Options:**
- Portfolio REST API endpoint
- Real-time position data with cost basis included
- Returns: symbol, quantity, price paid, commissions, fees, date acquired

**API Details:**
- OAuth2 authentication (secure)
- XML/JSON response format
- Easy to parse position and cost basis data
- Developer portal at developer.etrade.com

**Tech:** REST API, OAuth2, JSON/XML parsing

---

### Interactive Brokers (IBKR)
**Status:** ✅ Best Option - Recommended

**Export Options:**
1. **Flex Queries** (Best for tax data)
   - Performance & Reports → Flex Queries
   - Export trades with full lot details
   - CSV export with cost basis, acquisition dates
   - Historical data available

2. **Client Portal Web API** (Real-time)
   - Real-time portfolio data
   - Market data and position updates
   - HTTP endpoints
   - No rate limits for authenticated users

3. **IB API** (Python/Java)
   - Portfolio and account data
   - Historical data retrieval
   - Direct integration capability

**Advantages:**
- Most comprehensive tax data exposure
- Both real-time API + historical export
- Best for tax calculations (all necessary fields)
- Well-documented

**Tech:** REST API, Python API, CSV export

---

## Recommendation

### Priority Order
1. **Interactive Brokers (IBKR)** — Implement first
   - Best tax data available
   - Most reliable API
   - Handles both real-time and historical

2. **E*TRADE** — Implement second
   - Good API coverage
   - Cost basis included
   - Moderate effort

3. **Robinhood** — Optional
   - More complex (unofficial APIs or manual CSV)
   - Lower priority given limitations

### CSV Fallback Strategy
Support manual CSV import for any broker:
- User exports portfolio/transactions manually
- CSV columns: `symbol, shares, costBasis, purchaseDate, currentPrice`
- Parser feeds data into tax engine
- No API dependency — works with any broker

---

## Implementation Roadmap

### Phase 1: CSV Import (MVP)
- Add CSV upload endpoint
- Validate and parse columns
- Feed into existing tax engine
- Works with all brokers

### Phase 2: Interactive Brokers
- Implement IBKR Web API authentication
- Fetch real-time positions
- Fetch historical trades via Flex Queries
- Auto-populate calculator

### Phase 3: E*TRADE
- OAuth2 implementation
- Portfolio API integration
- Real-time position sync

### Phase 4: Robinhood
- Evaluate official API vs unofficial workarounds
- Consider security implications
- Implement if demand justifies complexity

---

## Technical Notes

### Cost Basis Challenge
- **Robinhood:** Not directly exposed, requires transaction reconstruction
- **E*TRADE:** API includes "pricePaid" and "commissions"
- **IBKR:** Flex Queries include full lot tracking

### Data Fields Needed
For tax calculations, minimum required:
- Symbol
- Shares held
- Cost basis per share
- Purchase date
- Current price
- Quantity sold (for realized gains)

All major brokers except Robinhood make this readily available.

### Security Considerations
- OAuth2 preferred over password auth
- Secure token storage
- No credential logging
- API keys managed via environment variables

---

## References
- E*TRADE Developer: https://developer.etrade.com/
- Interactive Brokers API: https://www.interactivebrokers.com/campus/ibkr-api-page/
- IBKR Flex Queries: https://www.interactivebrokers.com/campus/trading-lessons/python-account-portfolio/
- IBKR Cost Basis: https://www.ibkrguides.com/brokerportal/performanceandstatements/costbasis.htm
