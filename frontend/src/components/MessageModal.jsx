import './MessageModal.css';

const MessageModal = ({ isOpen, onClose, type = 'success', title, message }) => {
  if (!isOpen) return null;

  const icon = type === 'success' ? '✅' : '❌';
  const className = `message-modal ${type}`;

  const handleOverlayClick = (e) => {
    // Only close if clicking directly on overlay, not on modal content
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className={className} onClick={(e) => e.stopPropagation()}>
        <div className="message-header">
          <span className="message-icon">{icon}</span>
          <h3>{title || (type === 'success' ? 'Success' : 'Error')}</h3>
        </div>
        <div className="message-body">
          <p>{message}</p>
        </div>
        <div className="message-actions">
          <button className="message-ok-btn" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageModal;
