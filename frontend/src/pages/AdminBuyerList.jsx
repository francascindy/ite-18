import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './AdminBuyerList.css';

const AdminBuyerList = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState('success');
  const [messageText, setMessageText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadCustomers();
    // Refresh every 5 seconds to show newly registered customers
    const interval = setInterval(() => {
      loadCustomers();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const data = await usersAPI.getCustomers();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading customers:', error);
      setMessageType('error');
      setMessageText('Failed to load customers: ' + error.message);
      setShowMessage(true);
      setCustomers([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(customers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCustomers = customers.slice(startIndex, startIndex + itemsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading && customers.length === 0) {
    return (
      <div className="admin-buyer-list">
        <LoadingScreen message="Loading customers..." />
      </div>
    );
  }

  return (
    <div className="admin-buyer-list">
      <div className="container">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
            ← Back to Dashboard
          </button>
          <div className="header-content">
            <h1>Buyer List</h1>
            <p className="subtitle">Manage and view all registered customers</p>
          </div>
        </div>

        <div className="stats-bar">
          <div className="stat-item">
            <span className="stat-label">Total Customers</span>
            <span className="stat-value">{customers.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Showing</span>
            <span className="stat-value">
              {customers.length > 0 ? `${startIndex + 1}-${Math.min(startIndex + itemsPerPage, customers.length)}` : '0'} of {customers.length}
            </span>
          </div>
        </div>

        <div className="buyers-section">
          {customers.length === 0 ? (
            <div className="no-buyers">
              <div className="no-buyers-icon">👥</div>
              <h2>No Customers Yet</h2>
              <p>Registered customers will appear here automatically.</p>
            </div>
          ) : (
            <>
              <div className="buyers-table-container">
                <table className="buyers-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Registered Date</th>
                      <th>Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedCustomers.map(customer => (
                      <tr key={customer.id}>
                        <td>#{customer.id}</td>
                        <td className="customer-name">{customer.name}</td>
                        <td className="customer-email">{customer.email}</td>
                        <td>
                          <span className="role-badge customer-badge">
                            {customer.role === 'customer' ? 'Customer' : 'Buyer'}
                          </span>
                        </td>
                        <td>{formatDate(customer.created_at)}</td>
                        <td>{formatDate(customer.updated_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                  <div className="page-numbers">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        className={`page-number ${currentPage === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type={messageType}
        message={messageText}
      />
    </div>
  );
};

export default AdminBuyerList;
