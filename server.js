const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'luct_db',
  multipleStatements: true
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to MySQL database: luct_db');
});

// COMPREHENSIVE DEBUG ENDPOINT
app.get('/api/debug-all', (req, res) => {
  console.log('🔍 Comprehensive debug check...');
  
  const sql = `
    SHOW TABLES;
    SELECT id, name, email, role FROM users;
    SELECT * FROM courses;
    SELECT * FROM classes;
    SELECT * FROM reports;
    SELECT * FROM ratings;
    SELECT COUNT(*) as report_count FROM reports;
    SELECT COUNT(*) as rating_count FROM ratings;
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Debug check failed:', err);
      return res.status(500).json({ 
        error: 'Database error', 
        details: err.message 
      });
    }
    
    const data = {
      tables: results[0],
      users: results[1],
      courses: results[2],
      classes: results[3],
      reports: results[4],
      ratings: results[5],
      report_count: results[6][0].report_count,
      rating_count: results[7][0].rating_count
    };
    
    console.log('🔍 Debug Results:');
    console.log('- Tables:', results[0].map(t => Object.values(t)[0]));
    console.log('- Users:', results[1].length);
    console.log('- Courses:', results[2].length);
    console.log('- Classes:', results[3].length);
    console.log('- Reports:', results[4].length);
    console.log('- Ratings:', results[5].length);
    
    res.json(data);
  });
});

// SIMPLE CLASSES ENDPOINT
app.get('/api/classes', (req, res) => {
  console.log('📦 Fetching classes...');
  const sql = 'SELECT * FROM classes';
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Classes query error:', err);
      return res.status(500).json({ error: 'Failed to load classes' });
    }
    console.log(`✅ Returning ${results.length} classes`);
    res.json(results);
  });
});

// SIMPLE STUDENT ACADEMIC ENDPOINT
app.get('/api/student-academic', (req, res) => {
  console.log('📦 Fetching student academic data...');
  const sql = `
    SELECT 
      c.course_name,
      c.course_code,
      cl.class_name,
      cl.schedule,
      cl.venue
    FROM courses c
    LEFT JOIN classes cl ON c.course_name = cl.course_name
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Student academic query error:', err);
      return res.status(500).json({ error: 'Failed to load academic data' });
    }
    console.log(`✅ Returning ${results.length} academic records`);
    res.json(results);
  });
});

// SIMPLE ASSIGNMENTS ENDPOINT
app.get('/api/assignments', (req, res) => {
  console.log('📦 Fetching assignments...');
  const sql = 'SELECT * FROM assignments';
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Assignments query error:', err);
      return res.status(500).json({ error: 'Failed to load assignments' });
    }
    console.log(`✅ Returning ${results.length} assignments`);
    res.json(results);
  });
});

// REGISTER ENDPOINT
app.post('/api/register', (req, res) => {
  const { name, email, password, role, faculty } = req.body;

  console.log('👤 Registration attempt:', { name, email, role, faculty });

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const sql = 'INSERT INTO users (name, email, password, role, faculty) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name, email, password, role, faculty], (err, result) => {
    if (err) {
      console.error('❌ Registration error:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: 'Registration failed due to server error' });
    }
    console.log('✅ New user registered:', email);
    res.status(201).json({ success: true, message: 'User registered successfully!' });
  });
});

// IMPROVED LOGIN ENDPOINT
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  console.log('🔑 Login attempt:', { email });

  if (!email || !password) {
    console.log('❌ Missing email or password');
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const sql = 'SELECT id, name, email, password, role, faculty FROM users WHERE email = ?';
  
  db.query(sql, [email], (err, results) => {
    if (err) {
      console.error('❌ Login query error:', err);
      return res.status(500).json({ error: 'Login failed due to server error' });
    }

    console.log(`📊 Found ${results.length} users with email: ${email}`);

    if (results.length === 0) {
      console.log('❌ No user found with email:', email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = results[0];
    
    // Simple password comparison
    if (user.password !== password) {
      console.log('❌ Password mismatch');
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    console.log('✅ Login successful for:', user.email);
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      faculty: user.faculty
    });
  });
});

// COURSES ENDPOINTS
app.get('/api/courses', (req, res) => {
  console.log('📦 Fetching courses...');
  const sql = 'SELECT * FROM courses ORDER BY course_code';
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Courses query error:', err);
      return res.status(500).json({ error: 'Failed to load courses' });
    }
    console.log(`✅ Returning ${results.length} courses`);
    res.json(results);
  });
});

