import React, { useState, useEffect } from 'react';

export default function CoursesView() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newCourse, setNewCourse] = useState({ 
    course_code: '', 
    course_name: '', 
    faculty: 'ICT' 
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:5000/api/courses');
      
      console.log('Courses response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Courses data received:', data);
      
      if (Array.isArray(data)) {
        setCourses(data);
      } else {
        console.error('Expected array but got:', data);
        setCourses([]);
        setError('Invalid data format received from server');
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
      setError('Failed to load courses. Please check if the server is running.');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      console.log('Adding course:', newCourse);
      
      const res = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourse)
      });
      
      const responseData = await res.json();
      console.log('Add course response:', responseData);
      
      if (res.ok) {
        await fetchCourses();
        setNewCourse({ course_code: '', course_name: '', faculty: 'ICT' });
        alert('Course added successfully!');
      } else {
        alert('Failed to add course: ' + (responseData.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error adding course:', err);
      alert('Failed to add course. Please check your connection.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    
    try {
      const res = await fetch(`http://localhost:5000/api/courses/${id}`, { 
        method: 'DELETE' 
      });
      
      if (res.ok) {
        await fetchCourses();
        alert('Course deleted successfully!');
      } else {
        const errorData = await res.json();
        alert('Failed to delete course: ' + (errorData.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error deleting course:', err);
      alert('Failed to delete course. Please check your connection.');
    }
  };

  if (loading) {
    return (
      <div className="main-content">
        <h2>Courses Management</h2>
        <p>Loading courses...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-content">
        <h2>Courses Management</h2>
        <div style={{ color: 'red', padding: '20px', background: '#ffe6e6', borderRadius: '8px' }}>
          <strong>Error:</strong> {error}
          <br />
          <button onClick={fetchCourses} style={{ marginTop: '10px' }} className="btn">
            Retry Loading Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <h2>Courses Management</h2>

      {/* Add Course Form */}
      <form 
        onSubmit={handleAdd} 
        style={{ 
          marginBottom: '30px', 
          padding: '20px', 
          background: '#f9f9f9', 
          borderRadius: '8px' 
        }}
      >
        <h4>Add New Course</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
          <div>
            <label>Course Code *</label>
            <input
              placeholder="e.g., IT101"
              value={newCourse.course_code}
              onChange={e => setNewCourse({...newCourse, course_code: e.target.value.toUpperCase()})}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label>Course Name *</label>
            <input
              placeholder="e.g., Intro to IT"
              value={newCourse.course_name}
              onChange={e => setNewCourse({...newCourse, course_name: e.target.value})}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label>Faculty *</label>
            <select
              value={newCourse.faculty}
              onChange={e => setNewCourse({...newCourse, faculty: e.target.value})}
              required
              style={{ width: '100%' }}
            >
              <option value="ICT">ICT</option>
              <option value="Business">Business</option>
              <option value="Engineering">Engineering</option>
              <option value="Health">Health Sciences</option>
              <option value="Education">Education</option>
            </select>
          </div>
          <button type="submit" className="btn" style={{ height: 'fit-content' }}>
            Add Course
          </button>
        </div>
      </form>

      {/* Courses Table */}
      <h4>Available Courses ({courses.length})</h4>
      {courses.length === 0 ? (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          background: '#f9f9f9', 
          borderRadius: '8px',
          color: '#666'
        }}>
          No courses available. Use the form above to add courses.
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Faculty</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(c => (
              <tr key={c.id}>
                <td><strong>{c.course_code}</strong></td>
                <td>{c.course_name}</td>
                <td>{c.faculty}</td>
                <td>
                  <button 
                    className="btn-danger" 
                    onClick={() => handleDelete(c.id)}
                    style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}