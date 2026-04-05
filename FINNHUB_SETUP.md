# Finnhub API Integration Guide

## Overview

Finnhub provides real-time stock market data, company information, and news. Perfect for Stock-IN app!

## Step 1: Get Free Finnhub API Key

1. **Visit**: https://finnhub.io/register/free
2. **Sign up** with your email (Free tier available)
3. **Verify** your email
4. **Copy** your API key from dashboard
5. **Key Features**:
   - 60 API calls per minute
   - Historical data
   - Real-time quotes
   - Company information
   - News

## Step 2: Add API Key to Environment

Edit `vite-project/.env.local`:

```
VITE_API_URL=http://localhost:5000
VITE_FINNHUB_API_KEY=YOUR_API_KEY_HERE
```

Replace `YOUR_API_KEY_HERE` with your actual Finnhub API key.

## Step 3: What Data You Get

### Stock Quote
- Current price
- Day high/low
- Previous close
- 52-week high/low

### Company Profile
- Company name
- Website
- Industry
- Country
- Stock exchange

### News
- Latest news headlines
- Article URLs
- Timestamps

### Historical Data
- OHLCV (Open, High, Low, Close, Volume)
- Multiple resolutions (1min, 5min, 15min, 30min, 60min, D, W, M)

## Components Created

### 1. **StockCard.jsx**
- Displays single stock with real-time data
- Shows price changes (green/red)
- Auto-refreshes every 30 seconds
- Click to view details

### 2. **StockGrid.jsx**
- Grid of popular Indian stocks
- Search to add custom stocks
- Remove stocks from view
- Responsive layout

### 3. **StockDetailModal.jsx**
- Detailed stock information
- Full market data
- Company profile
- Latest news
- Action buttons for portfolio/watchlist

## Supported Stocks

### Pre-built Indian Stocks
```javascript
RELIANCE.NS   // Reliance Industries
TCS.NS        // Tata Consultancy Services
INFY.NS       // Infosys
HDFC.NS       // HDFC Bank
WIPRO.NS      // Wipro
MARUTI.NS     // Maruti Suzuki
LT.NS         // Larsen & Toubro
BAJAJFINSV.NS // Bajaj Finserv
```

### Add Custom Stocks
- Type any stock symbol (e.g., `GOOGL`, `MSFT`, `AAPL`)
- Search bar in Stock Market section
- Supports NSE, BSE, and US stocks

## API Endpoints Used

From the `finnhubService.js`:

```javascript
// Get current stock quote
GET /quote?symbol={symbol}&token={apiKey}

// Get company profile
GET /stock/profile2?symbol={symbol}&token={apiKey}

// Get historical data
GET /stock/candle?symbol={symbol}&resolution={res}&from={from}&to={to}&token={apiKey}

// Get company news
GET /company-news?symbol={symbol}&limit=5&token={apiKey}

// Search stocks
GET /search?q={query}&token={apiKey}
```

## Features Implemented

✅ Real-time stock prices
✅ Price change percentage
✅ Day high/low
✅ 52-week high/low
✅ Company information
✅ Latest news
✅ Custom stock search
✅ Auto-refresh every 30 seconds
✅ Beautiful gradient UI
✅ Responsive design
✅ Skeleton loading states
✅ Error handling

## UI Components

### Stock Card
- Compact view of stock data
- Shows symbol, name, and price
- Green/Red for positive/negative movement
- Click for detailed view

### Stock Detail Modal
- Full company information
- Market details grid
- Latest news section
- Add to portfolio/watchlist buttons
- Professional dark overlay

### Dashboard Sections
- Market tab: View all stocks
- Profile tab: User information and account stats
- Tab navigation

## Styling

All components include:
- Beautiful gradients (purple/pink theme)
- Smooth animations
- Hover effects
- Loading states
- Error messages
- Responsive grid layouts
- Mobile-optimized design

## Next Steps (Future Features)

1. **Portfolio Management**
   - Add stocks to portfolio
   - Track holdings
   - Calculate P&L

2. **Watchlist**
   - Save favorite stocks
   - Get alerts when they move

3. **Price Alerts**
   - Set target prices
   - Email/SMS notifications
   - Trigger buy/sell signals

4. **Technical Analysis**
   - Charts and graphs
   - Moving averages
   - RSI, MACD indicators

5. **Historical Data**
   - Display price charts
   - Compare stocks
   - Trend analysis

## Troubleshooting

### No Data Showing
- Check if API key is correctly copied
- Verify `.env.local` file has correct key
- Check browser console for errors
- Restart dev server after changing .env

### "Rate limit exceeded"
- Free tier: 60 calls/minute
- Reduce refresh frequency
- Upgrade to paid plan if needed

### Stock Not Found
- Verify stock symbol (e.g., TCS.NS not TCS)
- Use exact ticker symbol
- Check Finnhub search feature

### Modal Not Closing
- Click outside modal or ✕ button
- Check dev console for JavaScript errors

## API Limitations (Free Tier)

- **Rate limit**: 60 calls per minute
- **Delay**: 15-20 minute delay in real-time data
- **Stocks supported**: Millions (US, Indian, European, etc.)
- **History**: Up to 50 years depending on stock

## Premium Plans (Optional)

If you want:
- Real-time data (no delay)
- More API calls
- Additional endpoints

Visit: https://finnhub.io/pricing

---

**Your Stock-IN app now has live market data! 📈**