app.post('/api/courses', (req, res) => {
  const { course_code, course_name, faculty } = req.body;
  
  console.log('➕ Adding course:', { course_code, course_name, faculty });

  if (!course_code || !course_name || !faculty) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const sql = 'INSERT INTO courses (course_code, course_name, faculty) VALUES (?, ?, ?)';
  db.query(sql, [course_code, course_name, faculty], (err, result) => {
    if (err) {
      console.error('❌ Course creation error:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Course code already exists' });
      }
      return res.status(500).json({ error: 'Failed to create course' });
    }
    console.log('✅ New course created:', course_code);
    res.status(201).json({ success: true, message: 'Course created successfully!' });
  });
});

app.delete('/api/courses/:id', (req, res) => {
  const courseId = req.params.id;
  console.log('🗑️ Deleting course:', courseId);
  
  const sql = 'DELETE FROM courses WHERE id = ?';
  db.query(sql, [courseId], (err, result) => {
    if (err) {
      console.error('❌ Course deletion error:', err);
      return res.status(500).json({ error: 'Failed to delete course' });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    console.log('✅ Course deleted:', courseId);
    res.json({ success: true, message: 'Course deleted successfully!' });
  });
});

// CLASSES ENDPOINTS
app.post('/api/classes', (req, res) => {
  const { class_name, course_name, lecturer_name, schedule, venue } = req.body;
  
  console.log('➕ Adding class:', { class_name, course_name, lecturer_name });

  if (!class_name || !course_name || !lecturer_name || !schedule || !venue) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const sql = 'INSERT INTO classes (class_name, course_name, lecturer_name, schedule, venue) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [class_name, course_name, lecturer_name, schedule, venue], (err, result) => {
    if (err) {
      console.error('❌ Class creation error:', err);
      return res.status(500).json({ error: 'Failed to create class' });
    }
    console.log('✅ New class created:', class_name);
    res.status(201).json({ success: true, message: 'Class created successfully!' });
  });
});

app.delete('/api/classes/:id', (req, res) => {
  const classId = req.params.id;
  console.log('🗑️ Deleting class:', classId);
  
  const sql = 'DELETE FROM classes WHERE id = ?';
  db.query(sql, [classId], (err, result) => {
    if (err) {
      console.error('❌ Class deletion error:', err);
      return res.status(500).json({ error: 'Failed to delete class' });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Class not found' });
    }
    
    console.log('✅ Class deleted:', classId);
    res.json({ success: true, message: 'Class deleted successfully!' });
  });
});

// RATINGS ENDPOINTS - FIXED
app.get('/api/ratings', (req, res) => {
  console.log('⭐ Fetching ratings...');
  const sql = 'SELECT * FROM ratings ORDER BY created_at DESC';
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Ratings query error:', err);
      return res.status(500).json({ error: 'Failed to load ratings' });
    }
    console.log(`✅ Returning ${results.length} ratings`);
    res.json(results);
  });
});

app.post('/api/ratings', (req, res) => {
  const { rater_id, rater_name, lecturer_name, course_name, rating, comment } = req.body;

  console.log('⭐ Rating submission received:', { 
    rater_id, 
    rater_name, 
    lecturer_name, 
    course_name, 
    rating 
  });

  // Validate required fields
  if (!rater_id || !lecturer_name || !course_name || !rating) {
    console.log('❌ Missing required fields for rating');
    return res.status(400).json({ 
      error: 'All required fields (lecturer_name, course_name, rating) must be provided' 
    });
  }

  const sql = 'INSERT INTO ratings (rater_id, rater_name, lecturer_name, course_name, rating, comment) VALUES (?, ?, ?, ?, ?, ?)';
  
  db.query(sql, [rater_id, rater_name, lecturer_name, course_name, rating, comment || ''], (err, result) => {
    if (err) {
      console.error('❌ Rating creation error:', err);
      return res.status(500).json({ error: 'Failed to submit rating: ' + err.message });
    }
    console.log('✅ New rating submitted for lecturer:', lecturer_name);
    res.status(201).json({ 
      success: true, 
      message: 'Rating submitted successfully!',
      ratingId: result.insertId
    });
  });
});

