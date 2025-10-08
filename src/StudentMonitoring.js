import React, { useState, useEffect } from 'react';

export default function StudentMonitoring() {
  const [academicData, setAcademicData] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('🔄 Fetching student monitoring data...');
        
        // Load academic data
        const academicResponse = await fetch('http://localhost:5000/api/student-academic');
        if (!academicResponse.ok) throw new Error('Academic data failed');
        const academicData = await academicResponse.json();
        console.log('✅ Academic data:', academicData);
        setAcademicData(Array.isArray(academicData) ? academicData : []);

        // Load assignments
        const assignmentsResponse = await fetch('http://localhost:5000/api/assignments');
        if (!assignmentsResponse.ok) throw new Error('Assignments failed');
        const assignmentsData = await assignmentsResponse.json();
        console.log('✅ Assignments data:', assignmentsData);
        setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);

        // Load classes
        const classesResponse = await fetch('http://localhost:5000/api/classes');
        if (!classesResponse.ok) throw new Error('Classes failed');
        const classesData = await classesResponse.json();
        console.log('✅ Classes data:', classesData);
        setClasses(Array.isArray(classesData) ? classesData : []);

      } catch (err) {
        console.error('❌ Failed to load data:', err);
        setError('Failed to load data: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="main-content">
        <h2>Student Academic Monitoring</h2>
        <p>Loading your academic data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-content">
        <h2>Student Academic Monitoring</h2>
        <div style={{ color: 'red', padding: '20px', background: '#ffe6e6', borderRadius: '8px' }}>
          <strong>Error:</strong> {error}
          <button onClick={() => window.location.reload()} style={{ marginTop: '10px' }} className="btn">
            Retry Loading Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <h2>Student Academic Monitoring</h2>
      
      {/* Academic Records */}
      <section style={{ marginBottom: '30px' }}>
        <h3>📚 My Academic Records ({academicData.length})</h3>
        {academicData.length === 0 ? (
          <p>No academic records available.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Course Code</th>
                <th>Class</th>
                <th>Schedule</th>
                <th>Venue</th>
              </tr>
            </thead>
            <tbody>
              {academicData.map((item, i) => (
                <tr key={i}>
                  <td>{item.course_name || 'N/A'}</td>
                  <td>{item.course_code || 'N/A'}</td>
                  <td>{item.class_name || 'N/A'}</td>
                  <td>{item.schedule || 'N/A'}</td>
                  <td>{item.venue || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Available Classes */}
      <section style={{ marginBottom: '30px' }}>
        <h3>🏫 Available Classes ({classes.length})</h3>
        {classes.length === 0 ? (
          <p>No classes available.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Class Name</th>
                <th>Course</th>
                <th>Lecturer</th>
                <th>Schedule</th>
                <th>Venue</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Assignments */}
      <section>
        <h3>📝 Assignments & Due Dates ({assignments.length})</h3>
        {assignments.length === 0 ? (
          <p>No assignments available.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Assignment Title</th>
                <th>Due Date</th>
                <th>Lecturer</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.id}>
                  <td>{a.course_name}</td>
                  <td><strong>{a.assignment_title}</strong></td>
                  <td>{new Date(a.due_date).toLocaleDateString()}</td>
                  <td>{a.lecturer_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}