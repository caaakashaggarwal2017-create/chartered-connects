const express = require('express');
const { getDb } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all firms (public)
router.get('/', (req, res) => {
  const db = getDb();
  const { city, state, firm_size, work_area, page = 1, limit = 12 } = req.query;

  let query = `
    SELECT f.*, u.email,
           (SELECT COUNT(*) FROM listings l WHERE l.firm_id = f.id AND l.is_active = 1) as active_listings
    FROM firms f
    JOIN users u ON f.user_id = u.id
    WHERE u.is_approved = 1
  `;
  const params = [];

  if (city) { query += ' AND f.city = ?'; params.push(city); }
  if (state) { query += ' AND f.state = ?'; params.push(state); }
  if (firm_size) { query += ' AND f.firm_size = ?'; params.push(firm_size); }
  if (work_area) { query += ` AND f.work_areas LIKE ?`; params.push(`%${work_area}%`); }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const countQuery = query.replace(`f.*, u.email,\n           (SELECT COUNT(*) FROM listings l WHERE l.firm_id = f.id AND l.is_active = 1) as active_listings`, 'COUNT(*)');
  const total = db.prepare(countQuery).get(...params);

  query += ` ORDER BY f.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);

  const firms = db.prepare(query).all(...params).map(f => ({
    ...f,
    work_areas: JSON.parse(f.work_areas || '[]')
  }));

  res.json({ firms, total: total['COUNT(*)'], page: parseInt(page), limit: parseInt(limit) });
});

// Get firm by ID
router.get('/:id', (req, res) => {
  const db = getDb();
  const firm = db.prepare(`
    SELECT f.*, u.email
    FROM firms f JOIN users u ON f.user_id = u.id
    WHERE f.id = ?
  `).get(req.params.id);

  if (!firm) return res.status(404).json({ error: 'Firm not found' });

  const listings = db.prepare(`
    SELECT * FROM listings WHERE firm_id = ? AND is_active = 1 ORDER BY created_at DESC
  `).all(req.params.id).map(l => ({ ...l, work_areas: JSON.parse(l.work_areas || '[]') }));

  res.json({
    ...firm,
    work_areas: JSON.parse(firm.work_areas || '[]'),
    listings
  });
});

// Update firm profile
router.put('/profile', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const { firm_name, city, state, contact_person, phone, website, firm_size, work_areas, about, established_year, total_partners } = req.body;

  db.prepare(`
    UPDATE firms SET
      firm_name = COALESCE(?, firm_name),
      city = COALESCE(?, city),
      state = COALESCE(?, state),
      contact_person = COALESCE(?, contact_person),
      phone = COALESCE(?, phone),
      website = COALESCE(?, website),
      firm_size = COALESCE(?, firm_size),
      work_areas = COALESCE(?, work_areas),
      about = COALESCE(?, about),
      established_year = COALESCE(?, established_year),
      total_partners = COALESCE(?, total_partners),
      profile_complete = 1,
      updated_at = datetime('now')
    WHERE user_id = ?
  `).run(
    firm_name, city, state, contact_person, phone, website, firm_size,
    work_areas ? JSON.stringify(work_areas) : null,
    about, established_year, total_partners,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM firms WHERE user_id = ?').get(req.user.id);
  res.json({ ...updated, work_areas: JSON.parse(updated.work_areas || '[]') });
});

// Get my firm's applications received
router.get('/me/applications', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  if (!firm) return res.status(404).json({ error: 'Firm profile not found' });

  const applications = db.prepare(`
    SELECT a.*, s.full_name, s.city as student_city, s.ca_level, s.skills, s.resume_url,
           l.title as listing_title, u.email as student_email
    FROM applications a
    JOIN students s ON a.student_id = s.id
    JOIN listings l ON a.listing_id = l.id
    JOIN users u ON s.user_id = u.id
    WHERE a.firm_id = ?
    ORDER BY a.applied_at DESC
  `).all(firm.id).map(a => ({ ...a, skills: JSON.parse(a.skills || '[]') }));

  res.json({ applications });
});

// Update application status
router.put('/applications/:appId/status', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const { status, firm_notes } = req.body;
  const validStatuses = ['viewed', 'shortlisted', 'interview', 'selected', 'rejected'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  db.prepare(`
    UPDATE applications SET status = ?, firm_notes = COALESCE(?, firm_notes), updated_at = datetime('now')
    WHERE id = ? AND firm_id = ?
  `).run(status, firm_notes, req.params.appId, firm.id);

  res.json({ message: 'Application status updated' });
});

// Get shortlisted students
router.get('/me/shortlists', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);

  const shortlists = db.prepare(`
    SELECT sl.*, s.full_name, s.city, s.state, s.ca_level, s.skills, s.available_from,
           u.email as student_email, s.phone
    FROM shortlists sl
    JOIN students s ON sl.student_id = s.id
    JOIN users u ON s.user_id = u.id
    WHERE sl.firm_id = ?
    ORDER BY sl.created_at DESC
  `).all(firm.id).map(s => ({ ...s, skills: JSON.parse(s.skills || '[]') }));

  res.json({ shortlists });
});

// Add to shortlist
router.post('/shortlist/:studentId', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  const { notes } = req.body;

  try {
    db.prepare('INSERT OR REPLACE INTO shortlists (id, firm_id, student_id, notes) VALUES (?, ?, ?, ?)')
      .run(require('uuid').v4(), firm.id, req.params.studentId, notes || null);
    res.json({ message: 'Student shortlisted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to shortlist' });
  }
});

// Remove from shortlist
router.delete('/shortlist/:studentId', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  db.prepare('DELETE FROM shortlists WHERE firm_id = ? AND student_id = ?').run(firm.id, req.params.studentId);
  res.json({ message: 'Removed from shortlist' });
});

module.exports = router;
