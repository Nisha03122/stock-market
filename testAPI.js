import axios from 'axios';

// Test Finnhub API connection
async function testFinnhubAPI() {
  const apiKey = 'd7924mpr01qp0fl6tv5gd7924mpr01qp0fl6tv60';
  const apiUrl = 'https://finnhub.io/api/v1/quote';
  const testSymbol = 'RELIANCE.NS';

  console.log('🧪 Testing Finnhub API...');
  console.log(`API Key: ${apiKey}`);
  console.log(`Symbol: ${testSymbol}`);
  console.log('---');

  try {
    console.log('📡 Sending request...');
    const response = await fetch(
      `${apiUrl}?symbol=${testSymbol}&token=${apiKey}`
    );

    console.log(`✅ Response Status: ${response.status}`);
    
    const data = await response.json();
    console.log('📊 Response Data:', data);

    if (data.c) {
      console.log(`✅ SUCCESS! Current price: ₹${data.c}`);
      console.log(`   Open: ₹${data.o}`);
      console.log(`   High: ₹${data.h}`);
      console.log(`   Low: ₹${data.l}`);
      return true;
    } else if (data.error) {
      console.error(`❌ API Error: ${data.error}`);
      return false;
    } else {
      console.error('❌ Invalid response - no price data');
      console.error('Full response:', data);
      return false;
    }
  } catch (error) {
    console.error('❌ Network Error:', error.message);
    return false;
  }
}

// Run test
testFinnhubAPI().then(success => {
  if (success) {
    console.log('\n✅ API is working! Your setup is correct.');
  } else {
    console.log('\n❌ API test failed. Check the debugging guide.');
  }
});
