import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './Login.css';

const Login = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState('error');
  const [messageTitle, setMessageTitle] = useState('');
  const [messageText, setMessageText] = useState('');
  const [passwordStrength, setPasswordStrength] = useState({ strength: '', message: '', color: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  // Password strength checker
  const checkPasswordStrength = (pwd) => {
    if (!pwd) {
      setPasswordStrength({ strength: '', message: '', color: '' });
      return;
    }

    let strength = 0;
    let feedback = [];

    if (pwd.length >= 8) strength++;
    else feedback.push('at least 8 characters');

    if (/[a-z]/.test(pwd)) strength++;
    else feedback.push('lowercase letter');

    if (/[A-Z]/.test(pwd)) strength++;
    else feedback.push('uppercase letter');

    if (/[0-9]/.test(pwd)) strength++;
    else feedback.push('number');

    if (/[^a-zA-Z0-9]/.test(pwd)) strength++;
    else feedback.push('special character');

    if (strength <= 2) {
      setPasswordStrength({
        strength: 'weak',
        message: `Weak password. Add: ${feedback.slice(0, 2).join(', ')}`,
        color: '#dc3545'
      });
    } else if (strength <= 4) {
      setPasswordStrength({
        strength: 'medium',
        message: `Medium password. Add: ${feedback[0] || 'more characters'}`,
        color: '#ffc107'
      });
    } else {
      setPasswordStrength({
        strength: 'strong',
        message: 'Strong password!',
        color: '#28a745'
      });
    }
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    if (isRegisterMode) {
      checkPasswordStrength(newPassword);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegisterMode) {
      // Register validation
      if (!name.trim()) {
        setMessageType('error');
        setMessageTitle('Invalid Input');
        setMessageText('Please enter your name');
        setShowMessage(true);
        return;
      }

      // Email validation: Check if email starts with "admin" (case-insensitive)
      const emailLower = email.toLowerCase().trim();
      if (emailLower.startsWith('admin')) {
        setMessageType('error');
        setMessageTitle('Invalid Email');
        setMessageText('Email cannot start with "admin". This is reserved for admin accounts. Please use another email address.');
        setShowMessage(true);
        return;
      }

      // Email validation: Must end with @gmail.com
      if (!emailLower.endsWith('@gmail.com')) {
        setMessageType('error');
        setMessageTitle('Invalid Email');
        setMessageText('Email must end with @gmail.com. Please use a Gmail address.');
        setShowMessage(true);
        return;
      }

      if (passwordStrength.strength === 'weak') {
        setMessageType('error');
        setMessageTitle('Weak Password');
        setMessageText('Please use a stronger password. Password must be at least medium strength.');
        setShowMessage(true);
        return;
      }

      if (password !== confirmPassword) {
        setMessageType('error');
        setMessageTitle('Password Mismatch');
        setMessageText('Passwords do not match. Please try again.');
        setShowMessage(true);
        return;
      }

      setIsLoading(true);

      try {
        const response = await authAPI.register(email, password, name, 'customer');
        login(response.user, response.token);
        
        setMessageType('success');
        setMessageTitle('Registration Successful');
        setMessageText('Account created successfully! Redirecting...');
        setShowMessage(true);
        
        setTimeout(() => {
          navigate('/customer/dashboard');
        }, 1500);
      } catch (err) {
        setIsLoading(false);
        if (err.message && err.message.toLowerCase().includes('already exists') || 
            err.message && err.message.toLowerCase().includes('email')) {
          setMessageType('error');
          setMessageTitle('Email Already Taken');
          setMessageText('This email is already registered. Please use another email address.');
        } else {
          setMessageType('error');
          setMessageTitle('Registration Failed');
          setMessageText(err.message || 'Failed to create account. Please try again.');
        }
        setShowMessage(true);
      }
    } else {
      // Login
      setIsLoading(true);

      try {
        const response = await authAPI.login(email, password);
        login(response.user, response.token);
        
        setMessageType('success');
        setMessageTitle('Login Successful');
        setMessageText('Welcome back! Redirecting...');
        setShowMessage(true);
        
        setTimeout(() => {
          if (response.user.role === 'admin') {
            navigate('/admin/dashboard');
          } else {
            navigate('/customer/dashboard');
          }
        }, 1000);
      } catch (err) {
        setIsLoading(false);
        setMessageType('error');
        setMessageTitle('Login Failed');
        setMessageText(err.message || 'Invalid email or password');
        setShowMessage(true);
      }
    }
  };

  return (
    <div className="login-page">
      {isLoading && <LoadingScreen message={isRegisterMode ? "Creating account..." : "Logging in..."} />}
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <h1>🛋️ Buy & Sell</h1>
            <h2>{isRegisterMode ? 'Create Account' : 'Welcome Back'}</h2>
            <p>{isRegisterMode ? 'Sign up to get started' : 'Sign in to your account'}</p>
          </div>

          <div className="mode-toggle">
            <button
              type="button"
              className={`toggle-btn ${!isRegisterMode ? 'active' : ''}`}
              onClick={() => {
                setIsRegisterMode(false);
                setError('');
                setPasswordStrength({ strength: '', message: '', color: '' });
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`toggle-btn ${isRegisterMode ? 'active' : ''}`}
              onClick={() => {
                setIsRegisterMode(true);
                setError('');
                setPasswordStrength({ strength: '', message: '', color: '' });
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {isRegisterMode && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                  disabled={isLoading}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isRegisterMode ? "example@gmail.com" : "Enter your email"}
                required
                autoComplete="email"
                disabled={isLoading}
              />
              {isRegisterMode && email && (
                <>
                  {email.toLowerCase().startsWith('admin') && (
                    <div className="email-validation-error">
                      ⚠️ Email cannot start with "admin"
                    </div>
                  )}
                  {!email.toLowerCase().endsWith('@gmail.com') && (
                    <div className="email-validation-error">
                      ⚠️ Email must end with @gmail.com
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder={isRegisterMode ? "Create a strong password" : "Enter your password"}
                  required
                  autoComplete={isRegisterMode ? "new-password" : "current-password"}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={isLoading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {isRegisterMode && passwordStrength.message && (
                <div className="password-strength" style={{ color: passwordStrength.color }}>
                  <span className={`strength-indicator strength-${passwordStrength.strength}`}>
                    {passwordStrength.strength === 'weak' && '⚠️'}
                    {passwordStrength.strength === 'medium' && '⚡'}
                    {passwordStrength.strength === 'strong' && '✅'}
                  </span>
                  {passwordStrength.message}
                </div>
              )}
            </div>

            {isRegisterMode && (
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    autoComplete="new-password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <div className="password-strength" style={{ color: '#dc3545' }}>
                    ⚠️ Passwords do not match
                  </div>
                )}
              </div>
            )}

            <button type="submit" className="login-btn" disabled={isLoading || (isRegisterMode && passwordStrength.strength === 'weak')}>
              {isLoading 
                ? (isRegisterMode ? 'Creating Account...' : 'Signing In...') 
                : (isRegisterMode ? 'Create Account' : 'Sign In')
              }
            </button>
          </form>


          {isRegisterMode && (
            <div className="register-note">
              <p>📝 <strong>Note:</strong> Only customer accounts can be created. Admin accounts are managed separately.</p>
              <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                📧 Email must end with @gmail.com and cannot start with "admin".
              </p>
            </div>
          )}
        </div>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type={messageType}
        title={messageTitle}
        message={messageText}
      />
    </div>
  );
};

export default Login;

