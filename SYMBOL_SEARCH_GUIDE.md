# Symbol Search Guide

## What Changed?

The Finnhub API requires correct symbol formats. We've updated the service to automatically search for and validate symbols before calling the API.

## How to Add Stocks

### Method 1: Search and Select (Recommended)
1. In the Stock Market tab, type the stock name or symbol (e.g., "Apple", "RELIANCE", "TCS")
2. The search will automatically show matching results
3. Click on the stock you want from the dropdown
4. The stock will be added using the correct symbol format

**Example:**
- Type: "RELIANCE"
- Results show: "RELIANCE | Reliance Industries Ltd."
- Click to add with correct symbol

### Method 2: Direct Entry
1. Type the stock symbol directly (e.g., "AAPL", "INFY")
2. Press Enter or click the "+ Add" button
3. The stock will be added and the API will verify the symbol exists

## Default Stocks (Pre-loaded)

These US stocks come pre-loaded and work reliably:
- AAPL (Apple)
- MSFT (Microsoft)
- GOOGL (Google)
- TSLA (Tesla)
- AMZN (Amazon)
- META (Meta/Facebook)
- NVDA (NVIDIA)
- JPM (JPMorgan)

## Finnhub API Symbol Formats

### US Stocks
- Format: `AAPL`, `MSFT`, `GOOGL`
- Example: https://finnhub.io/api/v1/quote?symbol=AAPL&token=KEY

### Indian Stocks
- Some may use: `RELIANCE`, `TCS`, `INFY` (without .NS suffix)
- Others may use: `RELIANCE.NS`, `TCS.NS` (with NSE suffix)
- **Use the search function to get the correct format!**

### International Stocks
- Format: `Symbol.Exchange` (e.g., `VOD.LON` for Vodafone UK)
- Use search to find the exact format

## Console Debugging

Open browser DevTools (F12) and check Console tab to see:
- ✅ Search results returned
- ✅ Got quote for SYMBOL
- 📊 Fetching quote for...
- ❌ Errors with explanations

Example console messages:
```
🔍 Searching for symbol: Apple
✅ Search results for "Apple": [
  {symbol: "AAPL", description: "Apple Inc."},
  {symbol: "APPL", description: "Appleton Inc."},
  ...
]

📊 Fetching quote for AAPL...
✅ Got quote for AAPL: $195.45
```

## Troubleshooting

### "No results found"
- Try a different company name
- Try the exact stock symbol
- For Indian stocks, try without the .NS suffix first

### "Stock card shows No data"
- Symbol format might not be supported by Finnhub
- Try searching with a different name
- Check console for specific API error

### "Error fetching quote"
- API key might be invalid (check .env.local)
- Finnhub free tier has 60 calls/minute limit
- Try again in a few seconds if rate limited

## API Rate Limits

Finnhub Free Plan: 60 API calls per minute
- Stocks auto-refresh every 30 seconds (uses 2 stocks × 1 call/30sec)
- Each stock detail modal uses ~3 calls (quote, profile, news)

## Next Steps

1. Get your free Finnhub API key: https://finnhub.io/register/free
2. Update `.env.local` with your complete API key
3. Restart dev server: `npm run dev`
4. Test with the default US stocks first
5. Then try adding custom stocks using search
