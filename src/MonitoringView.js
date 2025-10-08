// client/src/components/MonitoringView.js
import React, { useState, useEffect } from 'react';

export default function MonitoringView() {
  const [monitoringData, setMonitoringData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:5000/api/monitoring');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('📈 Monitoring data received:', data);
      setMonitoringData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('❌ Failed to load monitoring data:', err);
      setError('Failed to load monitoring data. Please check if the server is running.');
      setMonitoringData([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="main-content">
        <h2>Monitoring Dashboard</h2>
        <p>Loading monitoring data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-content">
        <h2>Monitoring Dashboard</h2>
        <div style={{ color: 'red', padding: '20px', background: '#ffe6e6', borderRadius: '8px' }}>
          <strong>Error:</strong> {error}
          <br />
          <button onClick={fetchMonitoringData} style={{ marginTop: '10px' }} className="btn">
            Retry Loading Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <h2>Monitoring Dashboard</h2>
      <p>Track attendance trends and reporting compliance across all courses.</p>
      
      {monitoringData.length === 0 ? (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          background: '#f9f9f9', 
          borderRadius: '8px',
          color: '#666'
        }}>
          No monitoring data available. Submit reports first to see analytics.
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Course Name</th>
              <th>Total Reports</th>
              <th>Average Attendance</th>
              <th>Attendance Rate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {monitoringData.map((item, i) => (
              <tr key={i}>
                <td><strong>{item.course_name}</strong></td>
                <td>{item.total_reports}</td>
                <td>{parseFloat(item.avg_attendance || 0).toFixed(1)} students</td>
                <td>
                  <span style={{ 
                    color: item.attendance_percentage > 80 ? '#27ae60' : 
                           item.attendance_percentage > 60 ? '#f39c12' : '#e74c3c',
                    fontWeight: 'bold'
                  }}>
                    {parseFloat(item.attendance_percentage || 0).toFixed(1)}%
                  </span>
                </td>
                <td>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    backgroundColor: item.attendance_percentage > 80 ? '#d5f4e6' : 
                                    item.attendance_percentage > 60 ? '#fdebd0' : '#fadbd8',
                    color: item.attendance_percentage > 80 ? '#27ae60' : 
                           item.attendance_percentage > 60 ? '#f39c12' : '#e74c3c'
                  }}>
                    {item.attendance_percentage > 80 ? 'Excellent' : 
                     item.attendance_percentage > 60 ? 'Good' : 'Needs Attention'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
        <h4>📊 Monitoring Summary</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '15px' }}>
          <div style={{ textAlign: 'center', padding: '15px', background: 'white', borderRadius: '8px' }}>
            <h3 style={{ margin: '0', color: '#3498db' }}>{monitoringData.length}</h3>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>Courses Monitored</p>
          </div>
          <div style={{ textAlign: 'center', padding: '15px', background: 'white', borderRadius: '8px' }}>
            <h3 style={{ margin: '0', color: '#27ae60' }}>
              {monitoringData.reduce((total, item) => total + (item.total_reports || 0), 0)}
            </h3>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>Total Reports</p>
          </div>
          <div style={{ textAlign: 'center', padding: '15px', background: 'white', borderRadius: '8px' }}>
            <h3 style={{ margin: '0', color: '#f39c12' }}>
              {monitoringData.length > 0 ? 
                parseFloat(monitoringData.reduce((sum, item) => sum + (item.attendance_percentage || 0), 0) / monitoringData.length).toFixed(1) + '%' 
                : '0%'}
            </h3>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>Average Attendance Rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}