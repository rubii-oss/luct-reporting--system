import React from 'react';
import { Outlet } from 'react-router-dom';

export default function PLDash() {
  return (
    <div style={{ display: 'flex' }}>
      <div className="sidebar">
        <a href="/reports">Courses</a>
        <a href="/reports">Reports</a>
        <a href="/reports">Monitoring</a>
        <a href="/reports">Classes</a>
        <a href="/reports">Lectures</a>
        <a href="/reports">Rating</a>
      </div>
      <div className="main-content">
        <h2>Program Leader Dashboard</h2>
        <Outlet />
      </div>
    </div>
  );
}