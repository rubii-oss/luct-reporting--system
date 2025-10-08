// client/src/ClassesView.js
import React, { useState, useEffect } from 'react';

export default function ClassesView() {
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newClass, setNewClass] = useState({ 
    class_name: '', 
    course_name: '', 
    lecturer_name: userName || '', 
    schedule: '', 
    venue: '' 
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:5000/api/classes');
      
      console.log('Classes response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Classes data received:', data);
      
      // Ensure data is an array
      if (Array.isArray(data)) {
        setClasses(data);
      } else {
        console.error('Expected array but got:', data);
        setClasses([]);
        setError('Invalid data format received from server');
      }
    } catch (err) {
      console.error('Failed to load classes:', err);
      setError('Failed to load classes. Please check if the server is running.');
      setClasses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClass)
      });
      
      if (res.ok) {
        await fetchClasses();
        setNewClass({ 
          class_name: '', 
          course_name: '', 
          lecturer_name: userName || '', 
          schedule: '', 
          venue: '' 
        });
        alert('Class added successfully!');
      } else {
        const errorData = await res.json();
        alert('Failed to add class: ' + (errorData.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error adding class:', err);
      alert('Failed to add class. Please check your connection.');
    }
  };

  // ✅ ADDED MISSING HANDLEDELETE FUNCTION
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return;
    
    try {
      const res = await fetch(`http://localhost:5000/api/classes/${id}`, { 
        method: 'DELETE' 
      });
      
      if (res.ok) {
        await fetchClasses();
        alert('Class deleted successfully!');
      } else {
        const errorData = await res.json();
        alert('Failed to delete class: ' + (errorData.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error deleting class:', err);
      alert('Failed to delete class. Please check your connection.');
    }
  };

  if (loading) {
    return (
      <div className="main-content">
        <h2>Classes Management</h2>
        <p>Loading classes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-content">
        <h2>Classes Management</h2>
        <div style={{ color: 'red', padding: '20px', background: '#ffe6e6', borderRadius: '8px' }}>
          <strong>Error:</strong> {error}
          <br />
          <button onClick={fetchClasses} style={{ marginTop: '10px' }} className="btn">
            Retry Loading Classes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <h2>Classes Management</h2>

      {/* Show "Add Class" form ONLY to PL, PRL, or Lecturer */}
      {(userRole === 'PL' || userRole === 'PRL' || userRole === 'Lecturer') && (
        <form onSubmit={handleAdd} style={{ marginBottom: '30px', padding: '20px', background: '#f9f9f9', borderRadius: '8px' }}>
          <h4>Add New Class</h4>
          <div style={{ display: 'grid', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label>Class Name *</label>
                <input
                  placeholder="e.g., IT101-L1"
                  value={newClass.class_name}
                  onChange={e => setNewClass({...newClass, class_name: e.target.value})}
                  required
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label>Course Name *</label>
                <input
                  placeholder="e.g., Intro to IT"
                  value={newClass.course_name}
                  onChange={e => setNewClass({...newClass, course_name: e.target.value})}
                  required
                  style={{ width: '100%' }}
                />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <div>
                <label>Lecturer Name *</label>
                <input
                  placeholder="Lecturer name"
                  value={newClass.lecturer_name}
                  onChange={e => setNewClass({...newClass, lecturer_name: e.target.value})}
                  required
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label>Schedule *</label>
                <input
                  placeholder="e.g., Mon 10:00-12:00"
                  value={newClass.schedule}
                  onChange={e => setNewClass({...newClass, schedule: e.target.value})}
                  required
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label>Venue *</label>
                <input
                  placeholder="e.g., Room A, Lab 5"
                  value={newClass.venue}
                  onChange={e => setNewClass({...newClass, venue: e.target.value})}
                  required
                  style={{ width: '100%' }}
                />
              </div>
            </div>
            
            <button type="submit" className="btn" style={{ justifySelf: 'start' }}>
              Add Class
            </button>
          </div>
        </form>
      )}

      {/* Classes Table */}
      <h4>Available Classes ({classes.length})</h4>
      {classes.length === 0 ? (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          background: '#f9f9f9', 
          borderRadius: '8px',
          color: '#666'
        }}>
          No classes found. { (userRole === 'PL' || userRole === 'PRL' || userRole === 'Lecturer') && 'Use the form above to add classes.' }
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Course</th>
              <th>Lecturer</th>
              <th>Schedule</th>
              <th>Venue</th>
              {(userRole === 'PL' || userRole === 'PRL' || userRole === 'Lecturer') && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {classes.map(c => (
              <tr key={c.id}>
                <td><strong>{c.class_name}</strong></td>
                <td>{c.course_name}</td>
                <td>{c.lecturer_name}</td>
                <td>{c.schedule}</td>
                <td>{c.venue}</td>
                {/* Delete button ONLY for PL/PRL/Lecturer */}
                {(userRole === 'PL' || userRole === 'PRL' || userRole === 'Lecturer') && (
                  <td>
                    <button 
                      className="btn-danger" 
                      onClick={() => handleDelete(c.id)}
                      style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}