const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all active listings (public)
router.get('/', (req, res) => {
  const db = getDb();
  const { city, state, required_level, work_area, stipend_min, page = 1, limit = 12 } = req.query;

  let query = `
    SELECT l.*, f.firm_name, f.city as firm_city, f.state as firm_state, f.firm_size, f.logo_url
    FROM listings l
    JOIN firms f ON l.firm_id = f.id
    JOIN users u ON f.user_id = u.id
    WHERE l.is_active = 1 AND u.is_approved = 1
  `;
  const params = [];

  if (city) { query += ' AND l.city = ?'; params.push(city); }
  if (state) { query += ' AND l.state = ?'; params.push(state); }
  if (required_level) { query += ' AND (l.required_level = ? OR l.required_level = "Any")'; params.push(required_level); }
  if (work_area) { query += ` AND l.work_areas LIKE ?`; params.push(`%${work_area}%`); }
  if (stipend_min) { query += ' AND l.stipend_max >= ?'; params.push(parseInt(stipend_min)); }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const countQuery = query.replace('l.*, f.firm_name, f.city as firm_city, f.state as firm_state, f.firm_size, f.logo_url', 'COUNT(*)');
  const total = db.prepare(countQuery).get(...params);

  query += ` ORDER BY l.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);

  const listings = db.prepare(query).all(...params).map(l => ({
    ...l,
    work_areas: JSON.parse(l.work_areas || '[]')
  }));

  res.json({ listings, total: total['COUNT(*)'], page: parseInt(page), limit: parseInt(limit) });
});

// Get listing by ID
router.get('/:id', (req, res) => {
  const db = getDb();
  const listing = db.prepare(`
    SELECT l.*, f.firm_name, f.city as firm_city, f.state as firm_state, f.firm_size,
           f.about as firm_about, f.logo_url, f.website, f.established_year, f.total_partners, f.id as firm_profile_id
    FROM listings l
    JOIN firms f ON l.firm_id = f.id
    WHERE l.id = ?
  `).get(req.params.id);

  if (!listing) return res.status(404).json({ error: 'Listing not found' });

  res.json({ ...listing, work_areas: JSON.parse(listing.work_areas || '[]') });
});

// Create listing (firm only)
router.post('/', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const { title, vacancies, work_areas, required_level, stipend_min, stipend_max, city, state, description, requirements, start_date } = req.body;

  if (!title || !required_level || !city || !state) {
    return res.status(400).json({ error: 'Title, level, city and state are required' });
  }

  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  if (!firm) return res.status(404).json({ error: 'Firm profile not found' });

  const listingId = uuidv4();
  db.prepare(`
    INSERT INTO listings (id, firm_id, title, vacancies, work_areas, required_level, stipend_min, stipend_max, city, state, description, requirements, start_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    listingId, firm.id, title, vacancies || 1,
    JSON.stringify(work_areas || []),
    required_level, stipend_min || 0, stipend_max || 0,
    city, state, description || '', requirements || '', start_date || null
  );

  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
  res.status(201).json({ ...listing, work_areas: JSON.parse(listing.work_areas || '[]') });
});

// Update listing
router.put('/:id', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  const { title, vacancies, work_areas, required_level, stipend_min, stipend_max, city, state, description, requirements, start_date, is_active } = req.body;

  const listing = db.prepare('SELECT id FROM listings WHERE id = ? AND firm_id = ?').get(req.params.id, firm.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });

  db.prepare(`
    UPDATE listings SET
      title = COALESCE(?, title), vacancies = COALESCE(?, vacancies),
      work_areas = COALESCE(?, work_areas), required_level = COALESCE(?, required_level),
      stipend_min = COALESCE(?, stipend_min), stipend_max = COALESCE(?, stipend_max),
      city = COALESCE(?, city), state = COALESCE(?, state),
      description = COALESCE(?, description), requirements = COALESCE(?, requirements),
      start_date = COALESCE(?, start_date), is_active = COALESCE(?, is_active),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    title, vacancies, work_areas ? JSON.stringify(work_areas) : null,
    required_level, stipend_min, stipend_max, city, state,
    description, requirements, start_date,
    is_active !== undefined ? (is_active ? 1 : 0) : null,
    req.params.id
  );

  res.json({ message: 'Listing updated' });
});

// Delete listing
router.delete('/:id', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  db.prepare('UPDATE listings SET is_active = 0 WHERE id = ? AND firm_id = ?').run(req.params.id, firm.id);
  res.json({ message: 'Listing deactivated' });
});

// Apply to listing
router.post('/:id/apply', authenticateToken, requireRole('student'), (req, res) => {
  const db = getDb();
  const { cover_note } = req.body;

  const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND is_active = 1').get(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found or inactive' });

  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  if (!student) return res.status(404).json({ error: 'Student profile not found' });

  const existing = db.prepare('SELECT id FROM applications WHERE listing_id = ? AND student_id = ?').get(req.params.id, student.id);
  if (existing) return res.status(409).json({ error: 'Already applied to this listing' });

  const appId = uuidv4();
  db.prepare(`
    INSERT INTO applications (id, listing_id, student_id, firm_id, cover_note)
    VALUES (?, ?, ?, ?, ?)
  `).run(appId, req.params.id, student.id, listing.firm_id, cover_note || '');

  res.status(201).json({ message: 'Application submitted successfully', application_id: appId });
});

// Get firm's listings
router.get('/firm/mine', authenticateToken, requireRole('firm'), (req, res) => {
  const db = getDb();
  const firm = db.prepare('SELECT id FROM firms WHERE user_id = ?').get(req.user.id);
  if (!firm) return res.status(404).json({ error: 'Firm not found' });

  const listings = db.prepare(`
    SELECT l.*,
      (SELECT COUNT(*) FROM applications a WHERE a.listing_id = l.id) as total_applications,
      (SELECT COUNT(*) FROM applications a WHERE a.listing_id = l.id AND a.status = 'shortlisted') as shortlisted_count
    FROM listings l
    WHERE l.firm_id = ?
    ORDER BY l.created_at DESC
  `).all(firm.id).map(l => ({ ...l, work_areas: JSON.parse(l.work_areas || '[]') }));

  res.json({ listings });
});

module.exports = router;
