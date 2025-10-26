import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { activitiesAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiSearch, FiFilter } from 'react-icons/fi';
import TopBar from '../components/TopBar';
import ActivityDetailModal from '../components/ActivityDetailModal';
import '../styles/activities.css';

const ActivitiesPage = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await activitiesAPI.getAll();
      setActivities(response.data.data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      alert('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this activity?')) {
      return;
    }

    try {
      await activitiesAPI.delete(id);
      alert('Activity deleted successfully');
      fetchActivities();
    } catch (error) {
      console.error('Error deleting activity:', error);
      alert('Failed to delete activity');
    }
  };

  const handleViewDetail = (activity) => {
    setSelectedActivity(activity);
    setShowDetailModal(true);
  };

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = 
      activity.vessel_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.pic_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.shipper_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || activity.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <>
        <TopBar title="Data Activity" />
        <div className="page-container">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading activities...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title="Data Activity" />
      <div className="page-container">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1>Activity Management</h1>
            <p className="subtitle">Manage all shipping activities</p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/new-activity')}
          >
            <FiPlus />
            New Activity
          </button>
        </div>

        {/* Filters */}
        <div className="card filters-card">
          <div className="filters-container">
            <div className="search-box-large">
              <FiSearch className="search-icon-large" />
              <input
                type="text"
                placeholder="Search by vessel, PIC, or shipper..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input-large"
              />
            </div>

            <div className="filter-group">
              <FiFilter />
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
        </div>

        {/* Activities Table */}
        <div className="card">
          <div className="table-header">
            <h3>Activities List</h3>
            <span className="count-badge">{filteredActivities.length} items</span>
          </div>

          {filteredActivities.length === 0 ? (
            <div className="empty-state">
              <p>No activities found</p>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/new-activity')}
              >
                <FiPlus />
                Create First Activity
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Vessel</th>
                    <th>PIC</th>
                    <th>Shipper</th>
                    <th>Buyer</th>
                    <th>Loading Port</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredActivities.map((activity) => (
                    <tr key={activity.id}>
                      <td className="font-weight-500">{activity.vessel_name}</td>
                      <td>
                        <span 
                          className="pic-badge"
                          style={{ backgroundColor: activity.pic_color || '#8B9FDE' }}
                        >
                          {activity.pic_name}
                        </span>
                      </td>
                      <td>{activity.shipper_name}</td>
                      <td>{activity.buyer_name}</td>
                      <td>{activity.loading_port_name}</td>
                      <td>
                        <span className={`badge badge-${
                          activity.status === 'completed' ? 'success' :
                          activity.status === 'active' ? 'info' : 'warning'
                        }`}>
                          {activity.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn-icon btn-icon-info"
                            onClick={() => handleViewDetail(activity)}
                            title="View Details"
                          >
                            <FiEye />
                          </button>
                          <button
                            className="btn-icon btn-icon-warning"
                            onClick={() => navigate(`/edit-activity/${activity.id}`)}
                            title="Edit"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            className="btn-icon btn-icon-danger"
                            onClick={() => handleDelete(activity.id)}
                            title="Delete"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail Modal */}
        {showDetailModal && (
          <ActivityDetailModal
            activity={selectedActivity}
            onClose={() => {
              setShowDetailModal(false);
              setSelectedActivity(null);
            }}
            onRefresh={fetchActivities}
          />
        )}
      </div>
    </>
  );
};

export default ActivitiesPage;
