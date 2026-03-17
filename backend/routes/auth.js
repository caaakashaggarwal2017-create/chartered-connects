const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db');
const { generateToken, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Student Registration
router.post('/student/register', async (req, res) => {
  try {
    const db = getDb();
    const {
      email, password, full_name, phone, city, state,
      icai_reg_no, ca_level
    } = req.body;

    if (!email || !password || !full_name || !phone || !city || !state || !icai_reg_no || !ca_level) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) return res.status(409).json({ error: 'Email already registered' });

    const existingIcai = db.prepare('SELECT id FROM students WHERE icai_reg_no = ?').get(icai_reg_no);
    if (existingIcai) return res.status(409).json({ error: 'ICAI Registration number already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    const studentId = uuidv4();

    const createUser = db.transaction(() => {
      db.prepare(`
        INSERT INTO users (id, email, password_hash, user_type, is_verified, is_approved)
        VALUES (?, ?, ?, 'student', 1, 1)
      `).run(userId, email, hashedPassword);

      db.prepare(`
        INSERT INTO students (id, user_id, full_name, phone, city, state, icai_reg_no, ca_level)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(studentId, userId, full_name, phone, city, state, icai_reg_no, ca_level);
    });

    createUser();

    const token = generateToken({ id: userId, email, user_type: 'student', profile_id: studentId });
    res.status(201).json({
      message: 'Student registered successfully',
      token,
      user: { id: userId, email, user_type: 'student', profile_id: studentId, full_name }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Firm Registration
router.post('/firm/register', async (req, res) => {
  try {
    const db = getDb();
    const {
      email, password, firm_name, icai_firm_reg_no, city, state,
      contact_person, phone, firm_size
    } = req.body;

    if (!email || !password || !firm_name || !icai_firm_reg_no || !city || !state || !contact_person || !phone) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) return res.status(409).json({ error: 'Email already registered' });

    const existingFirm = db.prepare('SELECT id FROM firms WHERE icai_firm_reg_no = ?').get(icai_firm_reg_no);
    if (existingFirm) return res.status(409).json({ error: 'ICAI Firm Registration number already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    const firmId = uuidv4();

    const createFirm = db.transaction(() => {
      db.prepare(`
        INSERT INTO users (id, email, password_hash, user_type, is_verified, is_approved)
        VALUES (?, ?, ?, 'firm', 1, 1)
      `).run(userId, email, hashedPassword);

      db.prepare(`
        INSERT INTO firms (id, user_id, firm_name, icai_firm_reg_no, city, state, contact_person, phone, firm_size)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(firmId, userId, firm_name, icai_firm_reg_no, city, state, contact_person, phone, firm_size || 'Small');
    });

    createFirm();

    const token = generateToken({ id: userId, email, user_type: 'firm', profile_id: firmId });
    res.status(201).json({
      message: 'Firm registered successfully',
      token,
      user: { id: userId, email, user_type: 'firm', profile_id: firmId, firm_name }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login (unified)
router.post('/login', async (req, res) => {
  try {
    const db = getDb();
    const { email, password, user_type } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ? AND user_type = ?').get(email, user_type || 'student');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });

    if (!user.is_approved) {
      return res.status(403).json({ error: 'Account pending approval' });
    }

    let profileId = null;
    let displayName = null;

    if (user.user_type === 'student') {
      const student = db.prepare('SELECT id, full_name FROM students WHERE user_id = ?').get(user.id);
      profileId = student?.id;
      displayName = student?.full_name;
    } else if (user.user_type === 'firm') {
      const firm = db.prepare('SELECT id, firm_name FROM firms WHERE user_id = ?').get(user.id);
      profileId = firm?.id;
      displayName = firm?.firm_name;
    }

    const token = generateToken({ id: user.id, email, user_type: user.user_type, profile_id: profileId });
    res.json({
      token,
      user: {
        id: user.id,
        email,
        user_type: user.user_type,
        profile_id: profileId,
        display_name: displayName
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get current user
router.get('/me', authenticateToken, (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT id, email, user_type, is_verified, is_approved, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let profile = null;
  if (user.user_type === 'student') {
    profile = db.prepare('SELECT * FROM students WHERE user_id = ?').get(user.id);
  } else if (user.user_type === 'firm') {
    profile = db.prepare('SELECT * FROM firms WHERE user_id = ?').get(user.id);
  }

  res.json({ user, profile });
});

module.exports = router;
