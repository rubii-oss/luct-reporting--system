// client/src/ReportForm.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ReportForm() {
  const userName = localStorage.getItem('userName');
  
  const [formData, setFormData] = useState({
    faculty_name: 'ICT',
    class_name: '',
    week_of_reporting: 'Week 1',
    date_of_lecture: new Date().toISOString().split('T')[0],
    course_name: '',
    course_code: '',
    lecturer_name: userName || '',
    actual_students_present: '',
    total_registered_students: '',
    venue: '',
    scheduled_time: '',
    topic_taught: '',
    learning_outcomes: '',
    lecturer_recommendations: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate required fields
    if (!formData.course_name || !formData.lecturer_name || !formData.date_of_lecture) {
      setError('Course name, lecturer name, and date are required.');
      setLoading(false);
      return;
    }

    try {
      console.log('📝 Submitting report:', formData);
      
      const response = await fetch('http://localhost:5000/api/reports', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          actual_students_present: parseInt(formData.actual_students_present) || 0,
          total_registered_students: parseInt(formData.total_registered_students) || 0
        })
      });

      const data = await response.json();
      console.log('📝 Report submission response:', data);
      
      if (response.ok) {
        alert('✅ Report submitted successfully!');
        // Reset form
        setFormData({
          faculty_name: 'ICT',
          class_name: '',
          week_of_reporting: 'Week 1',
          date_of_lecture: new Date().toISOString().split('T')[0],
          course_name: '',
          course_code: '',
          lecturer_name: userName || '',
          actual_students_present: '',
          total_registered_students: '',
          venue: '',
          scheduled_time: '',
          topic_taught: '',
          learning_outcomes: '',
          lecturer_recommendations: ''
        });
        navigate('/lecturer/reports');
      } else {
        setError(data.error || 'Failed to submit report. Please try again.');
      }
    } catch (err) {
      console.error('❌ Error submitting report:', err);
      setError('Failed to submit report. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <h2>Lecturer Reporting Form</h2>
      
      {error && (
        <div style={{ 
          color: 'red', 
          backgroundColor: '#ffe6e6', 
          padding: '15px', 
          marginBottom: '20px',
          borderRadius: '8px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ maxWidth: '800px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
          <div className="form-group">
            <label>Faculty Name *</label>
            <select
              name="faculty_name"
              value={formData.faculty_name}
              onChange={handleChange}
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

          <div className="form-group">
            <label>Class Name *</label>
            <input
              type="text"
              name="class_name"
              value={formData.class_name}
              onChange={handleChange}
              placeholder="e.g., IT101-L1"
              required
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Week of Reporting</label>
            <input
              type="text"
              name="week_of_reporting"
              value={formData.week_of_reporting}
              onChange={handleChange}
              placeholder="e.g., Week 1"
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Date of Lecture *</label>
            <input
              type="date"
              name="date_of_lecture"
              value={formData.date_of_lecture}
              onChange={handleChange}
              required
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Course Name *</label>
            <input
              type="text"
              name="course_name"
              value={formData.course_name}
              onChange={handleChange}
              placeholder="e.g., Introduction to IT"
              required
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Course Code</label>
            <input
              type="text"
              name="course_code"
              value={formData.course_code}
              onChange={handleChange}
              placeholder="e.g., IT101"
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Lecturer Name *</label>
            <input
              type="text"
              name="lecturer_name"
              value={formData.lecturer_name}
              onChange={handleChange}
              placeholder="Your name"
              required
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Students Present *</label>
            <input
              type="number"
              name="actual_students_present"
              value={formData.actual_students_present}
              onChange={handleChange}
              placeholder="Number of students present"
              required
              min="0"
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Total Registered Students *</label>
            <input
              type="number"
              name="total_registered_students"
              value={formData.total_registered_students}
              onChange={handleChange}
              placeholder="Total number of registered students"
              required
              min="0"
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Venue</label>
            <input
              type="text"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              placeholder="e.g., Room A, Lab 1"
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group">
            <label>Scheduled Time</label>
            <input
              type="text"
              name="scheduled_time"
              value={formData.scheduled_time}
              onChange={handleChange}
              placeholder="e.g., 10:00-12:00"
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Topic Taught</label>
          <textarea
            name="topic_taught"
            value={formData.topic_taught}
            onChange={handleChange}
            rows="3"
            placeholder="Brief description of the topic covered"
            style={{ width: '100%' }}
          />
        </div>

        <div className="form-group">
          <label>Learning Outcomes</label>
          <textarea
            name="learning_outcomes"
            value={formData.learning_outcomes}
            onChange={handleChange}
            rows="3"
            placeholder="What students learned from the lecture"
            style={{ width: '100%' }}
          />
        </div>

        <div className="form-group">
          <label>Lecturer Recommendations</label>
          <textarea
            name="lecturer_recommendations"
            value={formData.lecturer_recommendations}
            onChange={handleChange}
            rows="3"
            placeholder="Any recommendations or follow-up actions"
            style={{ width: '100%' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button 
            type="submit" 
            className="btn" 
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
          <button 
            type="button" 
            className="btn" 
            style={{ background: '#95a5a6' }}
            onClick={() => navigate('/lecturer')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}