// client/src/RatingView.js
import React, { useState, useEffect } from 'react';

export default function RatingView() {
  const userRole = localStorage.getItem('userRole');
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [comment, setComment] = useState('');
  const [lecturerName, setLecturerName] = useState('');
  const [courseName, setCourseName] = useState('');

  useEffect(() => {
    fetchRatings();
  }, []);

  const fetchRatings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:5000/api/ratings');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('⭐ Ratings data received:', data);
      setRatings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('❌ Failed to load ratings:', err);
      setError('Failed to load ratings. Please check if the server is running.');
      setRatings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!userId) {
      alert('You must be logged in to rate.');
      return;
    }

    // Only Students can submit ratings
    if (userRole !== 'Student') {
      alert('Only students can submit ratings.');
      return;
    }

    if (!lecturerName.trim() || !courseName.trim()) {
      alert('Please provide lecturer name and course name.');
      return;
    }

    try {
      console.log('⭐ Submitting rating:', { 
        rater_id: userId,
        rater_name: userName,
        lecturer_name: lecturerName,
        course_name: courseName,
        rating: ratingValue, 
        comment 
      });

      const res = await fetch('http://localhost:5000/api/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rater_id: userId,
          rater_name: userName,
          lecturer_name: lecturerName,
          course_name: courseName,
          rating: ratingValue, 
          comment
        })
      });

      const responseData = await res.json();
      console.log('⭐ Rating submission response:', responseData);

      if (res.ok) {
        alert('✅ Rating submitted successfully!');
        setComment('');
        setLecturerName('');
        setCourseName('');
        setRatingValue(5);
        // Refresh ratings
        fetchRatings();
      } else {
        alert('❌ ' + (responseData.error || 'Failed to submit rating'));
      }
    } catch (err) {
      console.error('❌ Error submitting rating:', err);
      alert('❌ Failed to submit rating. Please check your connection.');
    }
  };

  if (loading) {
    return (
      <div className="main-content">
        <h2>Lecture Ratings</h2>
        <p>Loading ratings...</p>
      </div>
    );
  }

  return (
    <div className="main-content">
      <h2>Lecture Ratings</h2>

      {error && (
        <div style={{ 
          color: 'red', 
          backgroundColor: '#ffe6e6', 
          padding: '15px', 
          marginBottom: '20px',
          borderRadius: '8px'
        }}>
          <strong>Error:</strong> {error}
          <button onClick={fetchRatings} style={{ marginTop: '10px' }} className="btn">
            Retry Loading Ratings
          </button>
        </div>
      )}

      {/* Rating form ONLY for Students */}
      {userRole === 'Student' && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '30px', padding: '20px', background: '#f9f9f9', borderRadius: '8px' }}>
          <h4>Submit Your Rating</h4>
          
          <div className="form-group">
            <label>Lecturer Name *</label>
            <input 
              type="text"
              value={lecturerName}
              onChange={e => setLecturerName(e.target.value)}
              required
              style={{ width: '100%' }}
              placeholder="Enter lecturer's full name"
            />
          </div>

          <div className="form-group">
            <label>Course Name *</label>
            <input 
              type="text"
              value={courseName}
              onChange={e => setCourseName(e.target.value)}
              required
              style={{ width: '100%' }}
              placeholder="Enter course name"
            />
          </div>

          <div className="form-group">
            <label>Rating (1–5 Stars) *</label>
            <select 
              value={ratingValue} 
              onChange={e => setRatingValue(Number(e.target.value))}
              style={{width: '100%'}}
              required
            >
              <option value="1">1 ⭐ - Poor</option>
              <option value="2">2 ⭐⭐ - Fair</option>
              <option value="3">3 ⭐⭐⭐ - Good</option>
              <option value="4">4 ⭐⭐⭐⭐ - Very Good</option>
              <option value="5">5 ⭐⭐⭐⭐⭐ - Excellent</option>
            </select>
          </div>

          <div className="form-group">
            <label>Comment (Optional)</label>
            <textarea 
              value={comment} 
              onChange={e => setComment(e.target.value)} 
              rows="3"
              placeholder="Share your feedback about the lecturer and lecture..."
              style={{width: '100%'}}
            />
          </div>

          <button type="submit" className="btn">Submit Rating</button>
        </form>
      )}

      {/* Existing Ratings — visible to all roles */}
      <h3>Submitted Ratings ({ratings.length})</h3>
      {ratings.length === 0 ? (
        <p>No ratings available yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Lecturer</th>
              <th>Rated By</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {ratings.map((r, i) => (
              <tr key={i}>
                <td>{r.course_name}</td>
                <td><strong>{r.lecturer_name}</strong></td>
                <td>{r.rater_name || 'Anonymous'}</td>
                <td>
                  <span style={{ color: '#ffc107', fontSize: '1.2em' }}>
                    {'⭐'.repeat(r.rating)}
                  </span>
                  ({r.rating}/5)
                </td>
                <td>{r.comment || '—'}</td>
                <td>{r.created_at ? new Date(r.created_at).toLocaleDateString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}