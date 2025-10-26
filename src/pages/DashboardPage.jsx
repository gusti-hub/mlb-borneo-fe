import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { FiRefreshCw, FiTrendingUp, FiPackage, FiActivity, FiAward } from 'react-icons/fi';
import TopBar from '../components/TopBar';
import '../styles/dashboard.css';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getData();
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await dashboardAPI.triggerCalculation();
      await fetchDashboardData();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <>
        <TopBar title="Dashboard" />
        <div className="dashboard-container">
          <div className="loading-wrapper">
            <div className="spinner-modern"></div>
            <p>Loading dashboard...</p>
          </div>
        </div>
      </>
    );
  }

  const picPoints = dashboardData?.picPoints || [];
  const shipperTrend = dashboardData?.shipperTrend || [];
  const loadingPortTrend = dashboardData?.loadingPortTrend || [];

  // Calculate totals
  const totalActivities = picPoints.reduce((sum, pic) => 
    sum + pic.completed + pic.active + pic.pending, 0
  );
  const totalCompleted = picPoints.reduce((sum, pic) => sum + pic.completed, 0);
  const totalActive = picPoints.reduce((sum, pic) => sum + pic.active, 0);
  const totalPending = picPoints.reduce((sum, pic) => sum + pic.pending, 0);

  // Chart data
  const picChartData = picPoints.map(pic => ({
    name: pic.pic_name,
    Completed: pic.completed,
    Active: pic.active,
    Pending: pic.pending,
    Total: pic.points
  }));

  const shipperData = shipperTrend
    .reduce((acc, item) => {
      const existing = acc.find(x => x.name === item.shipper_name);
      if (existing) existing.value += item.transaction_count;
      else acc.push({ name: item.shipper_name, value: item.transaction_count });
      return acc;
    }, [])
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const portData = loadingPortTrend
    .reduce((acc, item) => {
      const existing = acc.find(x => x.name === item.port_name);
      if (existing) existing.value += item.usage_count;
      else acc.push({ name: item.port_name, value: item.usage_count });
      return acc;
    }, [])
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  return (
    <>
      <TopBar title="Dashboard" />
      <div className="dashboard-container">
        
        {/* Header Section */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Dashboard Overview</h1>
            <p className="dashboard-subtitle">Real-time activity monitoring and performance metrics</p>
          </div>
          <button 
            onClick={handleRefresh} 
            disabled={refreshing}
            className="refresh-button"
          >
            <FiRefreshCw className={refreshing ? 'spinning' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card gradient-blue">
            <div className="stat-icon">
              <FiPackage />
            </div>
            <div className="stat-content">
              <p className="stat-label">Total Activities</p>
              <h2 className="stat-value">{totalActivities}</h2>
              <p className="stat-change positive">All time</p>
            </div>
          </div>

          <div className="stat-card gradient-green">
            <div className="stat-icon">
              <FiTrendingUp />
            </div>
            <div className="stat-content">
              <p className="stat-label">Completed</p>
              <h2 className="stat-value">{totalCompleted}</h2>
              <p className="stat-change positive">
                {totalActivities > 0 ? Math.round((totalCompleted/totalActivities)*100) : 0}% of total
              </p>
            </div>
          </div>

          <div className="stat-card gradient-purple">
            <div className="stat-icon">
              <FiActivity />
            </div>
            <div className="stat-content">
              <p className="stat-label">Active</p>
              <h2 className="stat-value">{totalActive}</h2>
              <p className="stat-change">In progress</p>
            </div>
          </div>

          <div className="stat-card gradient-orange">
            <div className="stat-icon">
              <FiAward />
            </div>
            <div className="stat-content">
              <p className="stat-label">Pending</p>
              <h2 className="stat-value">{totalPending}</h2>
              <p className="stat-change">Waiting</p>
            </div>
          </div>
        </div>

        {/* PIC Performance Section */}
        <div className="section-card">
          <div className="section-header">
            <div>
              <h2 className="section-title">PIC Performance</h2>
              <p className="section-subtitle">Individual performance metrics and activity breakdown</p>
            </div>
          </div>

          <div className="pic-cards">
            {picPoints.map((pic, index) => (
              <div key={index} className="pic-card">
                <div className="pic-card-header">
                  <div className="pic-avatar" style={{
                    background: index === 0 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' :
                                index === 1 ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' :
                                'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
                  }}>
                    {pic.pic_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="pic-name">{pic.pic_name}</h3>
                    <p className="pic-points">{pic.points} points</p>
                  </div>
                </div>
                <div className="pic-stats">
                  <div className="pic-stat">
                    <span className="pic-stat-label">Completed</span>
                    <span className="pic-stat-value completed">{pic.completed}</span>
                  </div>
                  <div className="pic-stat">
                    <span className="pic-stat-label">Active</span>
                    <span className="pic-stat-value active">{pic.active}</span>
                  </div>
                  <div className="pic-stat">
                    <span className="pic-stat-label">Pending</span>
                    <span className="pic-stat-value pending">{pic.pending}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* PIC Performance Chart */}
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={picChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#9CA3AF"
                  tick={{ fill: '#6B7280', fontSize: 14 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  tick={{ fill: '#6B7280', fontSize: 14 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(255, 255, 255, 0.98)',
                    border: '1px solid #E5E7EB',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    padding: '12px'
                  }}
                  labelStyle={{ fontWeight: 600, color: '#111827', marginBottom: '8px' }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Bar dataKey="Completed" fill="#10B981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Active" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Pending" fill="#F59E0B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="charts-grid">
          {/* Top Shippers */}
          <div className="section-card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Top Shippers</h2>
                <p className="section-subtitle">Most active shipping partners</p>
              </div>
              <span className="badge-count">{shipperData.length} shippers</span>
            </div>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={shipperData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis 
                    type="number" 
                    stroke="#9CA3AF"
                    tick={{ fill: '#6B7280', fontSize: 13 }}
                    axisLine={{ stroke: '#E5E7EB' }}
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={140}
                    stroke="#9CA3AF"
                    tick={{ fill: '#6B7280', fontSize: 13 }}
                    axisLine={{ stroke: '#E5E7EB' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'rgba(255, 255, 255, 0.98)',
                      border: '1px solid #E5E7EB',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      padding: '12px'
                    }}
                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  />
                  <Bar dataKey="value" fill="#3B82F6" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Ports */}
          <div className="section-card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Top Loading Ports</h2>
                <p className="section-subtitle">Most utilized ports</p>
              </div>
              <span className="badge-count">{portData.length} ports</span>
            </div>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={portData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis 
                    type="number" 
                    stroke="#9CA3AF"
                    tick={{ fill: '#6B7280', fontSize: 13 }}
                    axisLine={{ stroke: '#E5E7EB' }}
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={120}
                    stroke="#9CA3AF"
                    tick={{ fill: '#6B7280', fontSize: 13 }}
                    axisLine={{ stroke: '#E5E7EB' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'rgba(255, 255, 255, 0.98)',
                      border: '1px solid #E5E7EB',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      padding: '12px'
                    }}
                    cursor={{ fill: 'rgba(16, 185, 129, 0.1)' }}
                  />
                  <Bar dataKey="value" fill="#10B981" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </>
  );
};

export default DashboardPage;
