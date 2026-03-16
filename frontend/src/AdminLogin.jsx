import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';

const AdminLogin = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simple password check - in production, use proper authentication
    if (password === 'Chapo3855') {
      onLogin();
      navigate('/admin');
    } else {
      setError('Invalid password');
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">
        <div className="admin-login-header">
          <FaLock className="admin-lock-icon" />
          <h1>Admin Dashboard</h1>
          <p>Enter password to access product management</p>
        </div>
        
        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="form-group">
            <label>Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          
          {error && <p className="admin-error">{error}</p>}
          
          <button type="submit" className="admin-login-btn">
            Access Dashboard
          </button>
        </form>
        
        <div className="admin-login-footer">
          <a href="/">← Back to Store</a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

