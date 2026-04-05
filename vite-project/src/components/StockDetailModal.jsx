import React, { useState, useEffect } from 'react';
import { getStockQuote, getCompanyProfile, getStockNews } from '../services/finnhubService';
import BuySellModal from './BuySellModal';
import '../styles/StockDetailModal.css';

const StockDetailModal = ({ stock, onClose }) => {
  const [quote, setQuote] = useState(null);
  const [profile, setProfile] = useState(null);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buySellModal, setBuySellModal] = useState(null); // null, 'BUY', or 'SELL'

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [quoteData, profileData, newsData] = await Promise.all([
        getStockQuote(stock.symbol),
        getCompanyProfile(stock.symbol),
        getStockNews(stock.symbol),
      ]);

      setQuote(quoteData);
      setProfile(profileData);
      setNews(newsData);
      setLoading(false);
    };

    fetchData();
  }, [stock.symbol]);

  if (loading) {
    return (
      <div className='modal-overlay' onClick={onClose}>
        <div className='modal-content' onClick={(e) => e.stopPropagation()}>
          <div className='loader'></div>
        </div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className='modal-overlay' onClick={onClose}>
        <div className='modal-content' onClick={(e) => e.stopPropagation()}>
          <div className='error-message'>Failed to load stock details</div>
          <button onClick={onClose} className='close-button'>Close</button>
        </div>
      </div>
    );
  }

  const change = quote.c - quote.pc;
  const changePercent = ((change / quote.pc) * 100).toFixed(2);
  const isPositive = change >= 0;

  return (
    <div className='modal-overlay' onClick={onClose}>
      <div className='modal-content' onClick={(e) => e.stopPropagation()}>
        <button className='close-button' onClick={onClose}>✕</button>

        {/* Header */}
        <div className='modal-header'>
          <div className='modal-symbol'>
            <h1>{stock.symbol}</h1>
            <p>{stock.name}</p>
          </div>
          <div className={`modal-price-badge ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? '📈 Bullish' : '📉 Bearish'}
          </div>
        </div>

        {/* Price Section */}
        <div className='price-section'>
          <div className='price-display'>
            <span className='current-price'>₹{quote.c.toFixed(2)}</span>
            <span className={`price-change ${isPositive ? 'positive' : 'negative'}`}>
              {isPositive ? '+' : ''}{change.toFixed(2)} ({changePercent}%)
            </span>
          </div>
        </div>

        {/* Company Profile */}
        {profile && (
          <div className='profile-section'>
            <h3>About Company</h3>
            <div className='profile-grid'>
              {profile.name && (
                <div className='profile-item'>
                  <span className='label'>Name</span>
                  <span className='value'>{profile.name}</span>
                </div>
              )}
              {profile.weburl && (
                <div className='profile-item'>
                  <span className='label'>Website</span>
                  <a href={profile.weburl} target='_blank' rel='noopener noreferrer' className='value'>
                    Visit Website
                  </a>
                </div>
              )}
              {profile.country && (
                <div className='profile-item'>
                  <span className='label'>Country</span>
                  <span className='value'>{profile.country}</span>
                </div>
              )}
              {profile.industry && (
                <div className='profile-item'>
                  <span className='label'>Industry</span>
                  <span className='value'>{profile.industry}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stock Details Grid */}
        <div className='details-section'>
          <h3>Market Details</h3>
          <div className='details-grid'>
            <div className='detail-card'>
              <span className='detail-label'>Open</span>
              <span className='detail-value'>₹{quote.o?.toFixed(2) || 'N/A'}</span>
            </div>
            <div className='detail-card'>
              <span className='detail-label'>Day High</span>
              <span className='detail-value'>₹{quote.h?.toFixed(2) || 'N/A'}</span>
            </div>
            <div className='detail-card'>
              <span className='detail-label'>Day Low</span>
              <span className='detail-value'>₹{quote.l?.toFixed(2) || 'N/A'}</span>
            </div>
            <div className='detail-card'>
              <span className='detail-label'>Previous Close</span>
              <span className='detail-value'>₹{quote.pc?.toFixed(2) || 'N/A'}</span>
            </div>
            <div className='detail-card'>
              <span className='detail-label'>52W High</span>
              <span className='detail-value'>₹{quote.d52H?.toFixed(2) || 'N/A'}</span>
            </div>
            <div className='detail-card'>
              <span className='detail-label'>52W Low</span>
              <span className='detail-value'>₹{quote.d52L?.toFixed(2) || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* News Section */}
        {news.length > 0 && (
          <div className='news-section'>
            <h3>Latest News</h3>
            <div className='news-list'>
              {news.slice(0, 3).map((item, index) => (
                <a
                  key={index}
                  href={item.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='news-item'
                >
                  <div className='news-headline'>{item.headline}</div>
                  <div className='news-timestamp'>
                    {new Date(item.datetime * 1000).toLocaleDateString()}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className='modal-actions'>
          <button onClick={onClose} className='action-button secondary'>
            Close
          </button>
          <button 
            onClick={() => setBuySellModal('BUY')}
            className='action-button buy'
          >
            🔼 Buy Stock
          </button>
          <button 
            onClick={() => setBuySellModal('SELL')}
            className='action-button sell'
          >
            🔽 Sell Stock
          </button>
        </div>

        {/* Buy/Sell Modal */}
        {buySellModal && (
          <BuySellModal
            stock={{
              ...stock,
              currentPrice: quote?.c || 0,
            }}
            type={buySellModal}
            onClose={() => setBuySellModal(null)}
            onSuccess={() => {
              // Refresh quote after successful transaction
              setLoading(true);
              const fetchData = async () => {
                const quoteData = await getStockQuote(stock.symbol);
                setQuote(quoteData);
                setLoading(false);
              };
              fetchData();
            }}
          />
        )}
      </div>
    </div>
  );
};

export default StockDetailModal;
