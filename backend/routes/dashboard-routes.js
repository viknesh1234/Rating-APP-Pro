const express = require('express');
const pool = require('../config/database-config');
const { authenticateToken, requireRole } = require('../middleware/auth-middleware');

const router = express.Router();

// Admin dashboard stats
router.get('/admin', authenticateToken, requireRole(['system_admin']), async (req, res) => {
  try {
    // Get total users
    const usersResult = await pool.query('SELECT COUNT(*) as total FROM users');
    
    // Get total stores
    const storesResult = await pool.query('SELECT COUNT(*) as total FROM stores');
    
    // Get total ratings
    const ratingsResult = await pool.query('SELECT COUNT(*) as total FROM ratings');
    
    res.json({
      total_users: parseInt(usersResult.rows[0].total),
      total_stores: parseInt(storesResult.rows[0].total),
      total_ratings: parseInt(ratingsResult.rows[0].total)
    });
  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;