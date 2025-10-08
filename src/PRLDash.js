import React from 'react';
import { Outlet } from 'react-router-dom';

export default function PRDash() {
  return (
    <div style={{ display: 'flex' }}>
      <div className="sidebar">
        <a href="/reports">Courses</a>
        <a href="/reports">Reports</a>
        <a href="/reports">Monitoring</a>
        <a href="/reports">Rating</a>
        <a href="/reports">Classes</a>
      </div>
      <div className="main-content">
        <h2>PRL Dashboard</h2>
        <Outlet />
      </div>
    </div>
  );
}