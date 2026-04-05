import express from 'express';
import { ObjectId } from 'mongodb';

const router = express.Router();

/**
 * BUY STOCK - Create a transaction and update portfolio
 */
router.post('/buy', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;
    const { symbol, name, quantity, price, totalAmount } = req.body;

    // Validation
    if (!symbol || !quantity || !price) {
      return res.status(400).json({ error: 'Missing required fields: symbol, quantity, price' });
    }

    if (quantity <= 0 || price <= 0 || totalAmount <= 0) {
      return res.status(400).json({ error: 'Quantity, price, and total amount must be positive' });
    }

    // Get user from database
    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userId = user._id;
    const transactionsCollection = req.db.collection('transactions');
    const portfoliosCollection = req.db.collection('portfolios');

    // Create transaction record
    const transaction = {
      userId,
      symbol,
      name,
      type: 'BUY',
      quantity,
      price,
      totalAmount,
      createdAt: new Date(),
    };

    const transactionResult = await transactionsCollection.insertOne(transaction);
    console.log(`✅ Buy transaction created: ${symbol} x${quantity} @ $${price}`);

    // Get or create portfolio entry
    let portfolio = await portfoliosCollection.findOne({ userId });

    if (!portfolio) {
      // Create new portfolio
      portfolio = {
        userId,
        holdings: [],
        totalInvested: 0,
        createdAt: new Date(),
      };
    }

    // Update holdings
    const existingHolding = portfolio.holdings.find(h => h.symbol === symbol);

    if (existingHolding) {
      // Update existing holding
      const newQuantity = existingHolding.quantity + quantity;
      const newTotalCost = existingHolding.totalCost + totalAmount;
      const newAverageCost = newTotalCost / newQuantity;

      existingHolding.quantity = newQuantity;
      existingHolding.totalCost = newTotalCost;
      existingHolding.averageCost = newAverageCost;
      existingHolding.lastUpdated = new Date();
      existingHolding.name = name;
    } else {
      // Create new holding
      portfolio.holdings.push({
        symbol,
        name,
        quantity,
        averageCost: price,
        totalCost: totalAmount,
        lastUpdated: new Date(),
      });
    }

    // Update total invested
    portfolio.totalInvested += totalAmount;
    portfolio.updatedAt = new Date();

    // Save portfolio
    if (portfolio._id) {
      await portfoliosCollection.updateOne(
        { _id: portfolio._id },
        { $set: portfolio }
      );
    } else {
      await portfoliosCollection.insertOne(portfolio);
    }

    res.json({
      message: 'Stock purchased successfully',
      transaction: { _id: transactionResult.insertedId, ...transaction },
      portfolio,
    });
  } catch (error) {
    console.error('Buy transaction error:', error);
    res.status(500).json({ error: 'Failed to complete purchase' });
  }
});

/**
 * SELL STOCK - Create a transaction and update portfolio
 */
router.post('/sell', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;
    const { symbol, name, quantity, price, totalAmount } = req.body;

    // Validation
    if (!symbol || !quantity || !price) {
      return res.status(400).json({ error: 'Missing required fields: symbol, quantity, price' });
    }

    if (quantity <= 0 || price <= 0 || totalAmount <= 0) {
      return res.status(400).json({ error: 'Quantity, price, and total amount must be positive' });
    }

    // Get user from database
    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userId = user._id;
    const portfoliosCollection = req.db.collection('portfolios');
    const transactionsCollection = req.db.collection('transactions');

    // Get portfolio
    const portfolio = await portfoliosCollection.findOne({ userId });

    if (!portfolio) {
      return res.status(400).json({ error: 'No portfolio found. Purchase stocks first.' });
    }

    // Find holding
    const holding = portfolio.holdings.find(h => h.symbol === symbol);

    if (!holding) {
      return res.status(400).json({ error: `You don't own any ${symbol} stocks` });
    }

    if (holding.quantity < quantity) {
      return res.status(400).json({
        error: `Insufficient quantity. You own ${holding.quantity} ${symbol} shares`,
      });
    }

    // Create transaction record
    const transaction = {
      userId,
      symbol,
      name,
      type: 'SELL',
      quantity,
      price,
      totalAmount,
      costBasis: holding.averageCost * quantity,
      profitLoss: totalAmount - holding.averageCost * quantity,
      createdAt: new Date(),
    };

    await transactionsCollection.insertOne(transaction);
    console.log(`✅ Sell transaction created: ${symbol} x${quantity} @ $${price}`);

    // Update holding
    holding.quantity -= quantity;

    if (holding.quantity === 0) {
      // Remove holding if quantity is 0
      portfolio.holdings = portfolio.holdings.filter(h => h.symbol !== symbol);
    } else {
      // Update last updated timestamp
      holding.lastUpdated = new Date();
    }

    // Update total invested
    const costOfSoldShares = holding.averageCost * quantity;
    portfolio.totalInvested -= costOfSoldShares;
    portfolio.updatedAt = new Date();

    // Save portfolio
    await portfoliosCollection.updateOne(
      { _id: portfolio._id },
      { $set: portfolio }
    );

    res.json({
      message: 'Stock sold successfully',
      transaction,
      portfolio,
    });
  } catch (error) {
    console.error('Sell transaction error:', error);
    res.status(500).json({ error: 'Failed to complete sale' });
  }
});

/**
 * GET PORTFOLIO - Retrieve user's portfolio with all holdings
 */
router.get('/portfolio', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;

    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const portfoliosCollection = req.db.collection('portfolios');
    const portfolio = await portfoliosCollection.findOne({ userId: user._id });

    if (!portfolio) {
      // Return empty portfolio for new user
      return res.json({
        userId: user._id,
        holdings: [],
        totalInvested: 0,
      });
    }

    res.json(portfolio);
  } catch (error) {
    console.error('Portfolio fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

/**
 * GET PORTFOLIO SUMMARY - Quick stats
 */
router.get('/summary', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;

    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const portfoliosCollection = req.db.collection('portfolios');
    const portfolio = await portfoliosCollection.findOne({ userId: user._id });

    if (!portfolio) {
      return res.json({
        totalInvested: 0,
        totalHoldings: 0,
        totalValue: 0,
        unrealizedGain: 0,
      });
    }

    const totalHoldings = portfolio.holdings.length;
    const totalInvested = portfolio.totalInvested || 0;

    res.json({
      totalInvested,
      totalHoldings,
      holdings: portfolio.holdings,
    });
  } catch (error) {
    console.error('Portfolio summary error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio summary' });
  }
});

/**
 * GET USER TRANSACTIONS - Transaction history
 */
router.get('/transactions', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;
    const { page = 1, limit = 20 } = req.query;

    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const transactionsCollection = req.db.collection('transactions');
    const transactions = await transactionsCollection
      .find({ userId: user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .toArray();

    const total = await transactionsCollection.countDocuments({ userId: user._id });

    res.json({
      transactions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Transactions fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

export default router;
