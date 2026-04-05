import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Portfolio.css';

const Portfolio = () => {
  const { userToken } = useAuth();
  const [portfolio, setPortfolio] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('holdings');
  const [stockPrices, setStockPrices] = useState({});

  useEffect(() => {
    fetchPortfolioData();
  }, [userToken]);

  const fetchPortfolioData = async () => {
    setLoading(true);
    setError('');

    try {
      // Fetch portfolio
      const portfolioRes = await fetch('http://localhost:5000/api/portfolio/portfolio', {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      if (!portfolioRes.ok) throw new Error('Failed to fetch portfolio');

      const portfolioData = await portfolioRes.json();
      setPortfolio(portfolioData);

      // Fetch transactions
      const transRes = await fetch('http://localhost:5000/api/portfolio/transactions?limit=10', {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      if (!transRes.ok) throw new Error('Failed to fetch transactions');

      const transData = await transRes.json();
      setTransactions(transData.transactions || []);
    } catch (err) {
      console.error('Portfolio fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateGainLoss = (holding) => {
    // Since we don't have real-time prices, we'll show the cost basis
    return {
      totalCost: holding.totalCost,
      quantity: holding.quantity,
      averageCost: holding.averageCost,
    };
  };

  if (loading) {
    return (
      <div className='portfolio-container'>
        <div className='loading-state'>
          <div className='spinner-large'></div>
          <p>Loading your portfolio...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='portfolio-container'>
        <div className='error-state'>
          <div className='error-icon'>⚠️</div>
          <p>Error loading portfolio: {error}</p>
          <button onClick={fetchPortfolioData} className='retry-btn'>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const holdings = portfolio?.holdings || [];
  const totalInvested = portfolio?.totalInvested || 0;

  return (
    <div className='portfolio-container'>
      <div className='portfolio-header'>
        <h2>💼 My Portfolio</h2>
        <p className='last-updated'>Last updated: {new Date().toLocaleTimeString()}</p>
      </div>

      {/* Statistics Cards */}
      <div className='stats-grid'>
        <div className='stat-card'>
          <div className='stat-label'>Total Invested</div>
          <div className='stat-value'>${totalInvested.toFixed(2)}</div>
        </div>
        <div className='stat-card'>
          <div className='stat-label'>Total Holdings</div>
          <div className='stat-value'>{holdings.length}</div>
        </div>
        <div className='stat-card'>
          <div className='stat-label'>Total Shares</div>
          <div className='stat-value'>
            {holdings.reduce((sum, h) => sum + h.quantity, 0)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className='portfolio-tabs'>
        <button
          className={`tab-btn ${activeTab === 'holdings' ? 'active' : ''}`}
          onClick={() => setActiveTab('holdings')}
        >
          📊 Holdings ({holdings.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          📝 Transactions ({transactions.length})
        </button>
      </div>

      {/* Holdings Tab */}
      {activeTab === 'holdings' && (
        <div className='holdings-section'>
          {holdings.length === 0 ? (
            <div className='empty-state'>
              <div className='empty-icon'>📈</div>
              <h3>No Holdings Yet</h3>
              <p>Start investing by buying stocks from the market tab!</p>
            </div>
          ) : (
            <div className='holdings-grid'>
              {holdings.map((holding) => (
                <div key={holding.symbol} className='holding-card'>
                  <div className='holding-header'>
                    <div className='symbol-badge'>{holding.symbol}</div>
                    <div className='holding-name'>{holding.name}</div>
                  </div>

                  <div className='holding-details'>
                    <div className='detail-row'>
                      <span className='detail-label'>Quantity:</span>
                      <span className='detail-value'>{holding.quantity} shares</span>
                    </div>
                    <div className='detail-row'>
                      <span className='detail-label'>Avg. Cost:</span>
                      <span className='detail-value'>${holding.averageCost.toFixed(2)}</span>
                    </div>
                    <div className='detail-row'>
                      <span className='detail-label'>Total Cost:</span>
                      <span className='detail-value highlight'>
                        ${holding.totalCost.toFixed(2)}
                      </span>
                    </div>
                    <div className='detail-row'>
                      <span className='detail-label'>Last Updated:</span>
                      <span className='detail-value'>
                        {new Date(holding.lastUpdated).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className='holding-stats'>
                    <div className='stat'>
                      <span className='stat-name'>Current Value</span>
                      <span className='stat-amount'>${holding.totalCost.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className='transactions-section'>
          {transactions.length === 0 ? (
            <div className='empty-state'>
              <div className='empty-icon'>📋</div>
              <h3>No Transactions Yet</h3>
              <p>Your transaction history will appear here after trading.</p>
            </div>
          ) : (
            <div className='transactions-list'>
              {transactions.map((trans) => (
                <div key={trans._id} className='transaction-item'>
                  <div className='trans-left'>
                    <div className='trans-type-badge' data-type={trans.type.toLowerCase()}>
                      {trans.type === 'BUY' ? '🔼' : '🔽'} {trans.type}
                    </div>
                    <div className='trans-details'>
                      <div className='trans-symbol'>{trans.symbol}</div>
                      <div className='trans-info'>
                        {trans.quantity} shares @ ${trans.price.toFixed(2)}
                      </div>
                      <div className='trans-date'>
                        {new Date(trans.createdAt).toLocaleDateString()} at{' '}
                        {new Date(trans.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  <div className='trans-right'>
                    <div className={`trans-amount ${trans.type.toLowerCase()}`}>
                      {trans.type === 'BUY' ? '-' : '+'}${trans.totalAmount.toFixed(2)}
                    </div>
                    {trans.profitLoss !== undefined && (
                      <div
                        className={`trans-pnl ${trans.profitLoss >= 0 ? 'profit' : 'loss'}`}
                      >
                        {trans.profitLoss >= 0 ? '+' : ''}${trans.profitLoss.toFixed(2)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Refresh Button */}
      <div className='portfolio-actions'>
        <button onClick={fetchPortfolioData} className='refresh-btn'>
          🔄 Refresh
        </button>
      </div>
    </div>
  );
};

export default Portfolio;
