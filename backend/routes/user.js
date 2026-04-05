import express from 'express';

const router = express.Router();

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;
    
    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;
    const { firstName, lastName, phone, panNumber, bankAccount } = req.body;

    const usersCollection = req.db.collection('users');

    const result = await usersCollection.updateOne(
      { firebaseUID },
      {
        $set: {
          firstName,
          lastName,
          phone,
          panNumber,
          bankAccount,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = await usersCollection.findOne({ firebaseUID });
    res.json({ message: 'Profile updated', user: updatedUser });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user portfolio
router.get('/portfolio', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;

    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const portfolioCollection = req.db.collection('portfolios');
    const portfolio = await portfolioCollection.findOne({ userId: user._id });

    res.json(portfolio || {});
  } catch (error) {
    console.error('Portfolio fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

// Get user transactions
router.get('/transactions', async (req, res) => {
  try {
    const firebaseUID = req.user.uid;
    const { page = 1, limit = 10 } = req.query;

    const usersCollection = req.db.collection('users');
    const user = await usersCollection.findOne({ firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const transactionsCollection = req.db.collection('transactions');
    const transactions = await transactionsCollection
      .find({ userId: user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .toArray();

    const total = await transactionsCollection.countDocuments({ userId: user._id });

    res.json({
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Transactions fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

export default router;
