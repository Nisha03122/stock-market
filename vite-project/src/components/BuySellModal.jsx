import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/BuySellModal.css';

const BuySellModal = ({ stock, type, onClose, onSuccess }) => {
  const { userToken } = useAuth();
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState(stock?.currentPrice || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = quantity && price ? (parseFloat(quantity) * parseFloat(price)).toFixed(2) : '0.00';
  const isValid = quantity && price && parseFloat(quantity) > 0 && parseFloat(price) > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValid) {
      setError('Please enter valid quantity and price');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const endpoint = type === 'BUY' ? '/api/portfolio/buy' : '/api/portfolio/sell';

      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          symbol: stock.symbol,
          name: stock.name,
          quantity: parseInt(quantity),
          price: parseFloat(price),
          totalAmount: parseFloat(totalAmount),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to ${type.toLowerCase()} stock`);
      }

      const result = await response.json();
      console.log(`✅ ${type} successful:`, result);

      // Show success message
      alert(`✅ ${stock.symbol} ${type.toLowerCase()}ing successful!\n\nQuantity: ${quantity}\nPrice: $${price}\nTotal: $${totalAmount}`);

      // Reset form
      setQuantity('');
      setPrice(stock?.currentPrice || '');

      // Call success callback to refresh portfolio
      if (onSuccess) {
        onSuccess(result);
      }

      // Close modal after short delay
      setTimeout(() => onClose(), 500);
    } catch (err) {
      console.error(`${type} error:`, err);
      setError(err.message || `Failed to ${type.toLowerCase()} stock`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='buy-sell-overlay'>
      <div className='buy-sell-modal'>
        <div className='buy-sell-header'>
          <h2>
            {type === 'BUY' ? '🔼 Buy' : '🔽 Sell'} {stock?.symbol}
          </h2>
          <button className='close-btn' onClick={onClose}>
            ✕
          </button>
        </div>

        <div className='stock-info'>
          <div className='info-item'>
            <span className='label'>Company:</span>
            <span className='value'>{stock?.name}</span>
          </div>
          <div className='info-item'>
            <span className='label'>Current Price:</span>
            <span className='value'>${stock?.currentPrice}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className='buy-sell-form'>
          <div className='form-group'>
            <label htmlFor='quantity'>Quantity (shares)</label>
            <input
              type='number'
              id='quantity'
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder='Enter number of shares'
              min='1'
              step='1'
              required
              disabled={loading}
            />
          </div>

          <div className='form-group'>
            <label htmlFor='price'>Price per share ($)</label>
            <input
              type='number'
              id='price'
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder='Enter price per share'
              min='0'
              step='0.01'
              required
              disabled={loading}
            />
          </div>

          <div className='calculation-box'>
            <div className='calc-item'>
              <span>Quantity:</span>
              <span className='calc-value'>{quantity || '0'}</span>
            </div>
            <div className='calc-item'>
              <span>Price per share:</span>
              <span className='calc-value'>${price || '0.00'}</span>
            </div>
            <div className='calc-item total'>
              <span>Total Amount:</span>
              <span className='calc-value highlight'>${totalAmount}</span>
            </div>
          </div>

          {error && <div className='error-message'>❌ {error}</div>}

          <div className='form-actions'>
            <button
              type='button'
              className='cancel-btn'
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type='submit'
              className={`submit-btn ${type.toLowerCase()}`}
              disabled={loading || !isValid}
            >
              {loading ? (
                <>
                  <span className='spinner'></span> Processing...
                </>
              ) : (
                `${type === 'BUY' ? '🔼' : '🔽'} Confirm ${type}`
              )}
            </button>
          </div>
        </form>

        <div className='buy-sell-disclaimer'>
          <p>
            💡 {type === 'BUY' ? 'You will own these shares after purchase' : 'These shares will be sold at the specified price'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BuySellModal;
