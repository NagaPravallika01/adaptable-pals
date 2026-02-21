const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../models/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Multer config
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, `pet_${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  }
});

// All admin routes require authentication and admin role
router.use(authenticateToken, requireAdmin);

// Get all pets (admin)
router.get('/pets', (req, res) => {
  const pets = db.prepare('SELECT * FROM pets ORDER BY created_at DESC').all();
  res.json(pets);
});

// Add new pet
router.post('/pets', upload.single('image'), (req, res) => {
  const { name, breed, species, age, gender, size, description, health, vaccinated, neutered, microchipped, location, adoption_fee, available } = req.body;
  if (!name || !breed || !species || !age || !gender || !location) {
    return res.status(400).json({ error: 'Name, breed, species, age, gender and location are required.' });
  }

  let image_url = req.body.image_url || '';
  if (req.file) {
    image_url = `/uploads/${req.file.filename}`;
  }

  const result = db.prepare(`
    INSERT INTO pets (name, breed, species, age, gender, size, description, health, vaccinated, neutered, microchipped, location, image_url, adoption_fee, available)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, breed, species, age, gender, size || 'medium', description || '', health || '', vaccinated ? 1 : 0, neutered ? 1 : 0, microchipped ? 1 : 0, location, image_url, adoption_fee || 0, available !== undefined ? (available ? 1 : 0) : 1);

  res.status(201).json({ message: 'Pet added successfully!', id: result.lastInsertRowid });
});

// Update pet
router.put('/pets/:id', upload.single('image'), (req, res) => {
  const pet = db.prepare('SELECT id FROM pets WHERE id = ?').get(req.params.id);
  if (!pet) return res.status(404).json({ error: 'Pet not found.' });

  const { name, breed, species, age, gender, size, description, health, vaccinated, neutered, microchipped, location, adoption_fee, available, image_url: bodyImageUrl } = req.body;

  let image_url = bodyImageUrl || '';
  if (req.file) image_url = `/uploads/${req.file.filename}`;

  // Get current if not updating image
  if (!image_url) {
    const current = db.prepare('SELECT image_url FROM pets WHERE id = ?').get(req.params.id);
    image_url = current.image_url;
  }

  db.prepare(`
    UPDATE pets SET name=?, breed=?, species=?, age=?, gender=?, size=?, description=?, health=?, vaccinated=?, neutered=?, microchipped=?, location=?, image_url=?, adoption_fee=?, available=?
    WHERE id=?
  `).run(name, breed, species, age, gender, size || 'medium', description || '', health || '', vaccinated ? 1 : 0, neutered ? 1 : 0, microchipped ? 1 : 0, location, image_url, adoption_fee || 0, available !== undefined ? (available ? 1 : 0) : 1, req.params.id);

  res.json({ message: 'Pet updated successfully!' });
});

// Delete pet
router.delete('/pets/:id', (req, res) => {
  const pet = db.prepare('SELECT id FROM pets WHERE id = ?').get(req.params.id);
  if (!pet) return res.status(404).json({ error: 'Pet not found.' });
  db.prepare('DELETE FROM adoption_requests WHERE pet_id = ?').run(req.params.id);
  db.prepare('DELETE FROM pets WHERE id = ?').run(req.params.id);
  res.json({ message: 'Pet deleted successfully.' });
});

// Get all adoption requests (admin)
router.get('/adoptions', (req, res) => {
  const requests = db.prepare(`
    SELECT ar.*, u.name as user_name, u.email as user_email, p.name as pet_name, p.breed, p.image_url
    FROM adoption_requests ar
    JOIN users u ON ar.user_id = u.id
    JOIN pets p ON ar.pet_id = p.id
    ORDER BY ar.created_at DESC
  `).all();
  res.json(requests);
});

// Update adoption request status
router.put('/adoptions/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const request = db.prepare('SELECT * FROM adoption_requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found.' });

  db.prepare('UPDATE adoption_requests SET status = ? WHERE id = ?').run(status, req.params.id);

  // If approved, mark pet as unavailable
  if (status === 'approved') {
    db.prepare('UPDATE pets SET available = 0 WHERE id = ?').run(request.pet_id);
  } else if (status === 'rejected') {
    db.prepare('UPDATE pets SET available = 1 WHERE id = ?').run(request.pet_id);
  }

  res.json({ message: `Request ${status} successfully.` });
});

// Get dashboard stats
router.get('/stats', (req, res) => {
  const totalPets = db.prepare('SELECT COUNT(*) as count FROM pets').get().count;
  const availablePets = db.prepare('SELECT COUNT(*) as count FROM pets WHERE available = 1').get().count;
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "user"').get().count;
  const totalRequests = db.prepare('SELECT COUNT(*) as count FROM adoption_requests').get().count;
  const pendingRequests = db.prepare('SELECT COUNT(*) as count FROM adoption_requests WHERE status = "pending"').get().count;
  const approvedRequests = db.prepare('SELECT COUNT(*) as count FROM adoption_requests WHERE status = "approved"').get().count;
  res.json({ totalPets, availablePets, totalUsers, totalRequests, pendingRequests, approvedRequests });
});

module.exports = router;
