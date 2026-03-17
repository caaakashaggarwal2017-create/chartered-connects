-- CA Articleship Connect Database Schema

-- Users table (base for both students and firms)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  user_type TEXT NOT NULL CHECK(user_type IN ('student', 'firm', 'admin')),
  is_verified INTEGER DEFAULT 0,
  is_approved INTEGER DEFAULT 0,
  otp_code TEXT,
  otp_expires_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Students profile
CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  icai_reg_no TEXT UNIQUE NOT NULL,
  ca_level TEXT NOT NULL CHECK(ca_level IN ('Foundation', 'Intermediate', 'Final')),
  articleship_status TEXT DEFAULT 'seeking' CHECK(articleship_status IN ('seeking', 'placed')),
  available_from TEXT,
  preferred_cities TEXT DEFAULT '[]', -- JSON array
  skills TEXT DEFAULT '[]',           -- JSON array
  languages TEXT DEFAULT '[]',        -- JSON array
  resume_url TEXT,
  resume_filename TEXT,
  about TEXT,
  profile_complete INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- CA Firms profile
CREATE TABLE IF NOT EXISTS firms (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  firm_name TEXT NOT NULL,
  icai_firm_reg_no TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone TEXT NOT NULL,
  website TEXT,
  firm_size TEXT DEFAULT 'Small' CHECK(firm_size IN ('Big4', 'Mid-size', 'Small')),
  work_areas TEXT DEFAULT '[]',  -- JSON array
  about TEXT,
  logo_url TEXT,
  established_year INTEGER,
  total_partners INTEGER DEFAULT 1,
  profile_complete INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Articleship Listings
CREATE TABLE IF NOT EXISTS listings (
  id TEXT PRIMARY KEY,
  firm_id TEXT NOT NULL REFERENCES firms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  vacancies INTEGER NOT NULL DEFAULT 1,
  work_areas TEXT DEFAULT '[]',      -- JSON array: Audit, Tax, Accounts, GST
  required_level TEXT NOT NULL,      -- Foundation, Intermediate, Final, Any
  stipend_min INTEGER DEFAULT 0,
  stipend_max INTEGER DEFAULT 0,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  description TEXT,
  requirements TEXT,
  start_date TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Applications
CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  firm_id TEXT NOT NULL REFERENCES firms(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'applied' CHECK(status IN ('applied', 'viewed', 'shortlisted', 'interview', 'selected', 'rejected')),
  cover_note TEXT,
  firm_notes TEXT,
  applied_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  UNIQUE(listing_id, student_id)
);

-- Shortlists (firms saving student profiles)
CREATE TABLE IF NOT EXISTS shortlists (
  id TEXT PRIMARY KEY,
  firm_id TEXT NOT NULL REFERENCES firms(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(firm_id, student_id)
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER DEFAULT 0,
  related_id TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Admin logs
CREATE TABLE IF NOT EXISTS admin_logs (
  id TEXT PRIMARY KEY,
  admin_id TEXT REFERENCES users(id),
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  details TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_city ON students(city);
CREATE INDEX IF NOT EXISTS idx_students_state ON students(state);
CREATE INDEX IF NOT EXISTS idx_students_ca_level ON students(ca_level);
CREATE INDEX IF NOT EXISTS idx_students_status ON students(articleship_status);
CREATE INDEX IF NOT EXISTS idx_firms_city ON firms(city);
CREATE INDEX IF NOT EXISTS idx_firms_state ON firms(state);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_state ON listings(state);
CREATE INDEX IF NOT EXISTS idx_listings_active ON listings(is_active);
CREATE INDEX IF NOT EXISTS idx_applications_student ON applications(student_id);
CREATE INDEX IF NOT EXISTS idx_applications_firm ON applications(firm_id);
CREATE INDEX IF NOT EXISTS idx_applications_listing ON applications(listing_id);
