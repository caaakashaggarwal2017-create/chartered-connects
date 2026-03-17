const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads/resumes');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
const allowedOrigins = isProduction
  ? [process.env.FRONTEND_URL].filter(Boolean)
  : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174'];

app.use(cors({
  origin: isProduction ? allowedOrigins : true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize DB
const { getDb } = require('./db');
getDb(); // Initialize and seed

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/firms', require('./routes/firms'));
app.use('/api/listings', require('./routes/listings'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), service: 'CA Articleship Connect API' });
});

// Seed demo data
app.post('/api/seed', async (req, res) => {
  try {
    const { seedDemoData } = require('./db/seed');
    await seedDemoData();
    res.json({ message: 'Demo data seeded successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve React frontend in production
if (isProduction) {
  const frontendDist = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 CA Articleship Connect API running on port ${PORT}`);
  console.log(`📊 Admin: admin@caconnect.in / admin@123`);
  if (isProduction) console.log(`🌐 Serving frontend from ../frontend/dist`);
});

module.exports = app;
