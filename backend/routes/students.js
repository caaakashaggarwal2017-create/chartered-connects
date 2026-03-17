const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads/resumes')),
  filename: (req, file, cb) => cb(null, `${uuidv4()}-${file.originalname}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'));
  }
});

// Get all students (for firms to browse)
router.get('/', authenticateToken, requireRole('firm', 'admin'), (req, res) => {
  const db = getDb();
  const { city, state, ca_level, skills, status, page = 1, limit = 12 } = req.query;

  let query = `
    SELECT s.*, u.email, u.created_at as registered_at
    FROM students s
    JOIN users u ON s.user_id = u.id
    WHERE u.is_approved = 1 AND s.articleship_status = 'seeking'
  `;
  const params = [];

  if (city) { query += ' AND s.city = ?'; params.push(city); }
  if (state) { query += ' AND s.state = ?'; params.push(state); }
  if (ca_level) { query += ' AND s.ca_level = ?'; params.push(ca_level); }
  if (status) { query += ' AND s.articleship_status = ?'; params.push(status); }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const total = db.prepare(query.replace('s.*, u.email, u.created_at as registered_at', 'COUNT(*)')).get(...params);

  query += ` ORDER BY s.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);

  const students = db.prepare(query).all(...params).map(s => ({
    ...s,
    skills: JSON.parse(s.skills || '[]'),
    preferred_cities: JSON.parse(s.preferred_cities || '[]'),
    languages: JSON.parse(s.languages || '[]')
  }));

  res.json({ students, total: total['COUNT(*)'], page: parseInt(page), limit: parseInt(limit) });
});

// Get student profile by ID
router.get('/:id', authenticateToken, (req, res) => {
  const db = getDb();
  const student = db.prepare(`
    SELECT s.*, u.email
    FROM students s JOIN users u ON s.user_id = u.id
    WHERE s.id = ?
  `).get(req.params.id);

  if (!student) return res.status(404).json({ error: 'Student not found' });

  res.json({
    ...student,
    skills: JSON.parse(student.skills || '[]'),
    preferred_cities: JSON.parse(student.preferred_cities || '[]'),
    languages: JSON.parse(student.languages || '[]')
  });
});

// Update own profile
router.put('/profile', authenticateToken, requireRole('student'), (req, res) => {
  const db = getDb();
  const {
    full_name, phone, city, state, ca_level, articleship_status,
    available_from, preferred_cities, skills, languages, about
  } = req.body;

  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  if (!student) return res.status(404).json({ error: 'Profile not found' });

  db.prepare(`
    UPDATE students SET
      full_name = COALESCE(?, full_name),
      phone = COALESCE(?, phone),
      city = COALESCE(?, city),
      state = COALESCE(?, state),
      ca_level = COALESCE(?, ca_level),
      articleship_status = COALESCE(?, articleship_status),
      available_from = COALESCE(?, available_from),
      preferred_cities = COALESCE(?, preferred_cities),
      skills = COALESCE(?, skills),
      languages = COALESCE(?, languages),
      about = COALESCE(?, about),
      profile_complete = 1,
      updated_at = datetime('now')
    WHERE user_id = ?
  `).run(
    full_name, phone, city, state, ca_level, articleship_status,
    available_from,
    preferred_cities ? JSON.stringify(preferred_cities) : null,
    skills ? JSON.stringify(skills) : null,
    languages ? JSON.stringify(languages) : null,
    about,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM students WHERE user_id = ?').get(req.user.id);
  res.json({ ...updated, skills: JSON.parse(updated.skills || '[]'), preferred_cities: JSON.parse(updated.preferred_cities || '[]'), languages: JSON.parse(updated.languages || '[]') });
});

// Upload resume
router.post('/resume', authenticateToken, requireRole('student'), upload.single('resume'), (req, res) => {
  const db = getDb();
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const resumeUrl = `/uploads/resumes/${req.file.filename}`;
  db.prepare('UPDATE students SET resume_url = ?, resume_filename = ?, updated_at = datetime("now") WHERE user_id = ?')
    .run(resumeUrl, req.file.originalname, req.user.id);

  res.json({ resume_url: resumeUrl, filename: req.file.originalname });
});

// Get my applications
router.get('/me/applications', authenticateToken, requireRole('student'), (req, res) => {
  const db = getDb();
  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  if (!student) return res.status(404).json({ error: 'Profile not found' });

  const applications = db.prepare(`
    SELECT a.*, l.title as listing_title, l.city as listing_city, l.stipend_min, l.stipend_max,
           l.work_areas, l.required_level, f.firm_name, f.firm_size, f.city as firm_city
    FROM applications a
    JOIN listings l ON a.listing_id = l.id
    JOIN firms f ON a.firm_id = f.id
    WHERE a.student_id = ?
    ORDER BY a.applied_at DESC
  `).all(student.id).map(a => ({
    ...a,
    work_areas: JSON.parse(a.work_areas || '[]')
  }));

  res.json({ applications });
});

module.exports = router;
