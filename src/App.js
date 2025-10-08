// client/src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import './App.css';

// ========== COMPONENT IMPORTS ==========
import Register from './Register';
import ClassesView from './ClassesView';
import RatingView from './RatingView';
import ReportForm from './ReportForm';
import ReportsView from './ReportsView';
import CoursesView from './CoursesView';
import StudentMonitoring from './StudentMonitoring';
import MonitoringView from './MonitoringView'; // Import the new MonitoringView

// ========== LOGOUT BUTTON ==========
const LogoutButton = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    localStorage.removeItem('userFaculty');
    alert('You have been logged out.');
    navigate('/login');
  };
  return (
    <button onClick={handleLogout} className="logout-btn">
      Logout
    </button>
  );
};

// ========== DASHBOARD LAYOUT ==========
const DashboardLayout = ({ role, children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const modules = {
    Student: [
      { name: '📊 Academic Monitoring', path: '/student/monitoring' },
      { name: '⭐ Rate Lectures', path: '/student/rating' }
    ],
    Lecturer: [
      { name: '📋 Create Report', path: '/lecturer/report-form' },
      { name: '📊 View Reports', path: '/lecturer/reports' },
      { name: '📈 Monitoring', path: '/lecturer/monitoring' },
      { name: '⭐ Ratings', path: '/lecturer/rating' },
      { name: '🏫 Classes', path: '/lecturer/classes' }
    ],
    PRL: [
      { name: '📚 Courses', path: '/prl/courses' },
      { name: '📋 Reports', path: '/prl/reports' },
      { name: '📈 Monitoring', path: '/prl/monitoring' },
      { name: '⭐ Ratings', path: '/prl/rating' },
      { name: '🏫 Classes', path: '/prl/classes' }
    ],
    PL: [
      { name: '📚 Courses', path: '/pl/courses' },
      { name: '📋 Reports', path: '/pl/reports' },
      { name: '📈 Monitoring', path: '/pl/monitoring' },
      { name: '⭐ Ratings', path: '/pl/rating' },
      { name: '🏫 Classes', path: '/pl/classes' }
    ]
  }[role] || [];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div className="sidebar">
        <h3>{role} Dashboard</h3>
        {modules.map((mod, i) => (
          <button 
            key={i}
            className={`sidebar-link ${location.pathname === mod.path ? 'active' : ''}`}
            onClick={() => navigate(mod.path)}
          >
            {mod.name}
          </button>
        ))}
      </div>
      
      {/* Main Content */}
      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Welcome, {localStorage.getItem('userName')}!</h2>
          <LogoutButton />
        </div>
        {children}
      </div>
    </div>
  );
};

// ========== PROTECTED ROUTE ==========
const ProtectedRoute = ({ children, requiredRole }) => {
  const userRole = localStorage.getItem('userRole');
  const location = useLocation();
  
  if (!userRole) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  if (requiredRole && userRole !== requiredRole) {
    alert('Access denied');
    return <Navigate to={`/${userRole.toLowerCase()}`} replace />;
  }
  
  return children;
};

// ========== LOGIN COMPONENT ==========
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        localStorage.setItem('userRole', data.role);
        localStorage.setItem('userName', data.name);
        localStorage.setItem('userId', data.id);
        localStorage.setItem('userFaculty', data.faculty || '');
        alert(`Welcome ${data.name}!`);
        navigate(`/${data.role.toLowerCase()}`);
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (error) {
      alert('Network error. Check if server is running.');
    }
  };

  return (
    <div className="login-container">
      <h2>LUCT Faculty Login</h2>
      <form onSubmit={handleLogin}>
        <div className="form-group">
          <input 
            type="email" 
            className="form-control" 
            placeholder="Email" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
          />
        </div>
        <div className="form-group">
          <input 
            type="password" 
            className="form-control" 
            placeholder="Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required 
          />
        </div>
        <button type="submit" className="btn btn-primary">Sign In</button>
        <p style={{ marginTop: '15px' }}>
          Don't have an account? <a href="/register">Register here</a>
        </p>
      </form>
    </div>
  );
};

