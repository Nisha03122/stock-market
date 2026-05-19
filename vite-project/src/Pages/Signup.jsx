import React, { useState } from 'react';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { app } from '../firebase';
import '../styles/Auth.css';

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    panNumber: '',
    bankAccount: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const auth = getAuth(app);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return false;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    if (formData.phone && formData.phone.length !== 10) {
      setError('Phone number must be 10 digits');
      return false;
    }

    // Simple PAN validation (assuming Indian PAN format)
    if (formData.panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.panNumber)) {
      setError('Invalid PAN format');
      return false;
    }

    return true;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Create Firebase user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const token = await userCredential.user.getIdToken();

      // Store token in localStorage
      localStorage.setItem('userToken', token);

      // Save user details to MongoDB
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firebaseUID: userCredential.user.uid,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          panNumber: formData.panNumber,
          bankAccount: formData.bankAccount,
        }),
      });

      if (response.ok) {
        navigate('/dashboard');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Signup failed');
      }
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-container'>
      <div className='auth-card signup-card'>
        <h1 className='auth-title'>Stock-IN</h1>
        <p className='auth-subtitle'>Create Your Account</p>

        <form onSubmit={handleSignup} className='auth-form'>
          <div className='form-row'>
            <div className='form-group'>
              <label htmlFor='firstName'>First Name *</label>
              <input
                id='firstName'
                type='text'
                placeholder='John'
                name='firstName'
                value={formData.firstName}
                onChange={handleChange}
                className='form-input'
                required
              />
            </div>

            <div className='form-group'>
              <label htmlFor='lastName'>Last Name *</label>
              <input
                id='lastName'
                type='text'
                placeholder='Doe'
                name='lastName'
                value={formData.lastName}
                onChange={handleChange}
                className='form-input'
                required
              />
            </div>
          </div>

          <div className='form-group'>
            <label htmlFor='email'>Email Address *</label>
            <input
              id='email'
              type='email'
              placeholder='your.email@example.com'
              name='email'
              value={formData.email}
              onChange={handleChange}
              className='form-input'
              required
            />
          </div>

          <div className='form-group'>
            <label htmlFor='phone'>Phone Number (Optional)</label>
            <input
              id='phone'
              type='tel'
              placeholder='1234567890'
              name='phone'
              value={formData.phone}
              onChange={handleChange}
              className='form-input'
              pattern='[0-9]{10}'
            />
          </div>

          <div className='form-group'>
            <label htmlFor='panNumber'>PAN Number (Optional)</label>
            <input
              id='panNumber'
              type='text'
              placeholder='ABCDE1234F'
              name='panNumber'
              value={formData.panNumber}
              onChange={handleChange}
              className='form-input'
              maxLength='10'
            />
          </div>

          <div className='form-group'>
            <label htmlFor='bankAccount'>Bank Account (Optional)</label>
            <input
              id='bankAccount'
              type='text'
              placeholder='Enter bank account number'
              name='bankAccount'
              value={formData.bankAccount}
              onChange={handleChange}
              className='form-input'
            />
          </div>

          <div className='form-row'>
            <div className='form-group'>
              <label htmlFor='password'>Password *</label>
              <input
                id='password'
                type='password'
                placeholder='Enter a strong password'
                name='password'
                value={formData.password}
                onChange={handleChange}
                className='form-input'
                required
              />
            </div>

            <div className='form-group'>
              <label htmlFor='confirmPassword'>Confirm Password *</label>
              <input
                id='confirmPassword'
                type='password'
                placeholder='Confirm your password'
                name='confirmPassword'
                value={formData.confirmPassword}
                onChange={handleChange}
                className='form-input'
                required
              />
            </div>
          </div>

          {error && <div className='error-message'>{error}</div>}

          <button
            type='submit'
            className='form-button'
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className='auth-footer'>
          <p>Already have an account? <a href='/login'>Login here</a></p>
        </div>
      </div>
    </div>
  );
};

export default Signup;