// REPORTS ENDPOINTS - FIXED
app.get('/api/reports', (req, res) => {
  console.log('📊 Fetching reports...');
  const sql = 'SELECT * FROM reports ORDER BY date_of_lecture DESC';
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Reports query error:', err);
      return res.status(500).json({ error: 'Failed to load reports' });
    }
    console.log(`✅ Returning ${results.length} reports`);
    res.json(results);
  });
});

app.post('/api/reports', (req, res) => {
  const {
    faculty_name, class_name, week_of_reporting, date_of_lecture,
    course_name, course_code, lecturer_name, actual_students_present,
    total_registered_students, venue, scheduled_time, topic_taught,
    learning_outcomes, lecturer_recommendations
  } = req.body;

  console.log('📝 Report submission received for course:', course_name);

  // Validate required fields
  if (!course_name || !lecturer_name || !date_of_lecture) {
    console.log('❌ Missing required fields for report');
    return res.status(400).json({ 
      error: 'Course name, lecturer name, and date are required' 
    });
  }

  const sql = `INSERT INTO reports (
    faculty_name, class_name, week_of_reporting, date_of_lecture,
    course_name, course_code, lecturer_name, actual_students_present,
    total_registered_students, venue, scheduled_time, topic_taught,
    learning_outcomes, lecturer_recommendations
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const values = [
    faculty_name || 'ICT',
    class_name || 'N/A',
    week_of_reporting || 'Current Week',
    date_of_lecture,
    course_name,
    course_code || 'N/A',
    lecturer_name,
    parseInt(actual_students_present) || 0,
    parseInt(total_registered_students) || 0,
    venue || 'N/A',
    scheduled_time || 'N/A',
    topic_taught || 'N/A',
    learning_outcomes || 'N/A',
    lecturer_recommendations || 'N/A'
  ];

  console.log('📝 Executing report insert with values:', values);

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('❌ Report creation error:', err);
      return res.status(500).json({ 
        error: 'Failed to submit report: ' + err.message 
      });
    }
    console.log('✅ New report submitted for:', course_name);
    res.status(201).json({ 
      success: true, 
      message: 'Report submitted successfully!',
      reportId: result.insertId
    });
  });
});

// MONITORING ENDPOINT - FIXED
app.get('/api/monitoring', (req, res) => {
  console.log('📈 Fetching monitoring data...');
  const sql = `
    SELECT 
      course_name,
      COUNT(*) as total_reports,
      AVG(actual_students_present) as avg_attendance,
      AVG(actual_students_present * 100.0 / total_registered_students) as attendance_percentage
    FROM reports 
    WHERE total_registered_students > 0
    GROUP BY course_name
    ORDER BY course_name
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Monitoring query error:', err);
      return res.status(500).json({ error: 'Failed to load monitoring data: ' + err.message });
    }
    console.log(`✅ Returning ${results.length} monitoring records`);
    res.json(results);
  });
});

