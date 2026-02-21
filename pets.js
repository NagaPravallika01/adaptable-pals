const express = require('express');
const router = express.Router();
const db = require('../models/database');

// Get all pets with filters
router.get('/', (req, res) => {
  const { species, gender, size, search, available } = req.query;
  let query = 'SELECT * FROM pets WHERE 1=1';
  const params = [];

  if (available !== 'all') { query += ' AND available = 1'; }
  if (species) { query += ' AND species = ?'; params.push(species); }
  if (gender) { query += ' AND gender = ?'; params.push(gender); }
  if (size) { query += ' AND size = ?'; params.push(size); }
  if (search) { query += ' AND (name LIKE ? OR breed LIKE ? OR location LIKE ?)'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }

  query += ' ORDER BY created_at DESC';
  const pets = db.prepare(query).all(...params);
  res.json(pets);
});

// Get featured pets
router.get('/featured', (req, res) => {
  const pets = db.prepare('SELECT * FROM pets WHERE available = 1 ORDER BY RANDOM() LIMIT 6').all();
  res.json(pets);
});

// Get single pet
router.get('/:id', (req, res) => {
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(req.params.id);
  if (!pet) return res.status(404).json({ error: 'Pet not found.' });
  res.json(pet);
});

module.exports = router;
