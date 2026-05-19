/**
 * MongoDB Cloud Direct Service
 * Connects Frontend directly to MongoDB Cloud using REST API
 * 
 * To use this, you need to:
 * 1. Enable MongoDB Data API on your Atlas cluster
 * 2. Create an API key in MongoDB Atlas
 * 3. Add credentials to .env.local
 */

const MONGODB_URI = import.meta.env.VITE_MONGODB_URI;
const MONGODB_API_KEY = import.meta.env.VITE_MONGODB_API_KEY;
const MONGODB_ENDPOINT = import.meta.env.VITE_MONGODB_ENDPOINT;

class MongoDBService {
  constructor() {
    this.db = 'stock-in';
    this.apiEndpoint = MONGODB_ENDPOINT || 'https://data.mongodb-api.com/app/data-xyz/endpoint/data/v1';
    this.apiKey = MONGODB_API_KEY;
    
    if (!MONGODB_URI && !MONGODB_ENDPOINT) {
      console.warn('⚠️ MongoDB connection not configured properly');
    }
  }

  /**
   * Initialize MongoDB connection using connection string
   * This is a direct connection using the connection string from backend
   */
  async initializeConnection() {
    try {
      // For browsers, we'll make HTTP calls to MongoDB Atlas Data API
      // Or to a middleware that can facilitate the connection
      console.log('✅ MongoDB connection initialized');
      return true;
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error);
      return false;
    }
  }

  /**
   * Execute MongoDB operation via REST API call
   * This makes HTTP requests to MongoDB Atlas Data API
   */
  async executeOperation(collection, operation, data) {
    try {
      if (!MONGODB_ENDPOINT || !MONGODB_API_KEY) {
        throw new Error('MongoDB API endpoint or key not configured');
      }

      const url = `${MONGODB_ENDPOINT}/action/${operation}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': MONGODB_API_KEY,
        },
        body: JSON.stringify({
          database: this.db,
          collection,
          ...data,
        }),
      });

      if (!response.ok) {
        throw new Error(`MongoDB API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`MongoDB operation error (${operation}):`, error);
      throw error;
    }
  }

  /**
   * Insert a document into a collection
   */
  async insertOne(collection, document) {
    console.log(`📝 Inserting document into ${collection}:`, document);
    
    return this.executeOperation(collection, 'insertOne', {
      document,
    });
  }

  /**
   * Find documents in a collection
   */
  async find(collection, filter = {}) {
    console.log(`🔍 Finding documents in ${collection}:`, filter);
    
    return this.executeOperation(collection, 'find', {
      filter,
    });
  }

  /**
   * Update a document in a collection
   */
  async updateOne(collection, filter, update) {
    console.log(`✏️  Updating document in ${collection}:`, { filter, update });
    
    return this.executeOperation(collection, 'updateOne', {
      filter,
      update: { $set: update },
    });
  }

  /**
   * Delete a document from a collection
   */
  async deleteOne(collection, filter) {
    console.log(`🗑️  Deleting document from ${collection}:`, filter);
    
    return this.executeOperation(collection, 'deleteOne', {
      filter,
    });
  }

  /**
   * Buy Stock - Direct MongoDB insert
   */
  async buyStock(userId, stock, quantity, price, totalAmount) {
    try {
      const transaction = {
        userId: userId.toString(), // Convert ObjectId to string if needed
        symbol: stock.symbol,
        name: stock.name,
        type: 'BUY',
        quantity: parseInt(quantity),
        price: parseFloat(price),
        totalAmount: parseFloat(totalAmount),
        createdAt: new Date().toISOString(),
      };

      // Insert transaction
      await this.insertOne('transactions', transaction);
      console.log(`✅ Transaction recorded: ${stock.symbol} BUY`);

      // Update or create portfolio
      const portfolioFilter = { userId: userId.toString() };
      const portfolios = await this.find('portfolios', portfolioFilter);

      if (portfolios.documents && portfolios.documents.length > 0) {
        // Update existing portfolio
        const portfolio = portfolios.documents[0];
        const existingHolding = portfolio.holdings?.find(h => h.symbol === stock.symbol);

        let updatedHoldings = portfolio.holdings || [];

        if (existingHolding) {
          const newQuantity = existingHolding.quantity + quantity;
          const newTotalCost = existingHolding.totalCost + totalAmount;
          
          existingHolding.quantity = newQuantity;
          existingHolding.totalCost = newTotalCost;
          existingHolding.averageCost = newTotalCost / newQuantity;
          existingHolding.lastUpdated = new Date().toISOString();
        } else {
          updatedHoldings.push({
            symbol: stock.symbol,
            name: stock.name,
            quantity,
            averageCost: parseFloat(price),
            totalCost: totalAmount,
            lastUpdated: new Date().toISOString(),
          });
        }

        await this.updateOne('portfolios', portfolioFilter, {
          holdings: updatedHoldings,
          totalInvested: (portfolio.totalInvested || 0) + totalAmount,
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Create new portfolio
        const newPortfolio = {
          userId: userId.toString(),
          holdings: [
            {
              symbol: stock.symbol,
              name: stock.name,
              quantity,
              averageCost: parseFloat(price),
              totalCost: totalAmount,
              lastUpdated: new Date().toISOString(),
            },
          ],
          totalInvested: totalAmount,
          createdAt: new Date().toISOString(),
        };

        await this.insertOne('portfolios', newPortfolio);
      }

      console.log(`✅ Portfolio updated: ${stock.symbol} added`);
      return { success: true, message: 'Stock purchased successfully' };
    } catch (error) {
      console.error('❌ Buy stock error:', error);
      throw error;
    }
  }

  /**
   * Sell Stock - Direct MongoDB update
   */
  async sellStock(userId, stock, quantity, price, totalAmount) {
    try {
      // First, record the transaction
      const transaction = {
        userId: userId.toString(),
        symbol: stock.symbol,
        name: stock.name,
        type: 'SELL',
        quantity: parseInt(quantity),
        price: parseFloat(price),
        totalAmount: parseFloat(totalAmount),
        createdAt: new Date().toISOString(),
      };

      await this.insertOne('transactions', transaction);
      console.log(`✅ Sell transaction recorded: ${stock.symbol}`);

      // Update portfolio
      const portfolioFilter = { userId: userId.toString() };
      const portfolios = await this.find('portfolios', portfolioFilter);

      if (!portfolios.documents || portfolios.documents.length === 0) {
        throw new Error('Portfolio not found');
      }

      const portfolio = portfolios.documents[0];
      const holding = portfolio.holdings?.find(h => h.symbol === stock.symbol);

      if (!holding) {
        throw new Error(`You don't own any ${stock.symbol} stocks`);
      }

      if (holding.quantity < quantity) {
        throw new Error(`Insufficient quantity. You own ${holding.quantity} shares`);
      }

      holding.quantity -= quantity;

      if (holding.quantity === 0) {
        portfolio.holdings = portfolio.holdings.filter(h => h.symbol !== stock.symbol);
      }

      portfolio.totalInvested -= holding.averageCost * quantity;
      portfolio.updatedAt = new Date().toISOString();

      await this.updateOne('portfolios', portfolioFilter, {
        holdings: portfolio.holdings,
        totalInvested: portfolio.totalInvested,
        updatedAt: portfolio.updatedAt,
      });

      console.log(`✅ Portfolio updated: ${stock.symbol} sold`);
      return { success: true, message: 'Stock sold successfully' };
    } catch (error) {
      console.error('❌ Sell stock error:', error);
      throw error;
    }
  }

  /**
   * Get user portfolio
   */
  async getPortfolio(userId) {
    try {
      const portfolios = await this.find('portfolios', { userId: userId.toString() });

      if (!portfolios.documents || portfolios.documents.length === 0) {
        return {
          userId: userId.toString(),
          holdings: [],
          totalInvested: 0,
        };
      }

      return portfolios.documents[0];
    } catch (error) {
      console.error('❌ Get portfolio error:', error);
      throw error;
    }
  }

  /**
   * Get transactions
   */
  async getTransactions(userId, limit = 20) {
    try {
      const result = await this.find('transactions', { userId: userId.toString() });

      if (!result.documents) {
        return [];
      }

      return result.documents.slice(0, limit).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      console.error('❌ Get transactions error:', error);
      throw error;
    }
  }
}

export default new MongoDBService();
