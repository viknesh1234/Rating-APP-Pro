const express = require('express');
const pool = require('../config/database-config');
const { validateRating, handleValidationErrors } = require('../middleware/validation');
const { authenticateToken, requireRole } = require('../middleware/auth-middleware');

const router = express.Router();

// Submit or update rating
router.post(
  '/',
  authenticateToken,
  requireRole(['user']), // ✅ match typedef: "user"
  validateRating,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { store_id, rating, comment = "" } = req.body;
      const user_id = req.user.id;

      // Check if store exists
      const storeResult = await pool.query(
        'SELECT id FROM stores WHERE id = $1',
        [store_id]
      );

      if (storeResult.rows.length === 0) {
        return res.status(404).json({ error: 'Store not found' });
      }

      // Check if user already rated this store
      const existingRating = await pool.query(
        'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
        [user_id, store_id]
      );

      let result;

      if (existingRating.rows.length > 0) {
        // Update existing rating
        result = await pool.query(
          `UPDATE ratings 
           SET rating = $1, comment = $2, updated_at = CURRENT_TIMESTAMP 
           WHERE user_id = $3 AND store_id = $4 
           RETURNING *`,
          [rating, comment, user_id, store_id]
        );
      } else {
        // Create new rating
        result = await pool.query(
          `INSERT INTO ratings (user_id, store_id, rating, comment, created_at, updated_at) 
           VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) 
           RETURNING *`,
          [user_id, store_id, rating, comment]
        );
      }

      // Enrich with user/store info
      const enriched = await pool.query(
        `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
                u.name AS user_name, u.email AS user_email,
                s.name AS store_name, s.email AS store_email
         FROM ratings r
         JOIN users u ON r.user_id = u.id
         JOIN stores s ON r.store_id = s.id
         WHERE r.id = $1`,
        [result.rows[0].id]
      );

      res.json({
        message: existingRating.rows.length > 0 ? 'Rating updated successfully' : 'Rating submitted successfully',
        rating: enriched.rows[0]
      });
    } catch (error) {
      console.error('Submit rating error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get user's rating for a specific store
router.get('/store/:store_id', authenticateToken, async (req, res) => {
  try {
    const { store_id } = req.params;
    const user_id = req.user.id;

    const result = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at
       FROM ratings r
       WHERE r.user_id = $1 AND r.store_id = $2`,
      [user_id, store_id]
    );

    res.json(result.rows[0] || null);
  } catch (error) {
    console.error('Get rating error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all ratings for admin
router.get('/admin', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
             u.name AS user_name, u.email AS user_email,
             s.name AS store_name, s.email AS store_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      ORDER BY r.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get admin ratings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
