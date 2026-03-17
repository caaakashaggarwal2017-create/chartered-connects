const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('./index');

async function seedDemoData() {
  const db = getDb();

  // Create demo firms
  const firms = [
    { name: 'Deloitte India LLP', reg: 'FRN117366W', city: 'Mumbai', state: 'Maharashtra', size: 'Big4', areas: ['Statutory Audit', 'Tax Advisory', 'Risk Advisory'] },
    { name: 'KPMG India', reg: 'FRN101248W', city: 'Bengaluru', state: 'Karnataka', size: 'Big4', areas: ['Audit', 'Tax', 'Advisory'] },
    { name: 'Grant Thornton India', reg: 'FRN128076W', city: 'Delhi', state: 'Delhi', size: 'Mid-size', areas: ['Audit', 'Tax', 'Business Advisory'] },
    { name: 'Mahajan & Aibara', reg: 'FRN011038W', city: 'Mumbai', state: 'Maharashtra', size: 'Mid-size', areas: ['Statutory Audit', 'Direct Tax'] },
    { name: 'Agarwal & Co.', reg: 'FRN002614C', city: 'Jaipur', state: 'Rajasthan', size: 'Small', areas: ['GST Compliance', 'ITR Filing', 'Accounts'] },
    { name: 'Suresh Surana & Associates', reg: 'FRN121750W', city: 'Mumbai', state: 'Maharashtra', size: 'Mid-size', areas: ['Tax', 'Regulatory'] },
    { name: 'P.C. Bindal & Co.', reg: 'FRN003630N', city: 'Delhi', state: 'Delhi', size: 'Small', areas: ['Audit', 'Tax', 'Company Law'] },
    { name: 'Lodha & Co.', reg: 'FRN301051E', city: 'Kolkata', state: 'West Bengal', size: 'Mid-size', areas: ['Statutory Audit', 'Tax'] },
    { name: 'MSKA & Associates', reg: 'FRN105047W', city: 'Pune', state: 'Maharashtra', size: 'Mid-size', areas: ['Audit', 'GST', 'Direct Tax'] },
    { name: 'Krishnamoorthy & Associates', reg: 'FRN001788S', city: 'Chennai', state: 'Tamil Nadu', size: 'Small', areas: ['ITR Filing', 'GST', 'Accounts'] },
  ];

  for (const firm of firms) {
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(`${firm.name.toLowerCase().replace(/\s+/g, '')}@demo.com`);
    if (existingUser) continue;

    const userId = uuidv4();
    const firmId = uuidv4();
    const hashedPwd = bcrypt.hashSync('demo@123', 10);

    db.prepare(`INSERT INTO users (id, email, password_hash, user_type, is_verified, is_approved) VALUES (?, ?, ?, 'firm', 1, 1)`)
      .run(userId, `${firm.name.toLowerCase().replace(/\s+/g, '')}@demo.com`, hashedPwd);

    db.prepare(`INSERT INTO firms (id, user_id, firm_name, icai_firm_reg_no, city, state, contact_person, phone, firm_size, work_areas, about, established_year, total_partners, profile_complete)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`)
      .run(firmId, userId, firm.name, firm.reg, firm.city, firm.state, 'HR Manager', '9800000001',
        firm.size, JSON.stringify(firm.areas),
        `${firm.name} is a leading CA firm providing comprehensive professional services.`,
        2000 + Math.floor(Math.random() * 20),
        Math.floor(Math.random() * 10) + 2);

    // Add listings for each firm
    for (let i = 0; i < 2; i++) {
      const listingId = uuidv4();
      const levels = ['Intermediate', 'Final', 'Any'];
      const level = levels[Math.floor(Math.random() * levels.length)];
      const stipend = firm.size === 'Big4' ? [2000, 3000] : firm.size === 'Mid-size' ? [1500, 2500] : [1000, 2000];

      db.prepare(`INSERT INTO listings (id, firm_id, title, vacancies, work_areas, required_level, stipend_min, stipend_max, city, state, description, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`)
        .run(listingId, firmId,
          `${firm.areas[0]} Article ${i + 1}`, 2,
          JSON.stringify(firm.areas.slice(0, 2)), level,
          stipend[0], stipend[1],
          firm.city, firm.state,
          `We are looking for dedicated CA ${level} students to join our ${firm.areas[0]} team. You will work on real client engagements and gain valuable practical experience.`
        );
    }
  }

  // Create demo students
  const studentData = [
    { name: 'Arjun Sharma', city: 'Mumbai', state: 'Maharashtra', level: 'Intermediate', skills: ['Tally', 'GST', 'ITR Filing'] },
    { name: 'Priya Patel', city: 'Ahmedabad', state: 'Gujarat', level: 'Final', skills: ['Audit', 'Tax', 'MIS'] },
    { name: 'Rohit Gupta', city: 'Delhi', state: 'Delhi', level: 'Intermediate', skills: ['GST', 'Accounts', 'Tally'] },
    { name: 'Sneha Iyer', city: 'Chennai', state: 'Tamil Nadu', level: 'Final', skills: ['Statutory Audit', 'Company Law'] },
    { name: 'Vikram Singh', city: 'Jaipur', state: 'Rajasthan', level: 'Intermediate', skills: ['ITR', 'GST', 'Direct Tax'] },
  ];

  let icaiCounter = 100001;
  for (const student of studentData) {
    const email = `${student.name.toLowerCase().replace(/\s+/g, '.')}@demo.com`;
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) continue;

    const userId = uuidv4();
    const studentId = uuidv4();
    const hashedPwd = bcrypt.hashSync('demo@123', 10);

    db.prepare(`INSERT INTO users (id, email, password_hash, user_type, is_verified, is_approved) VALUES (?, ?, ?, 'student', 1, 1)`)
      .run(userId, email, hashedPwd);

    db.prepare(`INSERT INTO students (id, user_id, full_name, phone, city, state, icai_reg_no, ca_level, articleship_status, skills, preferred_cities, languages, available_from, profile_complete)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'seeking', ?, ?, ?, ?, 1)`)
      .run(studentId, userId, student.name, '9' + icaiCounter, student.city, student.state,
        `IND${icaiCounter}`, student.level, JSON.stringify(student.skills),
        JSON.stringify([student.city, 'Mumbai']), JSON.stringify(['English', 'Hindi']),
        '2024-04-01');

    icaiCounter++;
  }

  console.log('Demo data seeded successfully!');
}

module.exports = { seedDemoData };
