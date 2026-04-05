import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import StockGrid from '../components/StockGrid';
import Portfolio from '../components/Portfolio';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user, logout, userToken } = useAuth();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stocks'); // 'stocks', 'portfolio', or 'profile'

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchUserData = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/user/profile`, {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUserData(data);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user, navigate, userToken]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return <div className='dashboard-loading'>Loading...</div>;
  }

  return (
    <div className='dashboard-container'>
      <nav className='dashboard-navbar'>
        <div className='navbar-brand'>📈 Stock-IN</div>
        <div className='navbar-menu'>
          <button
            className={`navbar-link ${activeTab === 'stocks' ? 'active' : ''}`}
            onClick={() => setActiveTab('stocks')}
          >
            Market
          </button>
          <button
            className={`navbar-link ${activeTab === 'portfolio' ? 'active' : ''}`}
            onClick={() => setActiveTab('portfolio')}
          >
            Portfolio
          </button>
          <button
            className={`navbar-link ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
        </div>
        <button onClick={handleLogout} className='logout-button'>
          Logout
        </button>
      </nav>

      <main className='dashboard-main'>
        {activeTab === 'stocks' ? (
          <div className='stocks-section'>
            <div className='welcome-section'>
              <h1>Welcome, {userData?.firstName || user?.email}!</h1>
              <p>Explore real-time stock market data and manage your portfolio</p>
            </div>
            <StockGrid />
          </div>
        ) : activeTab === 'portfolio' ? (
          <Portfolio />
        ) : (
          <div className='profile-section'>
            <div className='profile-header'>
              <h1>Your Profile</h1>
              <p>Manage your account information</p>
            </div>

            {userData && (
              <div className='profile-cards'>
                <div className='profile-card'>
                  <h2>Personal Information</h2>
                  <div className='profile-form'>
                    <div className='form-group'>
                      <label>First Name</label>
                      <input type='text' value={userData.firstName} disabled />
                    </div>
                    <div className='form-group'>
                      <label>Last Name</label>
                      <input type='text' value={userData.lastName} disabled />
                    </div>
                    <div className='form-group'>
                      <label>Email</label>
                      <input type='email' value={userData.email} disabled />
                    </div>
                    <div className='form-group'>
                      <label>Phone</label>
                      <input type='tel' value={userData.phone || 'Not provided'} disabled />
                    </div>
                  </div>
                </div>

                <div className='profile-card'>
                  <h2>Trading Information</h2>
                  <div className='profile-form'>
                    <div className='form-group'>
                      <label>PAN Number</label>
                      <input type='text' value={userData.panNumber || 'Not provided'} disabled />
                    </div>
                    <div className='form-group'>
                      <label>Bank Account</label>
                      <input type='text' value={userData.bankAccount || 'Not provided'} disabled />
                    </div>
                    <div className='form-group'>
                      <label>Member Since</label>
                      <input
                        type='text'
                        value={userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'N/A'}
                        disabled
                      />
                    </div>
                    <div className='form-group'>
                      <label>Account Status</label>
                      <input type='text' value='Active' disabled />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className='profile-stats'>
              <div className='stat-card'>
                <div className='stat-value'>0</div>
                <div className='stat-label'>Portfolios</div>
              </div>
              <div className='stat-card'>
                <div className='stat-value'>0</div>
                <div className='stat-label'>Watchlisted Stocks</div>
              </div>
              <div className='stat-card'>
                <div className='stat-value'>0</div>
                <div className='stat-label'>Transactions</div>
              </div>
              <div className='stat-card'>
                <div className='stat-value'>0</div>
                <div className='stat-label'>Active Alerts</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
