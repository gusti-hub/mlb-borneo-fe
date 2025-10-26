import React, { useState, useEffect } from 'react';
import { attachmentsAPI } from '../services/api';
import { FiX, FiDownload, FiTrash2, FiUpload, FiFile } from 'react-icons/fi';
import FileUpload from './FileUpload';
import '../styles/modal.css';

const ActivityDetailModal = ({ activity, onClose, onRefresh }) => {
  const [activeTab, setActiveTab] = useState('info');
  const [attachments, setAttachments] = useState([]);
  const [loadingAttachments, setLoadingAttachments] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    if (activeTab === 'attachments') {
      fetchAttachments();
    }
  }, [activeTab]);

  const fetchAttachments = async () => {
    try {
      setLoadingAttachments(true);
      const response = await attachmentsAPI.getByActivity(activity.id);
      setAttachments(response.data.data || []);
    } catch (error) {
      console.error('Error fetching attachments:', error);
    } finally {
      setLoadingAttachments(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm('Delete this file?')) return;

    try {
      await attachmentsAPI.delete(attachmentId);
      fetchAttachments();
      alert('File deleted successfully');
    } catch (error) {
      console.error('Error deleting attachment:', error);
      alert('Failed to delete file');
    }
  };

  const handleUploadComplete = () => {
    setShowUpload(false);
    fetchAttachments();
    if (onRefresh) onRefresh();
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-GB');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{activity.vessel_name}</h2>
            <p className="modal-subtitle">Activity Details</p>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="modal-tabs">
          <button
            className={`modal-tab ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            Information
          </button>
          <button
            className={`modal-tab ${activeTab === 'attachments' ? 'active' : ''}`}
            onClick={() => setActiveTab('attachments')}
          >
            Attachments ({attachments.length})
          </button>
        </div>

        <div className="modal-body">
          {activeTab === 'info' && (
            <div className="detail-grid">
              <div className="detail-section">
                <h3 className="detail-section-title">Basic Information</h3>
                <div className="detail-items">
                  <div className="detail-item">
                    <span className="detail-label">Vessel Name</span>
                    <span className="detail-value">{activity.vessel_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">PIC</span>
                    <span className="detail-value">
                      <span 
                        className="pic-badge"
                        style={{ backgroundColor: activity.pic_color || '#8B9FDE' }}
                      >
                        {activity.pic_name}
                      </span>
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Status</span>
                    <span className="detail-value">
                      <span className={`badge badge-${
                        activity.status === 'completed' ? 'success' :
                        activity.status === 'active' ? 'info' : 'warning'
                      }`}>
                        {activity.status}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">Parties Involved</h3>
                <div className="detail-items">
                  <div className="detail-item">
                    <span className="detail-label">Shipper</span>
                    <span className="detail-value">{activity.shipper_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Buyer</span>
                    <span className="detail-value">{activity.buyer_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Ship Owner</span>
                    <span className="detail-value">{activity.ship_owner || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Local Agent</span>
                    <span className="detail-value">{activity.local_agent || '-'}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">Ports</h3>
                <div className="detail-items">
                  <div className="detail-item">
                    <span className="detail-label">Loading Port</span>
                    <span className="detail-value">{activity.loading_port_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Discharging Port</span>
                    <span className="detail-value">{activity.discharging_port_name}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">Important Dates</h3>
                <div className="detail-items">
                  <div className="detail-item">
                    <span className="detail-label">Inquiry Date</span>
                    <span className="detail-value">{formatDate(activity.inquiry_date)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Appointment Replied</span>
                    <span className="detail-value">{formatDate(activity.appointment_replied_date)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Loading Receipt</span>
                    <span className="detail-value">{formatDate(activity.loading_receipt)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Port Clearance</span>
                    <span className="detail-value">{formatDate(activity.port_clearance_issued)}</span>
                  </div>
                </div>
              </div>

              {activity.notes && (
                <div className="detail-section">
                  <h3 className="detail-section-title">Notes</h3>
                  <p className="detail-notes">{activity.notes}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'attachments' && (
            <div className="attachments-container">
              <div className="attachments-header">
                <h3>Uploaded Files</h3>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowUpload(!showUpload)}
                >
                  <FiUpload />
                  {showUpload ? 'Cancel' : 'Upload File'}
                </button>
              </div>

              {showUpload && (
                <div className="upload-section">
                  <FileUpload
                    activityId={activity.id}
                    onUploadComplete={handleUploadComplete}
                  />
                </div>
              )}

              {loadingAttachments ? (
                <div className="loading-container">
                  <div className="spinner spinner-sm"></div>
                  <p>Loading files...</p>
                </div>
              ) : attachments.length === 0 ? (
                <div className="empty-state">
                  <FiFile size={48} color="var(--text-tertiary)" />
                  <p>No files uploaded yet</p>
                </div>
              ) : (
                <div className="attachments-list">
                  {attachments.map((file) => (
                    <div key={file.id} className="attachment-item">
                      <div className="attachment-icon">
                        <FiFile />
                      </div>
                      <div className="attachment-info">
                        <p className="attachment-name">{file.file_name}</p>
                        <p className="attachment-meta">
                          {(file.file_size / 1024).toFixed(2)} KB • 
                          {new Date(file.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="attachment-actions">
                        <a
                          href={`http://localhost:5000${file.file_path}`}
                          download
                          className="btn-icon btn-icon-info"
                          title="Download"
                        >
                          <FiDownload />
                        </a>
                        <button
                          className="btn-icon btn-icon-danger"
                          onClick={() => handleDeleteAttachment(file.id)}
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityDetailModal;