// ========== MAIN APP ==========
function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const role = localStorage.getItem('userRole');
    const name = localStorage.getItem('userName');
    if (role && name) {
      setUser({ role, name });
    }
  }, []);

  return (
    <Router>
      <div className="app">
        <div className="navbar">
          <strong>LUCT Faculty Reporting System</strong>
          {user && <span>Welcome, {user.name} ({user.role})</span>}
        </div>
        
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Student Routes */}
          <Route path="/student" element={
            <ProtectedRoute requiredRole="Student">
              <DashboardLayout role="Student">
                <div>
                  <h3>Student Dashboard</h3>
                  <p>Access your academic records, view classes, and rate lectures.</p>
                </div>
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/monitoring" element={
            <ProtectedRoute requiredRole="Student">
              <DashboardLayout role="Student">
                <StudentMonitoring />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/rating" element={
            <ProtectedRoute requiredRole="Student">
              <DashboardLayout role="Student">
                <RatingView />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Lecturer Routes */}
          <Route path="/lecturer" element={
            <ProtectedRoute requiredRole="Lecturer">
              <DashboardLayout role="Lecturer">
                <div>
                  <h3>Lecturer Dashboard</h3>
                  <p>Submit lecture reports and manage your classes.</p>
                </div>
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/lecturer/report-form" element={
            <ProtectedRoute requiredRole="Lecturer">
              <DashboardLayout role="Lecturer">
                <ReportForm />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/lecturer/reports" element={
            <ProtectedRoute requiredRole="Lecturer">
              <DashboardLayout role="Lecturer">
                <ReportsView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/lecturer/monitoring" element={
            <ProtectedRoute requiredRole="Lecturer">
              <DashboardLayout role="Lecturer">
                <MonitoringView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/lecturer/rating" element={
            <ProtectedRoute requiredRole="Lecturer">
              <DashboardLayout role="Lecturer">
                <RatingView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/lecturer/classes" element={
            <ProtectedRoute requiredRole="Lecturer">
              <DashboardLayout role="Lecturer">
                <ClassesView />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* PRL Routes */}
          <Route path="/prl" element={
            <ProtectedRoute requiredRole="PRL">
              <DashboardLayout role="PRL">
                <div>
                  <h3>PRL Dashboard</h3>
                  <p>Manage courses, monitor reports, and oversee classes.</p>
                </div>
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/prl/courses" element={
            <ProtectedRoute requiredRole="PRL">
              <DashboardLayout role="PRL">
                <CoursesView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/prl/reports" element={
            <ProtectedRoute requiredRole="PRL">
              <DashboardLayout role="PRL">
                <ReportsView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/prl/monitoring" element={
            <ProtectedRoute requiredRole="PRL">
              <DashboardLayout role="PRL">
                <MonitoringView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/prl/rating" element={
            <ProtectedRoute requiredRole="PRL">
              <DashboardLayout role="PRL">
                <RatingView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/prl/classes" element={
            <ProtectedRoute requiredRole="PRL">
              <DashboardLayout role="PRL">
                <ClassesView />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* PL Routes */}
          <Route path="/pl" element={
            <ProtectedRoute requiredRole="PL">
              <DashboardLayout role="PL">
                <div>
                  <h3>Program Leader Dashboard</h3>
                  <p>Oversee program delivery and course management.</p>
                </div>
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/pl/courses" element={
            <ProtectedRoute requiredRole="PL">
              <DashboardLayout role="PL">
                <CoursesView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/pl/reports" element={
            <ProtectedRoute requiredRole="PL">
              <DashboardLayout role="PL">
                <ReportsView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/pl/monitoring" element={
            <ProtectedRoute requiredRole="PL">
              <DashboardLayout role="PL">
                <MonitoringView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/pl/rating" element={
            <ProtectedRoute requiredRole="PL">
              <DashboardLayout role="PL">
                <RatingView />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/pl/classes" element={
            <ProtectedRoute requiredRole="PL">
              <DashboardLayout role="PL">
                <ClassesView />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        
        <div className="footer">
          &copy; {new Date().getFullYear()} LUCT Faculty Reporting System
        </div>
      </div>
    </Router>
  );
}

export default App;