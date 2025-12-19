import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './Settings.css';

const CustomerSettings = () => {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const data = await usersAPI.getProfile();
      setProfile(data);
    } catch (error) {
      setMessageText('Failed to load profile: ' + error.message);
      setShowMessage(true);
      // Fallback to auth context user if API fails
      if (authUser) {
        setProfile({
          id: authUser.id,
          email: authUser.email,
          name: authUser.name,
          role: authUser.role,
          created_at: null
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'N/A';
    }
  };

  if (isLoading) {
    return <LoadingScreen message="Loading settings..." />;
  }

  if (!profile) {
    return (
      <div className="settings-page">
        <div className="container">
          <p>Failed to load profile information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/customer/dashboard')}>
          ← Back to Dashboard
        </button>
        
        <h1 className="page-title">Settings</h1>
        
        <div className="settings-card">
          <div className="settings-header">
            <div className="settings-icon">⚙️</div>
            <h2>Account Information</h2>
          </div>
          
          <div className="settings-content">
            <div className="info-section">
              <div className="info-item">
                <div className="info-label">
                  <span className="info-icon">👤</span>
                  Name
                </div>
                <div className="info-value">{profile.name}</div>
              </div>
              
              <div className="info-item">
                <div className="info-label">
                  <span className="info-icon">📧</span>
                  Email
                </div>
                <div className="info-value">{profile.email}</div>
              </div>
              
              <div className="info-item">
                <div className="info-label">
                  <span className="info-icon">🔑</span>
                  Role
                </div>
                <div className="info-value">
                  <span className="role-badge customer">{profile.role}</span>
                </div>
              </div>
              
              <div className="info-item">
                <div className="info-label">
                  <span className="info-icon">📅</span>
                  Account Created
                </div>
                <div className="info-value">{formatDate(profile.created_at)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type="error"
        message={messageText}
      />
    </div>
  );
};

export default CustomerSettings;
