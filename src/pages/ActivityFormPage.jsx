import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { activitiesAPI } from '../services/api';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import TopBar from '../components/TopBar';
import '../styles/activity-form.css';

const ActivityFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    vessel_name: '',
    pic_name: '',
    shipper_name: '',
    buyer_name: '',
    loading_port_name: '',
    discharging_port_name: '',
    ship_owner: '',
    stowage_plan: '',
    stowage_factor: '',
    ta_load_port: '',
    local_agent: '',
    inquiry_date: '',
    appointment_replied_date: '',
    eta_notice_shipper: '',
    eta_notice_buyer: '',
    eta_notice_ship_owner: '',
    eta_notice_nominated_surveyor: '',
    loading_receipt: '',
    port_clearance_issued: '',
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    if (isEdit) {
      fetchActivity();
    }
  }, [id]);

  const fetchActivity = async () => {
    try {
      setLoading(true);
      const response = await activitiesAPI.getById(id);
      const activity = response.data.data;
      
      setFormData({
        vessel_name: activity.vessel_name || '',
        pic_name: activity.pic_name || '',
        shipper_name: activity.shipper_name || '',
        buyer_name: activity.buyer_name || '',
        loading_port_name: activity.loading_port_name || '',
        discharging_port_name: activity.discharging_port_name || '',
        ship_owner: activity.ship_owner || '',
        stowage_plan: activity.stowage_plan || '',
        stowage_factor: activity.stowage_factor || '',
        ta_load_port: activity.ta_load_port || '',
        local_agent: activity.local_agent || '',
        inquiry_date: activity.inquiry_date?.split('T')[0] || '',
        appointment_replied_date: activity.appointment_replied_date?.split('T')[0] || '',
        eta_notice_shipper: activity.eta_notice_shipper || '',
        eta_notice_buyer: activity.eta_notice_buyer || '',
        eta_notice_ship_owner: activity.eta_notice_ship_owner || '',
        eta_notice_nominated_surveyor: activity.eta_notice_nominated_surveyor || '',
        loading_receipt: activity.loading_receipt || '',
        port_clearance_issued: activity.port_clearance_issued || '',
        status: activity.status || 'active',
        notes: activity.notes || ''
      });
    } catch (error) {
      console.error('Error fetching activity:', error);
      alert('Failed to load activity data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isEdit) {
        await activitiesAPI.update(id, formData);
        alert('Activity updated successfully!');
      } else {
        await activitiesAPI.create(formData);
        alert('Activity created successfully!');
      }
      navigate('/activities');
    } catch (error) {
      console.error('Error saving activity:', error);
      alert(error.response?.data?.message || 'Failed to save activity');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <TopBar title={isEdit ? 'Edit Activity' : 'New Activity'} />
        <div className="page-container">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title={isEdit ? 'Edit Activity' : 'New Activity'} />
      <div className="page-container">
        <div className="form-header">
          <button 
            className="btn btn-ghost"
            onClick={() => navigate('/activities')}
          >
            <FiArrowLeft />
            Back to List
          </button>
        </div>

        <div className="card form-card">
          <div className="form-card-header">
            <h2>{isEdit ? 'Edit Activity' : 'Create New Activity'}</h2>
            <p>Fill in the activity details below</p>
          </div>

          <form onSubmit={handleSubmit} className="activity-form">
            {/* Basic Information */}
            <div className="form-section">
              <h3 className="section-title">Basic Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label required">Vessel Name</label>
                  <input
                    type="text"
                    name="vessel_name"
                    value={formData.vessel_name}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label required">PIC</label>
                  <select
                    name="pic_name"
                    value={formData.pic_name}
                    onChange={handleChange}
                    className="form-select"
                    required
                  >
                    <option value="">Select PIC</option>
                    <option value="Alda">Alda</option>
                    <option value="Andri">Andri</option>
                    <option value="Bayu">Bayu</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label required">Shipper</label>
                  <input
                    type="text"
                    name="shipper_name"
                    value={formData.shipper_name}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label required">Buyer</label>
                  <input
                    type="text"
                    name="buyer_name"
                    value={formData.buyer_name}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label required">Loading Port</label>
                  <input
                    type="text"
                    name="loading_port_name"
                    value={formData.loading_port_name}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label required">Discharging Port</label>
                  <input
                    type="text"
                    name="discharging_port_name"
                    value={formData.discharging_port_name}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Shipment Details */}
            <div className="form-section">
              <h3 className="section-title">Shipment Details</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Ship Owner</label>
                  <input
                    type="text"
                    name="ship_owner"
                    value={formData.ship_owner}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Stowage Plan</label>
                  <input
                    type="text"
                    name="stowage_plan"
                    value={formData.stowage_plan}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Stowage Factor</label>
                  <input
                    type="number"
                    step="0.01"
                    name="stowage_factor"
                    value={formData.stowage_factor}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">TA Load Port</label>
                  <input
                    type="text"
                    name="ta_load_port"
                    value={formData.ta_load_port}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Local Agent</label>
                  <input
                    type="text"
                    name="local_agent"
                    value={formData.local_agent}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="pending">Pending</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="form-section">
              <h3 className="section-title">Important Dates</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Inquiry Date</label>
                  <input
                    type="date"
                    name="inquiry_date"
                    value={formData.inquiry_date}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Appointment Replied</label>
                  <input
                    type="date"
                    name="appointment_replied_date"
                    value={formData.appointment_replied_date}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">ETA Notice - Shipper</label>
                  <input
                    type="date"
                    name="eta_notice_shipper"
                    value={formData.eta_notice_shipper}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">ETA Notice - Buyer</label>
                  <input
                    type="date"
                    name="eta_notice_buyer"
                    value={formData.eta_notice_buyer}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Loading Receipt</label>
                  <input
                    type="date"
                    name="loading_receipt"
                    value={formData.loading_receipt}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Port Clearance Issued</label>
                  <input
                    type="date"
                    name="port_clearance_issued"
                    value={formData.port_clearance_issued}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="form-section">
              <h3 className="section-title">Additional Notes</h3>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="4"
                  placeholder="Add any additional notes here..."
                ></textarea>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/activities')}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <FiSave />
                {submitting ? 'Saving...' : (isEdit ? 'Update Activity' : 'Create Activity')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ActivityFormPage;
