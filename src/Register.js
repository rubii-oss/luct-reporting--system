import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [faculty, setFaculty] = useState('ICT');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role, faculty })
    });
    if (res.ok) {
      alert(`✅ ${role} registration successful! Please log in.`);
      navigate('/login');
    } else {
      const data = await res.json();
      alert('❌ ' + data.error);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
      <div className="login-container">
        <h2>User Registration</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input className="form-control" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          
          <div className="form-group">
            <input type="email" className="form-control" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          
          <div className="form-group">
            <input type="password" className="form-control" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          
          <div className="form-group">
            <label>Select Role</label>
            <select className="form-control" value={role} onChange={e => setRole(e.target.value)} required>
              <option value="Student">Student</option>
              <option value="Lecturer">Lecturer</option>
              <option value="PRL">PRL Officer</option>
              <option value="PL">Program Leader</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Select Faculty</label>
            <select className="form-control" value={faculty} onChange={e => setFaculty(e.target.value)} required>
              <option value="ICT">Information & Communication Technology</option>
              <option value="Business">Business Studies</option>
              <option value="Engineering">Engineering</option>
              <option value="Health">Health Sciences</option>
              <option value="Education">Education</option>
            </select>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{width: '100%'}}>Register</button>
          <p style={{ marginTop: '15px', textAlign: 'center' }}>
            <a href="/login">← Back to Login</a>
          </p>
        </form>
      </div>
    </div>
  );
}