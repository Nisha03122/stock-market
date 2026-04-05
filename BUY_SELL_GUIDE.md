# Buy/Sell Stocks & Portfolio Management Guide

## 🎯 Overview

You now have a complete buy/sell trading system with:
- **Buy Stocks**: Add stocks to your portfolio
- **Sell Stocks**: Sell stocks from your holdings
- **Portfolio Management**: View all holdings with details
- **Transaction History**: Track all your trades
- **Data Isolation**: Each user has completely separate data in MongoDB

## 🚀 Getting Started

### Start the Backend Server
```bash
cd backend
npm install
npm run dev
```

The server will run on `http://localhost:5000` and automatically create MongoDB collections.

### Start the Frontend
```bash
cd vite-project
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 📖 How to Use

### 1. Login/Signup

Register a new account with your details:
- First Name & Last Name
- Email & Password
- Phone Number
- PAN Number (for trading)
- Bank Account (for deposits)

Each user gets a completely separate, clean MongoDB environment. Your data is isolated and cannot be accessed by other users.

### 2. Buy Stocks

**From Market Tab:**
1. Click on any stock card
2. A detail modal opens showing:
   - Current price
   - Company information
   - Market details (high, low, open, etc.)
   - Latest news
   - **🔼 Buy Stock** button

3. Click "🔼 Buy Stock"
4. Enter:
   - **Quantity**: Number of shares to buy
   - **Price**: Price per share (defaults to current price)
5. Review the total amount
6. Click "✅ Confirm Buy"
7. Success! Stock added to your portfolio

**Example:**
```
Buy 10 shares of AAPL @ $195.50
Total: $1,955.00
```

### 3. Sell Stocks

**From Market Tab:**
1. Click on stock you own
2. Click "🔽 Sell Stock"
3. Enter:
   - **Quantity**: Shares to sell (max = shares you own)
   - **Price**: Sale price per share
4. Confirm and sell

**Validations:**
- Can't sell more shares than you own
- Price and quantity must be positive
- If you sell all shares, they're removed from portfolio

### 4. View Portfolio

**From Dashboard:**
1. Click "**Portfolio**" tab on navbar
2. See two sections:
   - **Holdings**: All your stocks with details
   - **Transactions**: Buy/sell history

**Holdings Card Shows:**
- Stock symbol and name
- Quantity owned
- Average cost per share
- Total cost invested
- Last updated date

**Transactions Show:**
- Buy/Sell indicator (🔼 🔽)
- Stock symbol and quantity
- Price per share
- Total amount
- Profit/Loss (for sells)
- Transaction date & time

### 5. Portfolio Statistics

The portfolio page displays:
- **Total Invested**: Sum of all purchases minus sales
- **Total Holdings**: Number of different stocks you own
- **Total Shares**: Sum of all shares across all stocks

## 📊 Data Structure

### MongoDB Collections

#### Users Collection
```javascript
{
  _id: ObjectId,
  firebaseUID: "unique_firebase_id",
  email: "user@example.com",
  firstName: "John",
  lastName: "Doe",
  phone: "1234567890",
  panNumber: "ABCDE1234F",
  bankAccount: "1234567890123456",
  createdAt: Date,
  updatedAt: Date
}
```

#### Portfolios Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,  // References users collection
  holdings: [
    {
      symbol: "AAPL",
      name: "Apple Inc.",
      quantity: 10,
      averageCost: 195.50,
      totalCost: 1955.00,
      lastUpdated: Date
    }
  ],
  totalInvested: 1955.00,
  createdAt: Date,
  updatedAt: Date
}
```

