const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database-config');
const { validateUser, handleValidationErrors } = require('../middleware/validation');
const { authenticateToken, requireRole } = require('../middleware/auth-middleware');

const router = express.Router();

/**
 * REGISTER a new user (public route)
 */
router.post('/register', validateUser, handleValidationErrors, async (req, res) => {
  const { name, email, password, address, role = 'normal_user' } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Check if email already exists
    const existingUser = await client.query('SELECT email FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userResult = await client.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at`,
      [name, email, hashedPassword, address, role]
    );

    const newUser = userResult.rows[0];

    // If role is store_owner → create default store
    if (role === 'store_owner') {
      const storeName = `${name}'s Store`;
      const storeEmail = `store.${email}`;

      const existingStore = await client.query('SELECT email FROM stores WHERE email = $1', [storeEmail]);
      if (existingStore.rows.length > 0) {
        throw new Error('Default store already exists for this user.');
      }

      await client.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4)`,
        [storeName, storeEmail, address, newUser.id]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'User registered successfully',
      user: newUser,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Registration error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

/**
 * GET all users (admin only)
 */
router.get('/', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  try {
    const { search, role, sortBy = 'name', order = 'ASC' } = req.query;

    let query = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
             CASE WHEN u.role = 'store_owner' THEN COALESCE(AVG(r.rating), 0) ELSE NULL END as rating
      FROM users u
      LEFT JOIN stores s ON u.id = s.owner_id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 0;

    if (search) {
      paramCount++;
      query += ` AND (u.name ILIKE $${paramCount} OR u.email ILIKE $${paramCount} OR u.address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    if (role) {
      paramCount++;
      query += ` AND u.role = $${paramCount}`;
      params.push(role);
    }

    query += ` GROUP BY u.id, u.name, u.email, u.address, u.role, u.created_at`;
    query += ` ORDER BY ${sortBy} ${order.toUpperCase()}`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get users error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * CREATE a new user (admin only)
 */
router.post('/', authenticateToken, requireRole(['system_admin']), validateUser, handleValidationErrors, async (req, res) => {
  try {
    const { name, email, password, address, role = 'normal_user' } = req.body;

    const existingUser = await pool.query('SELECT email FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at`,
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Create user error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET user by ID (admin only)
 */
router.get('/:id', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
              CASE WHEN u.role = 'store_owner' THEN COALESCE(AVG(r.rating), 0) ELSE NULL END as rating
       FROM users u
       LEFT JOIN stores s ON u.id = s.owner_id
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE u.id = $1
       GROUP BY u.id, u.name, u.email, u.address, u.role, u.created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get user error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * UPDATE user (admin only)
 */
router.put('/:id', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  const { id } = req.params;
  const { name, email, address, role } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users
       SET name = $1, email = $2, address = $3, role = $4
       WHERE id = $5
       RETURNING id, name, email, address, role`,
      [name, email, address, role, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update user error:', error.message);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

/**
 * DELETE user (admin only)
 */
router.delete('/:id', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  const { id } = req.params;

  // Prevent self-delete
  if (parseInt(id, 10) === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own account.' });
  }

  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Delete user error:', error.message);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;