// RESET DATABASE ENDPOINT (DANGEROUS - USE WITH CAUTION)
app.get('/api/reset-db', (req, res) => {
  console.log('🔄 RESETTING DATABASE...');
  
  const resetSQL = `
    DROP TABLE IF EXISTS ratings, reports, assignments, classes, courses, users;
    
    CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      faculty VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_code VARCHAR(50) UNIQUE,
      course_name VARCHAR(255),
      faculty VARCHAR(100)
    );
    
    CREATE TABLE classes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      class_name VARCHAR(100),
      course_name VARCHAR(255),
      lecturer_name VARCHAR(255),
      schedule VARCHAR(100),
      venue VARCHAR(100)
    );
    
    CREATE TABLE assignments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_name VARCHAR(255),
      assignment_title VARCHAR(255),
      description TEXT,
      due_date DATE,
      lecturer_name VARCHAR(255)
    );

    CREATE TABLE ratings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      rater_id INT NOT NULL,
      rater_name VARCHAR(255),
      lecturer_name VARCHAR(255) NOT NULL,
      course_name VARCHAR(255) NOT NULL,
      rating INT NOT NULL,
      comment TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      faculty_name VARCHAR(255),
      class_name VARCHAR(100),
      week_of_reporting VARCHAR(50),
      date_of_lecture DATE,
      course_name VARCHAR(255),
      course_code VARCHAR(50),
      lecturer_name VARCHAR(255),
      actual_students_present INT,
      total_registered_students INT,
      venue VARCHAR(100),
      scheduled_time VARCHAR(100),
      topic_taught TEXT,
      learning_outcomes TEXT,
      lecturer_recommendations TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Insert sample data
    INSERT INTO users (name, email, password, role, faculty) VALUES
    ('Test Student', 'student@luct.ac.ls', 'pass123', 'Student', 'ICT'),
    ('Dr. Neo', 'lecturer@luct.ac.ls', 'pass123', 'Lecturer', 'ICT'),
    ('PRL Officer', 'prl@luct.ac.ls', 'pass123', 'PRL', 'ICT'),
    ('Program Leader', 'pl@luct.ac.ls', 'pass123', 'PL', 'ICT');
    
    INSERT INTO courses (course_code, course_name, faculty) VALUES
    ('IT101', 'Introduction to IT', 'ICT'),
    ('DB101', 'Database Systems', 'ICT'),
    ('SE101', 'Software Engineering', 'ICT');
    
    INSERT INTO classes (class_name, course_name, lecturer_name, schedule, venue) VALUES
    ('IT101-L1', 'Introduction to IT', 'Dr. Neo', 'Monday 10:00-12:00', 'Room A'),
    ('DB101-L1', 'Database Systems', 'Dr. Anna', 'Wednesday 09:00-11:00', 'Lab 1'),
    ('SE101-L1', 'Software Engineering', 'Dr. Ntsoele', 'Thursday 13:00-15:00', 'Room C');
    
    INSERT INTO assignments (course_name, assignment_title, description, due_date, lecturer_name) VALUES
    ('Introduction to IT', 'Programming Basics', 'Create a simple calculator program', '2024-02-15', 'Dr. Neo'),
    ('Database Systems', 'SQL Queries', 'Design and implement a student database', '2024-02-20', 'Dr. Anna'),
    ('Software Engineering', 'Project Proposal', 'Submit your final project proposal', '2024-02-25', 'Dr. Ntsoele');

    INSERT INTO reports (faculty_name, class_name, week_of_reporting, date_of_lecture, course_name, course_code, lecturer_name, actual_students_present, total_registered_students, venue, scheduled_time, topic_taught, learning_outcomes, lecturer_recommendations) VALUES
    ('ICT', 'IT101-L1', 'Week 1', '2024-01-15', 'Introduction to IT', 'IT101', 'Dr. Neo', 45, 50, 'Room A', '10:00-12:00', 'Introduction to Programming', 'Students understood basic programming concepts', 'Continue with practical exercises'),
    ('ICT', 'DB101-L1', 'Week 1', '2024-01-16', 'Database Systems', 'DB101', 'Dr. Anna', 38, 45, 'Lab 1', '09:00-11:00', 'SQL Basics', 'Students learned basic SQL queries', 'More practice with complex queries needed'),
    ('ICT', 'SE101-L1', 'Week 1', '2024-01-18', 'Software Engineering', 'SE101', 'Dr. Ntsoele', 42, 48, 'Room C', '13:00-15:00', 'Software Development Lifecycle', 'Students understood SDLC phases', 'Assign group projects for next week');

    INSERT INTO ratings (rater_id, rater_name, lecturer_name, course_name, rating, comment) VALUES
    (1, 'Test Student', 'Dr. Neo', 'Introduction to IT', 5, 'Excellent teaching methods!'),
    (1, 'Test Student', 'Dr. Anna', 'Database Systems', 4, 'Very knowledgeable and helpful'),
    (1, 'Test Student', 'Dr. Ntsoele', 'Software Engineering', 5, 'Great real-world examples');
  `;

  db.query(resetSQL, (err, results) => {
    if (err) {
      console.error('❌ Database reset failed:', err);
      return res.status(500).json({ 
        error: 'Database reset failed', 
        details: err.message 
      });
    }
    
    console.log('✅ Database completely reset and sample data inserted!');
    res.json({ 
      success: true, 
      message: 'Database completely reset with fresh sample data!' 
    });
  });
});

// HEALTH CHECK ENDPOINT
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is running', 
    database: 'Connected',
    timestamp: new Date().toISOString()
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔍 Debug all: http://localhost:${PORT}/api/debug-all`);
  console.log(`🔄 Reset DB: http://localhost:${PORT}/api/reset-db`);
  console.log(`🔐 Register: POST http://localhost:${PORT}/api/register`);
  console.log(`🔑 Login: POST http://localhost:${PORT}/api/login`);
});