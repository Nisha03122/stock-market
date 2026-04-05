const FINNHUB_API_KEY = import.meta.env.VITE_FINNHUB_API_KEY;
const FINNHUB_API_URL = 'https://finnhub.io/api/v1';

// Debug: Check if API key is set
if (!FINNHUB_API_KEY) {
  console.error('⚠️ FINNHUB_API_KEY not set in .env.local');
}

/**
 * Search for stock symbols using Finnhub search API
 * This returns the correct symbol format to use for other API calls
 */
export const searchSymbol = async (query) => {
  try {
    if (!FINNHUB_API_KEY) {
      throw new Error('API key not configured');
    }

    const url = `${FINNHUB_API_URL}/search?q=${query}&token=${FINNHUB_API_KEY}`;
    console.log(`🔍 Searching for symbol: ${query}`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Search failed: ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`✅ Search results for "${query}":`, data.result);
    return data.result || [];
  } catch (error) {
    console.error(`❌ Error searching symbol ${query}:`, error.message);
    return [];
  }
};

/**
 * Default popular stocks - Using US stocks for maximum reliability
 * These symbols work best with Finnhub API
 */
export const POPULAR_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'META', name: 'Meta Platforms Inc.' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.' },
];

/**
 * Indian stocks - Need to search for correct symbol format first
 * Use searchSymbol('RELIANCE') to get the correct format (might be 'RELIANCE.NS' or just 'RELIANCE')
 */
export const INDIAN_STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries' },
  { symbol: 'TCS', name: 'Tata Consultancy Services' },
  { symbol: 'INFY', name: 'Infosys' },
  { symbol: 'HDFC', name: 'HDFC Bank' },
  { symbol: 'WIPRO', name: 'Wipro' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki' },
  { symbol: 'LT', name: 'Larsen & Toubro' },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv' },
];

/**
 * Fetch stock quote data
 * @param {string} symbol - The stock symbol (call searchSymbol first to get correct format)
 */
export const getStockQuote = async (symbol) => {
  try {
    if (!FINNHUB_API_KEY) {
      throw new Error('API key not configured. Add VITE_FINNHUB_API_KEY to .env.local');
    }

    const url = `${FINNHUB_API_URL}/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`;
    console.log(`📊 Fetching quote for ${symbol}...`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error(`API Error (${response.status}):`, errorData);
      throw new Error(`API returned ${response.status}`);
    }
    
    const data = await response.json();
    
    // Check if data is empty or has error
    if (!data || data.error || !data.c) {
      console.warn(`⚠️ No valid data for ${symbol}:`, data);
      return null;
    }
    
    console.log(`✅ Got quote for ${symbol}: $${data.c}`);
    return data;
  } catch (error) {
    console.error(`❌ Error fetching quote for ${symbol}:`, error.message);
    return null;
  }
};

/**
 * Fetch company profile information
 */
export const getCompanyProfile = async (symbol) => {
  try {
    if (!FINNHUB_API_KEY) {
      throw new Error('API key not configured');
    }

    console.log(`🏢 Fetching profile for ${symbol}...`);
    const url = `${FINNHUB_API_URL}/stock/profile2?symbol=${symbol}&token=${FINNHUB_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }
    
    const data = await response.json();
    console.log(`✅ Got profile for ${symbol}`);
    return data;
  } catch (error) {
    console.error('Error fetching company profile:', error);
    return null;
  }
};

/**
 * Fetch historical OHLC data for charts
 */
export const getHistoricalData = async (symbol, resolution = 'D', from = null, to = null) => {
  try {
    if (!FINNHUB_API_KEY) {
      throw new Error('API key not configured');
    }

    // Default to last 30 days
    if (!to) {
      to = Math.floor(Date.now() / 1000);
    }
    if (!from) {
      from = to - (30 * 24 * 60 * 60);
    }

    const url = `${FINNHUB_API_URL}/stock/candle?symbol=${symbol}&resolution=${resolution}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch historical data');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching historical data:', error);
    return null;
  }
};

/**
 * Get latest news for a stock
 */
export const getStockNews = async (symbol) => {
  try {
    if (!FINNHUB_API_KEY) {
      throw new Error('API key not configured');
    }

    console.log(`📰 Fetching news for ${symbol}...`);
    const url = `${FINNHUB_API_URL}/company-news?symbol=${symbol}&limit=5&token=${FINNHUB_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch news');
    }
    
    const data = await response.json();
    console.log(`✅ Got ${data.length} news items for ${symbol}`);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching stock news:', error);
    return [];
  }
};

/**
 * Get market status for a specific exchange
 */
export const getMarketStatus = async () => {
  try {
    if (!FINNHUB_API_KEY) {
      throw new Error('API key not configured');
    }

    const url = `${FINNHUB_API_URL}/stock/market-status?exchange=US&token=${FINNHUB_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch market status');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching market status:', error);
    return null;
  }
};

/**
 * Search for stocks (returns matching companies with their symbols)
 * Call this to get the exact symbol format to use for other APIs
 */
export const searchStocks = async (query) => {
  try {
    if (!FINNHUB_API_KEY) {
      throw new Error('API key not configured');
    }

    console.log(`🔎 Comprehensive search for: ${query}`);
    const url = `${FINNHUB_API_URL}/search?q=${query}&token=${FINNHUB_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to search stocks');
    }
    
    const data = await response.json();
    console.log(`✅ Found ${data.result?.length || 0} results for "${query}"`, data.result);
    return data;
  } catch (error) {
    console.error('Error searching stocks:', error);
    return { result: [] };
  }
};

export default {
  searchSymbol,
  getStockQuote,
  getCompanyProfile,
  getHistoricalData,
  getStockNews,
  getMarketStatus,
  searchStocks,
  POPULAR_STOCKS,
  INDIAN_STOCKS,
};
