const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database-config');
const { validateStore, handleValidationErrors } = require('../middleware/validation');
const { authenticateToken, requireRole } = require('../middleware/auth-middleware');

const router = express.Router();

// Get all stores (for normal users)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, sortBy = 'name', order = 'ASC' } = req.query;
    const userId = req.user.id;

    let query = `
      SELECT s.id, s.name, s.email, s.address,
             COALESCE(AVG(r.rating), 0) as overall_rating,
             COUNT(r.rating) as total_ratings,
             ur.rating as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = $1
      WHERE 1=1
    `;
    const params = [userId];
    let paramCount = 1;

    if (search) {
      paramCount++;
      query += ` AND (s.name ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ` GROUP BY s.id, s.name, s.email, s.address, ur.rating`;
    query += ` ORDER BY ${sortBy} ${order.toUpperCase()}`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new store (admin only) and automatically create owner
router.post('/', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { name, email, address, owner_password } = req.body;

    // Check duplicate store email
    const dup = await client.query('SELECT email FROM stores WHERE email = $1', [email]);
    if (dup.rows.length) {
      return res.status(400).json({ error: 'Store with this email already exists' });
    }

    // Create store owner user
    const ownerName = `${name} Owner`;
    const ownerEmail = `owner.${email}`;
    const existOwner = await client.query('SELECT email FROM users WHERE email = $1', [ownerEmail]);
    if (existOwner.rows.length) {
      return res.status(400).json({ error: 'Owner email already exists' });
    }

    const hashed = await bcrypt.hash(owner_password, 10);
    const ownerRes = await client.query(
      'INSERT INTO users (name, email, password, address, role) VALUES ($1,$2,$3,$4,$5) RETURNING id',
      [ownerName, ownerEmail, hashed, address, 'store_owner']
    );
    const ownerId = ownerRes.rows[0].id;

    // Create the store
    const storeRes = await client.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING *',
      [name, email, address, ownerId]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Store and owner created successfully', store: storeRes.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create store error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// Get all stores for admin (with ratings)
router.get('/admin', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  try {
    const { search, sortBy = 'name', order = 'ASC' } = req.query;

    let query = `
      SELECT s.id, s.name, s.email, s.address,
             COALESCE(AVG(r.rating), 0) as rating,
             COUNT(r.rating) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    if (search) {
      paramCount++;
      query += ` AND (s.name ILIKE $${paramCount} OR s.email ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ` GROUP BY s.id, s.name, s.email, s.address`;
    query += ` ORDER BY ${sortBy} ${order.toUpperCase()}`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get admin stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get owner dashboard data (store owner only)
router.get('/owner/dashboard', authenticateToken, requireRole(['store_owner']), async (req, res) => {
  try {
    const ownerId = req.user.id;
    const storeRes = await pool.query('SELECT id FROM stores WHERE owner_id = $1', [ownerId]);
    if (!storeRes.rows.length) {
      return res.status(404).json({ error: 'No store found for this owner' });
    }
    const storeId = storeRes.rows[0].id;

    const avgRes = await pool.query(
      'SELECT COALESCE(AVG(rating),0) AS average_rating, COUNT(*) AS total_ratings FROM ratings WHERE store_id=$1',
      [storeId]
    );
    const ratingsRes = await pool.query(
      `SELECT u.name, u.email, r.rating, r.created_at
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [storeId]
    );

    res.json({
      average_rating: parseFloat(avgRes.rows[0].average_rating),
      total_ratings: parseInt(avgRes.rows.total_ratings),
      user_ratings: ratingsRes.rows,
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update store (admin only)
router.put('/:id', authenticateToken, requireRole(['system_admin']), validateStore, handleValidationErrors, async (req, res) => {
  const { id } = req.params;
  const { name, email, address } = req.body;
  try {
    const result = await pool.query(
      'UPDATE stores SET name=$1, email=$2, address=$3 WHERE id=$4 RETURNING *',
      [name, email, address, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update store error:', error);
    res.status(500).json({ error: 'Failed to update store' });
  }
});

// Delete store (admin only)
router.delete('/:id', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM stores WHERE id=$1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({ error: 'Failed to delete store' });
  }
});

module.exports = router;
