const express = require('express');
const router = express.Router();
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

// Submit adoption request
router.post('/', authenticateToken, (req, res) => {
  const { pet_id, address, phone, experience, reason, has_yard, other_pets } = req.body;
  if (!pet_id || !address || !phone) {
    return res.status(400).json({ error: 'Pet ID, address and phone are required.' });
  }

  const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND available = 1').get(pet_id);
  if (!pet) return res.status(404).json({ error: 'Pet not found or not available.' });

  const existing = db.prepare('SELECT id FROM adoption_requests WHERE user_id = ? AND pet_id = ? AND status != ?').get(req.user.id, pet_id, 'rejected');
  if (existing) return res.status(400).json({ error: 'You have already submitted a request for this pet.' });

  const result = db.prepare(`
    INSERT INTO adoption_requests (user_id, pet_id, address, phone, experience, reason, has_yard, other_pets, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
  `).run(req.user.id, pet_id, address, phone, experience || '', reason || '', has_yard ? 1 : 0, other_pets || '');

  res.status(201).json({ message: 'Adoption request submitted successfully! We will contact you soon.', id: result.lastInsertRowid });
});

// Get user's adoption requests
router.get('/my', authenticateToken, (req, res) => {
  const requests = db.prepare(`
    SELECT ar.*, p.name as pet_name, p.breed, p.image_url, p.location
    FROM adoption_requests ar
    JOIN pets p ON ar.pet_id = p.id
    WHERE ar.user_id = ?
    ORDER BY ar.created_at DESC
  `).all(req.user.id);
  res.json(requests);
});

module.exports = router;
