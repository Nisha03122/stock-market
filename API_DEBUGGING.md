# 🔧 Debugging Stock API Issues

## Error: "Failed to fetch quote"

Your Finnhub API is not working. Here's how to fix it:

---

## ✅ Step 1: Verify Your API Key

### Check in `.env.local`
```bash
# Should look like:
VITE_FINNHUB_API_KEY=c1a2b3c4d5e6f7g8h9i0j1k2l3m4
```

⚠️ **Your API key**: `d7924mpr01qp0fl6tv5gd7924mpr01qp0fl6tv60`

**This looks incomplete!** Finnhub API keys are typically 32+ characters.

### Get a Fresh API Key
1. Go to https://finnhub.io/register/free
2. Sign up with your email
3. **Verify email** (check spam folder!)
4. Go to Dashboard
5. Copy API key (entire thing)
6. Paste in `.env.local`

---

## ✅ Step 2: Restart Dev Server

After updating `.env.local`, you **MUST restart**:

```bash
# In vite-project terminal:
1. Press Ctrl+C to stop
2. npm run dev
3. Wait for "ready" message
```

**Important:** Vite only loads `.env.local` on startup!

---

## ✅ Step 3: Test API in Browser Console

Open **Developer Tools** (F12) and paste:

```javascript
// Check if API key loaded
console.log('API Key:', import.meta.env.VITE_FINNHUB_API_KEY);

// Test direct API call
fetch('https://finnhub.io/api/v1/quote?symbol=INFY.NS&token=' + import.meta.env.VITE_FINNHUB_API_KEY)
  .then(r => r.json())
  .then(d => console.log('Response:', d))
  .catch(e => console.error('Error:', e));
```

Look for:
- ✅ API key shows (not empty)
- ✅ Response has data with `c` (current price)
- ❌ Error message (write it down!)

---

## 🐛 Common Issues & Fixes

### Issue 1: "API key not found"
```
Cause: Missing VITE_FINNHUB_API_KEY in .env.local
Fix:
1. Add line: VITE_FINNHUB_API_KEY=your_key
2. Restart server
3. Hard refresh browser (Ctrl+Shift+R)
```

### Issue 2: "API returned 401"
```
Cause: Invalid or expired API key
Fix:
1. Get new key from https://finnhub.io
2. Replace in .env.local
3. Restart server
```

### Issue 3: "API returned 429"
```
Cause: Rate limit exceeded (60 calls/min limit)
Fix:
1. Wait 60 seconds
2. Refresh page (only loads 8 stocks = 4 calls)
3. Change refresh interval in StockCard.jsx
   Change 30000 to 60000 (30s to 60s)
```

### Issue 4: "API returned 404"
```
Cause: Stock symbol not found
Fix:
1. Check symbol format (e.g., INFY.NS not INFY)
2. Remove custom stocks and use defaults
3. Try US stock: AAPL instead
```

### Issue 5: Empty data / "No data available"
```
Cause: Delayed market data or symbol issue
Fix:
1. Check if market is open (9:15 AM - 3:30 PM IST)
2. Verify symbol with Finnhub search
3. Try US stock: MSFT, GOOGL, AAPL
```

---

## 🧪 Test Steps

### 1. Check Console Logs
```
Open DevTools (F12) → Console tab
Look for messages starting with ❌ or ⚠️
Note the API key shown
```

### 2. Check Network Requests
```
Open DevTools (F12) → Network tab
Reload page
Look for https://finnhub.io/api/v1/quote
Click it → Response tab
Should see {"c": 3000.50, "o": 2950, ...}
```

### 3. Check .env.local File
```bash
# Verify format
cat vite-project/.env.local

# Should show:
VITE_API_URL=http://localhost:5000
VITE_FINNHUB_API_KEY=abc123...
```

---

## 🔑 Valid API Key Format

Finnhub API keys look like:
```
c1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8
```

**Your key** (`d7924mpr01qp0fl6tv5gd7924mpr01qp0fl6tv60`) appears to have:
- ✓ Correct length appearance
- But might be **truncated** or **corrupted**

**Action:** Get a fresh key from Finnhub!

---

## ✨ Quick Fix Checklist

- [ ] Go to https://finnhub.io/register/free
- [ ] Sign up and verify email
- [ ] Copy complete API key
- [ ] Update `.env.local` with full key
- [ ] Stop dev server (Ctrl+C)
- [ ] Run `npm run dev`
- [ ] Hard refresh browser (Ctrl+Shift+R)
- [ ] Check F12 console for messages
- [ ] Try loading dashboard

---

## 📋 Stock Symbols to Test

**Working Indian stocks:**
```
RELIANCE.NS    ✓ Reliance Industries
TCS.NS         ✓ Tata Consultancy
INFY.NS        ✓ Infosys
HDFC.NS        ✓ HDFC Bank
```

**If Indian stocks fail, try US stocks:**
```
AAPL           ✓ Apple
MSFT           ✓ Microsoft
GOOGL          ✓ Google
TSLA           ✓ Tesla
```

---

## 🎯 Firewall / CORS Issues

If you see "Failed to fetch" but console shows different error:

### Solution 1: Use CORS Proxy (Development Only)
Edit `finnhubService.js`:
```javascript
// Add this at the top
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';

// Then in getStockQuote:
const url = `${CORS_PROXY}${FINNHUB_API_URL}/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`;
```

### Solution 2: Use Backend Proxy
Create backend endpoint that calls Finnhub and return to frontend.

### Solution 3: Check Firewall
- Is internet working?
- Can you access https://finnhub.io?
- Try in different browser/incognito

---

## 📞 Still Stuck?

Share these details:
1. What's in your `.env.local`
2. Console error message (F12 → Console)
3. Network response (F12 → Network → quote request)
4. Stock symbol you're testing with
5. Your operating system

---

## 🚀 Once Fixed

After getting API key working:
- All 8 stocks will load in 2-3 seconds
- Prices auto-refresh every 30 seconds
- Click stock to see details
- Search bar to add more stocks

---

**Current Status:** ❌ API not responding
**Next Steps:** Follow checklist above ☝️

Good luck! Let me know if you need more help! 🎉
