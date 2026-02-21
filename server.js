const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads directory exists
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads', { recursive: true });
}

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:5500', 'http://localhost:5500', '*'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize Database
const db = require('./models/database');

// Routes
const authRoutes = require('./routes/auth');
const petRoutes = require('./routes/pets');
const adoptionRoutes = require('./routes/adoptions');
const adminRoutes = require('./routes/admin');

app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/adoptions', adoptionRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Adoptable Pals API is running!', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`\n🐾 Adoptable Pals Backend running on http://localhost:${PORT}`);
  console.log(`📋 API Endpoints:`);
  console.log(`   GET  /api/health`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/pets`);
  console.log(`   GET  /api/pets/:id`);
  console.log(`   POST /api/adoptions`);
  console.log(`   GET  /api/adoptions/my`);
  console.log(`   GET  /api/admin/pets`);
  console.log(`   POST /api/admin/pets`);
  console.log(`   PUT  /api/admin/pets/:id`);
  console.log(`   DELETE /api/admin/pets/:id`);
  console.log(`   GET  /api/admin/adoptions`);
  console.log(`   PUT  /api/admin/adoptions/:id/status\n`);
});

module.exports = app;
