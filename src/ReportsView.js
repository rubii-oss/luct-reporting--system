// client/src/ReportsView.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ReportsView() {
  const userRole = localStorage.getItem('userRole');
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/reports')
      .then(res => res.json())
      .then(data => {
        setReports(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load reports:', err);
        setReports([]);
        setLoading(false);
      });
  }, []);

  const exportToExcel = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/export-reports');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'lecture_reports.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      alert('Report exported successfully!');
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export report');
    }
  };

  return (
    <div className="main-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Lecture Reports</h2>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          {/* ✅ Only Lecturer can submit new reports */}
          {userRole === 'Lecturer' && (
            <button 
              className="btn" 
              onClick={() => navigate('/lecturer/report-form')}
            >
              + Create New Report
            </button>
          )}

          {/* ✅ Only PRL can export to Excel */}
          {userRole === 'PRL' && (
            <button 
              className="btn" 
              onClick={exportToExcel}
            >
              Export to Excel
            </button>
          )}
        </div>
      </div>

      {/* Reports Table */}
      {loading ? (
        <p>Loading reports...</p>
      ) : reports.length === 0 ? (
        <p>No reports available yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Lecturer</th>
              <th>Date</th>
              <th>Students Present</th>
              <th>Topic Covered</th>
              <th>Class</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r.id}>
                <td><strong>{r.course_name}</strong> ({r.course_code})</td>
                <td>{r.lecturer_name}</td>
                <td>{new Date(r.date_of_lecture).toLocaleDateString()}</td>
                <td>{r.actual_students_present} / {r.total_registered_students}</td>
                <td>{r.topic_taught}</td>
                <td>{r.class_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}