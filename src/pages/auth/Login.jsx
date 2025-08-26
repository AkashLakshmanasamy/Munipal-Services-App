import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  
  const { login, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
    return () => clearError();
  }, [isAuthenticated, navigate, clearError]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    
    try {
      const result = await login(formData.username, formData.password);
      if (result.success) {
        navigate('/');
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h1>User Login</h1>
      <div className="contact-card">
        <div className="auth-header">
          <p>Welcome back! Please sign in to your account.</p>
        </div>

        {error && (
          <div className="message error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="username">Username or Email</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Enter your username or email"
              />
            </div>

            <div className="form-group full">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
              />
            </div>
          </div>

          <div className="submit-container">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register" className="auth-link">
              Sign up here
            </Link>
          </p>
          <p>
            Are you an admin?{' '}
            <Link to="/admin-login" className="auth-link">
              Admin login
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        .page-container {
          max-width: 600px;
          margin: 2rem auto;
          padding: 0 1rem;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #2c3e50;
          animation: fadeIn 0.8s ease-out;
        }
        
        h1 {
          text-align: center;
          margin-bottom: 1rem;
          color: #2c3e50;
          font-size: 2.5rem;
          position: relative;
          padding-bottom: 0.5rem;
          animation: slideDown 0.6s ease-out;
        }
        
        h1::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 100px;
          height: 4px;
          background: linear-gradient(90deg, #3498db, #2c3e50);
          border-radius: 2px;
        }
        
        .contact-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
          padding: 2.5rem;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        
        .contact-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 5px;
          height: 100%;
          background: linear-gradient(to bottom, #3498db, #2c3e50);
        }
        
        .contact-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.12);
        }
        
        .auth-header {
          text-align: center;
          margin-bottom: 1.5rem;
        }
        
        .auth-header p {
          color: #666;
          margin: 0;
          font-size: 1.1rem;
        }
        
        .form-grid {
          display: grid;
          gap: 1.5rem;
          margin-bottom: 1rem;
        }
        
        .full {
          grid-column: 1 / -1;
        }
        
        .form-group {
          position: relative;
          margin-bottom: 0.5rem;
          animation: fadeInUp 0.6s ease-out;
        }
        
        label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: #34495e;
          font-size: 0.95rem;
          transition: all 0.3s ease;
        }
        
        input, select, textarea {
          width: 100%;
          padding: 0.85rem 1rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background-color: #f9f9f9;
        }
        
        input:focus, select:focus, textarea:focus {
          outline: none;
          border-color: #3498db;
          box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
          background-color: #fff;
          transform: translateY(-2px);
        }
        
        input:hover, select:hover, textarea:hover {
          border-color: #3498db;
        }
        
        .message {
          padding: 1rem;
          margin: 1rem 0;
          border-radius: 8px;
          text-align: center;
          font-weight: 500;
        }
        
        .message.error {
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }
        
        .submit-container {
          margin-top: 1.5rem;
          text-align: center;
          animation: fadeIn 1s ease-out;
        }
        
        .btn {
          padding: 1rem 2.5rem;
          background: linear-gradient(90deg, #3498db, #2c3e50);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        
        .btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
          transition: 0.5s;
        }
        
        .btn:hover:not(:disabled)::before {
          left: 100%;
        }
        
        .btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 7px 15px rgba(0, 0, 0, 0.1);
        }
        
        .btn:active:not(:disabled) {
          transform: translateY(-1px);
        }
        
        .auth-footer {
          text-align: center;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e1e8ed;
        }
        
        .auth-footer p {
          margin: 0.5rem 0;
          color: #666;
        }
        
        .auth-link {
          color: #3498db;
          text-decoration: none;
          font-weight: 500;
        }
        
        .auth-link:hover {
          text-decoration: underline;
        }
        
        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes fadeInUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideDown {
          from { 
            opacity: 0;
            transform: translateY(-30px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
          
          h1 {
            font-size: 2rem;
          }
          
          .contact-card {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}

export default Login;