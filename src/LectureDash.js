import React from 'react';
import { Outlet } from 'react-router-dom';

export default function LecturerDash() {
  return (
    <div style={{ display: 'flex' }}>
      <div className="sidebar">
        <a href="/report-form">Reports</a>
        <a href="/reports">Monitoring</a>
        <a href="/reports">Rating</a>
        <a href="/reports">Classes</a>
      </div>
      <div className="main-content">
        <h2>Lecturer Dashboard</h2>
        <Outlet />
      </div>
    </div>
  );
}