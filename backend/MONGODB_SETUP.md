# MongoDB Collections Setup

## Collections Needed for Stock-IN App

### 1. users
Stores user account information
```json
{
  "_id": ObjectId,
  "firebaseUID": String (unique),
  "email": String (unique),
  "firstName": String,
  "lastName": String,
  "phone": String (optional),
  "panNumber": String (optional),
  "bankAccount": String (optional),
  "createdAt": Date,
  "updatedAt": Date,
  "lastLogin": Date
}
```

### 2. portfolios
Stores user investment portfolios
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "name": String,
  "description": String,
  "totalInvested": Number,
  "currentValue": Number,
  "stocks": [
    {
      "symbol": String,
      "quantity": Number,
      "buyPrice": Number,
      "currentPrice": Number,
      "purchaseDate": Date
    }
  ],
  "createdAt": Date,
  "updatedAt": Date
}
```

### 3. transactions
Stores buy/sell transaction history
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "portfolioId": ObjectId,
  "type": String ("BUY" or "SELL"),
  "symbol": String,
  "quantity": Number,
  "price": Number,
  "totalAmount": Number,
  "transactionFee": Number,
  "notes": String,
  "status": String ("PENDING", "COMPLETED", "FAILED"),
  "createdAt": Date,
  "updatedAt": Date
}
```

### 4. watchlist
Stores user's watched stocks
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "stocks": [
    {
      "symbol": String,
      "name": String,
      "addedAt": Date
    }
  ],
  "createdAt": Date,
  "updatedAt": Date
}
```

### 5. alerts
Stores price alerts for stocks
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "symbol": String,
  "targetPrice": Number,
  "type": String ("ABOVE" or "BELOW"),
  "isActive": Boolean,
  "triggered": Boolean,
  "createdAt": Date,
  "triggeredAt": Date (optional)
}
```

## How to Create Collections in MongoDB Atlas

1. Go to https://account.mongodb.com/account
2. Select your "stock-in" database
3. Go to Collections tab
4. Click "Create Database" if not already created
5. Collections will be created automatically when you insert data, OR use MongoDB Compass/CLI:

```bash
# Using MongoDB CLI
# Connect with: mongosh "mongodb+srv://kumarinisha48050_db_user:<password>@stock-in.fdfslfz.mongodb.net/stock-in"

db.createCollection("users")
db.createCollection("portfolios")
db.createCollection("transactions")
db.createCollection("watchlist")
db.createCollection("alerts")

# Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ firebaseUID: 1 }, { unique: true })
db.portfolios.createIndex({ userId: 1 })
db.transactions.createIndex({ userId: 1 })
db.transactions.createIndex({ createdAt: 1 })
db.watchlist.createIndex({ userId: 1 })
db.alerts.createIndex({ userId: 1 })
```

## Collections Automatically Created by Backend

The backend server (server.js) will automatically create indexes when it starts.
The collections themselves will be created automatically when the first document is inserted.
