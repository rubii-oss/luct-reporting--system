import React from 'react';
import { Outlet } from 'react-router-dom';

export default function StudentDash() {
  return (
    <div style={{ display: 'flex' }}>
      <div className="sidebar">
        <a href="/reports">Monitoring</a>
        <a href="/reports">Rating</a>
      </div>
      <div className="main-content">
        <h2>Student Dashboard</h2>
        <Outlet />
      </div>
    </div>
  );
}