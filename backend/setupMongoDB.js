import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

async function setupMongoDB() {
  const client = new MongoClient(process.env.MONGODB_URI);
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas');
    
    const db = client.db('stock-in');
    
    // Create collections
    console.log('\n📦 Creating collections...');
    
    const collections = [
      { name: 'users', indexes: [{ field: 'email', unique: true }, { field: 'firebaseUID', unique: true }] },
      { name: 'portfolios', indexes: [{ field: 'userId', unique: false }] },
      { name: 'transactions', indexes: [{ field: 'userId', unique: false }, { field: 'createdAt', unique: false }] },
      { name: 'watchlist', indexes: [{ field: 'userId', unique: false }] },
      { name: 'alerts', indexes: [{ field: 'userId', unique: false }] },
    ];
    
    for (const collection of collections) {
      try {
        await db.createCollection(collection.name);
        console.log(`   ✓ Created collection: ${collection.name}`);
      } catch (error) {
        if (error.codeName === 'NamespaceExists') {
          console.log(`   ℹ Collection already exists: ${collection.name}`);
        } else {
          throw error;
        }
      }
    }
    
    // Create indexes
    console.log('\n📑 Creating indexes...');
    
    const usersCollection = db.collection('users');
    await usersCollection.createIndex({ email: 1 }, { unique: true });
    console.log('   ✓ Index created: users.email (unique)');
    
    await usersCollection.createIndex({ firebaseUID: 1 }, { unique: true });
    console.log('   ✓ Index created: users.firebaseUID (unique)');
    
    const portfoliosCollection = db.collection('portfolios');
    await portfoliosCollection.createIndex({ userId: 1 });
    console.log('   ✓ Index created: portfolios.userId');
    
    const transactionsCollection = db.collection('transactions');
    await transactionsCollection.createIndex({ userId: 1 });
    console.log('   ✓ Index created: transactions.userId');
    
    await transactionsCollection.createIndex({ createdAt: -1 });
    console.log('   ✓ Index created: transactions.createdAt');
    
    const watchlistCollection = db.collection('watchlist');
    await watchlistCollection.createIndex({ userId: 1 });
    console.log('   ✓ Index created: watchlist.userId');
    
    const alertsCollection = db.collection('alerts');
    await alertsCollection.createIndex({ userId: 1 });
    console.log('   ✓ Index created: alerts.userId');
    
    console.log('\n✅ MongoDB setup completed successfully!');
    console.log('\n📊 Collections created:');
    console.log('   • users');
    console.log('   • portfolios');
    console.log('   • transactions');
    console.log('   • watchlist');
    console.log('   • alerts');
    
    console.log('\nYou can now start the server with: npm run dev');
    
  } catch (error) {
    console.error('❌ Error setting up MongoDB:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

setupMongoDB();
