const express = require('express');
const { getDb } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get dashboard stats
router.get('/stats', authenticateToken, requireRole('admin'), (req, res) => {
  const db = getDb();

  const stats = {
    total_students: db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'student'").get().c,
    pending_students: db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'student' AND is_approved = 0").get().c,
    total_firms: db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'firm'").get().c,
    pending_firms: db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'firm' AND is_approved = 0").get().c,
    total_listings: db.prepare("SELECT COUNT(*) as c FROM listings").get().c,
    active_listings: db.prepare("SELECT COUNT(*) as c FROM listings WHERE is_active = 1").get().c,
    total_applications: db.prepare("SELECT COUNT(*) as c FROM applications").get().c,
    selected_placements: db.prepare("SELECT COUNT(*) as c FROM applications WHERE status = 'selected'").get().c,
  };

  res.json(stats);
});

// Get all users
router.get('/users', authenticateToken, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { user_type, is_approved, page = 1, limit = 20 } = req.query;

  let query = 'SELECT id, email, user_type, is_verified, is_approved, created_at FROM users WHERE user_type != "admin"';
  const params = [];

  if (user_type) { query += ' AND user_type = ?'; params.push(user_type); }
  if (is_approved !== undefined) { query += ' AND is_approved = ?'; params.push(parseInt(is_approved)); }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);

  const users = db.prepare(query).all(...params);
  res.json({ users });
});

// Approve/reject user
router.put('/users/:id/approve', authenticateToken, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { is_approved } = req.body;

  db.prepare('UPDATE users SET is_approved = ?, updated_at = datetime("now") WHERE id = ?')
    .run(is_approved ? 1 : 0, req.params.id);

  res.json({ message: `User ${is_approved ? 'approved' : 'rejected'}` });
});

// Get all listings for admin
router.get('/listings', authenticateToken, requireRole('admin'), (req, res) => {
  const db = getDb();
  const listings = db.prepare(`
    SELECT l.*, f.firm_name, f.city as firm_city
    FROM listings l JOIN firms f ON l.firm_id = f.id
    ORDER BY l.created_at DESC LIMIT 100
  `).all().map(l => ({ ...l, work_areas: JSON.parse(l.work_areas || '[]') }));

  res.json({ listings });
});

// Toggle listing active status
router.put('/listings/:id/toggle', authenticateToken, requireRole('admin'), (req, res) => {
  const db = getDb();
  db.prepare('UPDATE listings SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?').run(req.params.id);
  res.json({ message: 'Listing status toggled' });
});

// Get all applications
router.get('/applications', authenticateToken, requireRole('admin'), (req, res) => {
  const db = getDb();
  const applications = db.prepare(`
    SELECT a.*, s.full_name as student_name, f.firm_name, l.title as listing_title
    FROM applications a
    JOIN students s ON a.student_id = s.id
    JOIN firms f ON a.firm_id = f.id
    JOIN listings l ON a.listing_id = l.id
    ORDER BY a.applied_at DESC LIMIT 200
  `).all();

  res.json({ applications });
});

module.exports = router;