#### Transactions Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,  // References users collection
  symbol: "AAPL",
  name: "Apple Inc.",
  type: "BUY",  // or "SELL"
  quantity: 10,
  price: 195.50,
  totalAmount: 1955.00,
  costBasis: 1955.00,  // Only for SELL
  profitLoss: 50.00,   // Only for SELL
  createdAt: Date
}
```

## 🔐 Data Isolation

**Each user has:**
- ✅ Separate portfolio records
- ✅ Separate transaction history
- ✅ No access to other users' data
- ✅ Data protected by Firebase authentication

**How it works:**
1. User logs in with email/password
2. Firebase creates a unique `firebaseUID`
3. All transactions link to this user's ID
4. Backend verifies token on every API call
5. Only returns data belonging to logged-in user

## 🔌 API Endpoints

All endpoints require `Authorization: Bearer {firebaseToken}` header

### Buy Stock
```
POST /api/portfolio/buy
Body: {
  symbol: "AAPL",
  name: "Apple Inc.",
  quantity: 10,
  price: 195.50,
  totalAmount: 1955.00
}
```

### Sell Stock
```
POST /api/portfolio/sell
Body: {
  symbol: "AAPL",
  name: "Apple Inc.",
  quantity: 5,
  price: 200.00,
  totalAmount: 1000.00
}
```

### Get Portfolio
```
GET /api/portfolio/portfolio
Returns: {
  userId: ObjectId,
  holdings: [...],
  totalInvested: 0
}
```

### Get Portfolio Summary
```
GET /api/portfolio/summary
Returns: {
  totalInvested: 0,
  totalHoldings: 0,
  holdings: [...]
}
```

### Get Transactions
```
GET /api/portfolio/transactions?page=1&limit=20
Returns: {
  transactions: [...],
  pagination: {
    total: 0,
    page: 1,
    limit: 20,
    pages: 0
  }
}
```

## 📈 Features Included

✅ **Buy Stocks**
- Enter quantity and price
- Automatic total calculation
- Real-time form validation

✅ **Sell Stocks**
- Prevent overselling
- Track profit/loss
- Update holdings

✅ **Portfolio View**
- Holdings overview
- Transaction history
- Statistics dashboard

✅ **Data Security**
- Per-user data isolation
- Firebase authentication
- Backend token verification

✅ **Error Handling**
- Insufficient quantity validation
- Invalid price/quantity checks
- User-friendly error messages

✅ **User Experience**
- Beautiful modal forms
- Loading states
- Success confirmations
- Responsive design

## 🐛 Troubleshooting

### "User not found" Error
- Make sure you're logged in with a valid user account
- Create a new account if you haven't registered

### "No portfolio found" Error (when selling)
- You need to buy stocks first before selling
- The sell endpoint creates a portfolio if it doesn't exist

### "Insufficient quantity" Error
- You're trying to sell more shares than you own
- Check your portfolio to see current holdings

### Transactions Not Showing
- Refresh the portfolio page (click "🔄 Refresh" button)
- Make sure you're logged in as the correct user

### MongoDB Connection Error
- Make sure MongoDB URI is set in `backend/.env`
- Verify internet connection for MongoDB Atlas
- Check connection string is correct

## 📝 Testing Checklist

- [ ] Create new user account
- [ ] View stock in market
- [ ] Buy a stock from detail modal
- [ ] Confirm transaction created
- [ ] View portfolio holdings
- [ ] Sell half the shares
- [ ] Verify remaining quantity updated
- [ ] Check transaction history
- [ ] Logout and login with same account
- [ ] Verify portfolio data persists
- [ ] Create second user account
- [ ] Verify first user's data not visible
- [ ] Verify each user has separate portfolio

## 🎓 Next Steps

**Features you can add:**
1. **Watchlist**: Save favorite stocks
2. **Price Alerts**: Get notified at target prices
3. **Charts**: View historical price trends
4. **Tax Reports**: Calculate capital gains
5. **Multiple Portfolios**: Segregate strategies
6. **Paper Trading**: Practice without real money

## 📞 Support

If you encounter issues:
1. Check browser console for error messages (F12)
2. Check backend terminal for API errors
3. Verify MongoDB connection string
4. Verify Finnhub API key is valid
5. Ensure Firebase credentials are correct

Happy trading! 📈
