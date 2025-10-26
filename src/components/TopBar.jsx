import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FiBell, FiSearch } from 'react-icons/fi';
import '../styles/topbar.css';

const TopBar = ({ title = 'Dashboard' }) => {
  const { user } = useAuth();

  return (
    <div className="topbar">
      <div className="topbar-left">
        <h2 className="page-title">{title}</h2>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="search-input"
          />
        </div>

        <button className="notification-btn">
          <FiBell />
          <span className="notification-badge">3</span>
        </button>

        <div className="user-menu">
          <div className="user-avatar-small">
            {user?.full_name?.charAt(0) || 'A'}
          </div>
          <div className="user-info-small">
            <p className="user-name-small">{user?.full_name || 'Admin'}</p>
            <p className="user-role-small">{user?.role || 'Administrator'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
