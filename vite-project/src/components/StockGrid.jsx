import React, { useState } from 'react';
import StockCard from './StockCard';
import StockDetailModal from './StockDetailModal';
import { POPULAR_STOCKS, searchSymbol } from '../services/finnhubService';
import '../styles/StockGrid.css';

const StockGrid = () => {
  const [selectedStock, setSelectedStock] = useState(null);
  const [customStocks, setCustomStocks] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (searchInput.trim().length < 1) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchSymbol(searchInput);
      setSearchResults(results.slice(0, 10)); // Show top 10 results
      console.log('Search results:', results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddStock = (result) => {
    const newStock = {
      symbol: result.symbol,
      name: result.description || result.symbol,
    };

    if (!customStocks.some(s => s.symbol === newStock.symbol) &&
        !POPULAR_STOCKS.some(s => s.symbol === newStock.symbol)) {
      setCustomStocks([...customStocks, newStock]);
      console.log(`✅ Added ${newStock.symbol} to custom stocks`);
    }
    
    setSearchInput('');
    setSearchResults([]);
  };

  const handleAddDirectSymbol = () => {
    if (searchInput.trim()) {
      const newStock = {
        symbol: searchInput.toUpperCase(),
        name: searchInput.toUpperCase(),
      };
      if (!customStocks.some(s => s.symbol === newStock.symbol) &&
          !POPULAR_STOCKS.some(s => s.symbol === newStock.symbol)) {
        setCustomStocks([...customStocks, newStock]);
        console.log(`✅ Added ${newStock.symbol} (direct entry)`);
      }
      setSearchInput('');
      setSearchResults([]);
    }
  };

  const handleRemoveStock = (symbol) => {
    setCustomStocks(customStocks.filter(s => s.symbol !== symbol));
  };

  const allStocks = [...POPULAR_STOCKS, ...customStocks];

  return (
    <div className='stock-grid-container'>
      <div className='stock-header-section'>
        <h2>📊 Stock Market</h2>
        <div className='search-bar'>
          <input
            type='text'
            placeholder='Search stock (e.g., Apple, RELIANCE, TCS)'
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (e.target.value.length > 0) {
                handleSearch();
              } else {
                setSearchResults([]);
              }
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && searchInput.trim()) {
                handleAddDirectSymbol();
              }
            }}
            className='search-input'
          />
          <button onClick={handleAddDirectSymbol} className='add-button'>
            + Add
          </button>
        </div>

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className='search-results'>
            <p className='results-label'>Select a stock:</p>
            <div className='results-list'>
              {searchResults.map((result) => (
                <div
                  key={result.symbol}
                  className='result-item'
                  onClick={() => handleAddStock(result)}
                >
                  <div className='result-symbol'>{result.symbol}</div>
                  <div className='result-name'>{result.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {isSearching && <div className='searching'>🔍 Searching...</div>}
      </div>

      <div className='stocks-grid'>
        {allStocks.map((stock) => (
          <div key={stock.symbol} className='stock-card-wrapper'>
            <StockCard
              symbol={stock.symbol}
              name={stock.name}
              onSelect={() => setSelectedStock(stock)}
            />
            {customStocks.some(s => s.symbol === stock.symbol) && (
              <button
                className='remove-button'
                onClick={() => handleRemoveStock(stock.symbol)}
                title='Remove stock'
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      {selectedStock && (
        <StockDetailModal
          stock={selectedStock}
          onClose={() => setSelectedStock(null)}
        />
      )}
    </div>
  );
};

export default StockGrid;
