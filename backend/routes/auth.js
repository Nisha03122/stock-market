import express from 'express';

const router = express.Router();

// Register route - Save user to MongoDB
router.post('/register', async (req, res) => {
  try {
    const {
      firebaseUID,
      firstName,
      lastName,
      email,
      phone,
      panNumber,
      bankAccount,
    } = req.body;

    const usersCollection = req.db.collection('users');

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ firebaseUID });
    
    if (existingUser) {
      // Update existing user
      await usersCollection.updateOne(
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
      
      return res.json({
        message: 'User profile updated',
        user: existingUser,
      });
    }

    // Create new user
    const newUser = {
      firebaseUID,
      firstName,
      lastName,
      email,
      phone: phone || null,
      panNumber: panNumber || null,
      bankAccount: bankAccount || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await usersCollection.insertOne(newUser);

    res.status(201).json({
      message: 'User registered successfully',
      userId: result.insertedId,
      user: newUser,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login route - Verify user exists and return token
router.post('/login', async (req, res) => {
  try {
    const { email } = req.body;
    const firebaseUID = req.user.uid;

    const usersCollection = req.db.collection('users');

    // Find user by email and Firebase UID
    const user = await usersCollection.findOne({ email, firebaseUID });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update last login
    await usersCollection.updateOne(
      { firebaseUID },
      { $set: { lastLogin: new Date() } }
    );

    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        firebaseUID: user.firebaseUID,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        panNumber: user.panNumber,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
