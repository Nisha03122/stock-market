import React, { useState, useEffect } from 'react';
import { getStockQuote } from '../services/finnhubService';
import '../styles/StockCard.css';

const StockCard = ({ symbol, name, onSelect }) => {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStockData = async () => {
      try {
        const data = await getStockQuote(symbol);
        if (data && data.c) {
          setQuote(data);
          setError(null);
        } else {
          setError('Invalid symbol or no data');
        }
      } catch (err) {
        console.error(`Error in StockCard for ${symbol}:`, err);
        setError('Failed to load');
      } finally {
        setLoading(false);
      }
    };

    fetchStockData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStockData, 30000);
    return () => clearInterval(interval);
  }, [symbol]);

  if (loading) {
    return (
      <div className='stock-card loading'>
        <div className='loader'></div>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className='stock-card error'>
        <div className='stock-symbol'>{symbol}</div>
        <div className='stock-error'>{error}</div>
      </div>
    );
  }

  const change = quote.c - quote.pc;
  const changePercent = ((change / quote.pc) * 100).toFixed(2);
  const isPositive = change >= 0;

  return (
    <div className='stock-card' onClick={() => onSelect?.(symbol)}>
      <div className='stock-header'>
        <div className='stock-info'>
          <div className='stock-symbol'>{symbol}</div>
          <div className='stock-name'>{name}</div>
        </div>
        <div className={`stock-badge ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '📈' : '📉'}
        </div>
      </div>

      <div className='stock-price'>
        <div className='current-price'>₹{quote.c.toFixed(2)}</div>
        <div className={`price-change ${isPositive ? 'positive' : 'negative'}`}>
          <span className='change-value'>
            {isPositive ? '+' : ''}{change.toFixed(2)}
          </span>
          <span className='change-percent'>
            ({changePercent}%)
          </span>
        </div>
      </div>

      <div className='stock-details'>
        <div className='detail-item'>
          <span className='detail-label'>Open</span>
          <span className='detail-value'>₹{quote.o?.toFixed(2) || 'N/A'}</span>
        </div>
        <div className='detail-item'>
          <span className='detail-label'>High</span>
          <span className='detail-value'>₹{quote.h?.toFixed(2) || 'N/A'}</span>
        </div>
        <div className='detail-item'>
          <span className='detail-label'>Low</span>
          <span className='detail-value'>₹{quote.l?.toFixed(2) || 'N/A'}</span>
        </div>
      </div>
    </div>
  );
};

export default StockCard;
