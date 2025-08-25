const express = require('express');
const cors = require('cors');
const { Pool } = require('pg'); // PostgreSQL client
require('dotenv').config();

// Routes import
const authRoutes = require('./routes/auth-routes');
const userRoutes = require('./routes/user-routes');
const storeRoutes = require('./routes/store-routes');
const ratingRoutes = require('./routes/rating-routes');
const dashRoutes = require('./routes/dashboard-routes');

const app = express();

// ✅ CORS setup (Frontend vite usually 5173 / 5174 port la run aagum)
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());

// ✅ PostgreSQL connection pool (env variables correct ah map pannirukken)
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "ratingdb",
  password: process.env.DB_PASSWORD || "yourpassword", // 🔥 FIXED
  port: process.env.DB_PORT || 5432,
});

// Test DB connection
pool.connect()
  .then(client => {
    console.log("✅ Connected to PostgreSQL");
    client.release();
  })
  .catch(err => console.error("❌ DB connection error:", err.stack));

// Make pool available in routes
app.set("db", pool);

// Test route
app.get('/', (req, res) => res.json({ status: 'Backend OK 😎' }));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/dashboard', dashRoutes);

// 404 handler
app.use((_, res) => res.status(404).json({ error: 'Not found' }));

// Error handler
app.use((err, _, res, __) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Backend running on http://localhost:${PORT}`)
);
