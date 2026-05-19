# MongoDB Direct Connection Setup Guide

## 🎯 Overview

Your frontend is now configured to write directly to MongoDB Cloud instead of going through the backend API. Choose one of the options below:

## ✅ Option 1: MongoDB Data API (Recommended for Quick Setup)

The Data API allows your frontend to make REST API calls directly to MongoDB. This is the quickest option to get started.

### Step 1: Enable MongoDB Data API on Your Cluster

1. Go to [MongoDB Atlas](https://account.mongodb.com/)
2. Select your "stock-in" cluster
3. Go to **App Services** (or **Realm**)
4. Create a new **Data API** application
5. Enable **Data API**

### Step 2: Get Your API Endpoint

1. In App Services, go to **HTTPS Endpoints**
2. Copy your Data API endpoint (looks like: `https://data.mongodb-api.com/app/data-xyz/endpoint/data/v1`)
3. Add to `.env.local`:
   ```
   VITE_MONGODB_ENDPOINT=https://data.mongodb-api.com/app/data-xyz/endpoint/data/v1
   ```

### Step 3: Create API Key

1. In App Services, go to **Authentication**
2. Enable **API Keys** authentication
3. Create a new API key
4. Copy the key and add to `.env.local`:
   ```
   VITE_MONGODB_API_KEY=your_api_key_here
   ```

### Step 4: Restart Frontend

```bash
npm run dev
```

## ✅ Option 2: MongoDB Realm (Most Secure)

Realm is MongoDB's official solution for frontend applications with built-in security.

### Step 1: Create a Realm Application

1. Go to [MongoDB Atlas](https://account.mongodb.com/)
2. Click **Create App Services** > **Create New App**
3. Name it "stock-trading"
4. Link to your "stock-in" cluster

### Step 2: Enable Authentication

1. Go to **Authentication**
2. Enable "Allow users to log in anonymously" OR use custom authentication
3. Copy your App ID

### Step 3: Install Realm Web SDK

```bash
npm install realm-web
```

### Step 4: Update Frontend Code

The mongodbService.js already has support for Realm. You just need to update it with your App ID:

```javascript
// In mongodbService.js
const REALM_APP_ID = 'your-realm-app-id';
```

### Step 5: Configure .env.local

```
VITE_REALM_APP_ID=your-realm-app-id
```

## ✅ Option 3: Keep Backend API (Fallback)

If you want to use the backend API (localhost:5000), it's already set up and working. The backend properly writes to MongoDB Cloud.

**To use this:**
- Keep `VITE_API_URL=http://localhost:5000`
- Update components to use API calls instead of direct MongoDB
- Start backend: `npm run dev` (in backend folder)

## 🔧 Current Frontend Setup

Your frontend is currently configured to use **Option 1: MongoDB Data API**.

### How It Works

1. **BuySellModal.jsx**: Calls `mongodbService.buyStock()` or `mongodbService.sellStock()`
2. **Portfolio.jsx**: Calls `mongodbService.getPortfolio()` and `mongodbService.getTransactions()`
3. **mongodbService.js**: Makes REST API calls to MongoDB Data API endpoint

### Data Flow

```
Frontend Component
  ↓
mongodbService.js
  ↓ (fetch/axios)
MongoDB Data API
  ↓ (HTTP REST)
MongoDB Atlas Cloud
  ↓
Your Data
```

## 🚀 Quick Start Aftersetup

### 1. Choose Your Option

Pick Option 1 (Data API) or Option 2 (Realm) above and follow the steps.

### 2. Update .env.local

Add your API endpoint and key:
```
VITE_MONGODB_ENDPOINT=https://data.mongodb-api.com/app/data-xyz/endpoint/data/v1
VITE_MONGODB_API_KEY=your_api_key_here
```

### 3. Restart Frontend

```bash
cd vite-project
npm install  # if first time
npm run dev
```

### 4. Test Buy/Sell

1. Open http://localhost:5173
2. Login/Signup
3. Go to Market tab
4. Click a stock → Buy button
5. Enter quantity and price
6. Click Confirm Buy
7. Go to Portfolio tab → should see your holding

### 5. Verify in MongoDB

1. Go to MongoDB Atlas
2. Collections >> stock-in > portfolios
3. See your new portfolio document
4. Check transactions collection for buy record

## 📝 MongoDB Collections Structure

### transactions Collection
```javascript
{
  userId: "firebase_uid",
  symbol: "AAPL",
  name: "Apple Inc.",
  type: "BUY",           // or "SELL"
  quantity: 10,
  price: 195.50,
  totalAmount: 1955.00,
  createdAt: "2026-04-05T10:00:00Z"
}
```

### portfolios Collection
```javascript
{
  userId: "firebase_uid",
  holdings: [
    {
      symbol: "AAPL",
      name: "Apple Inc.",
      quantity: 10,
      averageCost: 195.50,
      totalCost: 1955.00,
      lastUpdated: "2026-04-05T10:00:00Z"
    }
  ],
  totalInvested: 1955.00,
  createdAt: "2026-04-05T10:00:00Z",
  updatedAt: "2026-04-05T10:00:00Z"
}
```

## ⚙️ Switching Between Options

### From Data API to Realm:
1. Install Realm SDK: `npm install realm-web`
2. Update mongodbService.js with Realm imports
3. Add VITE_REALM_APP_ID to .env.local

### From Direct MongoDB to Backend API:
1. Update components to use fetch calls to backend API
2. Keep using localhost:5000
3. Backend handles all MongoDB operations

## 🐛 Troubleshooting

### "MongoDB connection not configured properly"
- Make sure you've filled in `VITE_MONGODB_ENDPOINT` and `VITE_MONGODB_API_KEY`
- Or complete the Realm setup and add `VITE_REALM_APP_ID`

### "MongoDB API error: 401"
- API key is invalid or expired
- Generate a new API key in MongoDB Atlas > App Services

### "Failed to fetch from MongoDB"
- Check CORS settings on MongoDB Data API
- Verify API endpoint is correct
- Check API key permissions

### "User not authenticated"
- Make sure you're logged in with Firebase
- Check that Firebase is properly initialized

### Data Not Appearing in MongoDB
- Check browser console for errors (F12)
- Check MongoDB Atlas collection for documents
- Verify API endpoint and key are correct

## 📚 Additional Resources

- [MongoDB Data API Docs](https://www.mongodb.com/docs/atlas/api/data-api/)
- [MongoDB Realm Web SDK](https://www.mongodb.com/docs/realm/sdk/web/)
- [MongoDB Atlas App Services](https://www.mongodb.com/docs/atlas/app-services/)

## ✨ Success Criteria

After setup, you should:
- ✅ Buy and sell stocks without hitting localhost API
- ✅ See data appear in MongoDB Atlas collections
- ✅ See portfolio update in real-time
- ✅ See transactions recorded with timestamps

Happy trading! 📈
