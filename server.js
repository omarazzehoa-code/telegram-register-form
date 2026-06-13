const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Countries list
const COUNTRIES = [
  { name: 'الأردن', code: '+962' },
  { name: 'فلسطين', code: '+970' },
  { name: 'السعودية', code: '+966' },
  { name: 'الإمارات', code: '+971' },
  { name: 'مصر', code: '+20' },
  { name: 'لبنان', code: '+961' },
  { name: 'سوريا', code: '+963' },
  { name: 'العراق', code: '+964' },
  { name: 'الكويت', code: '+965' },
  { name: 'قطر', code: '+974' },
  { name: 'البحرين', code: '+973' },
  { name: 'عمان', code: '+968' },
  { name: 'اليمن', code: '+967' },
  { name: 'تونس', code: '+216' },
  { name: 'الجزائر', code: '+213' },
  { name: 'المغرب', code: '+212' },
];

// API Routes

// Get countries list
app.get('/api/countries', (req, res) => {
  res.json(COUNTRIES);
});

// Submit registration form
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, countryCode, chatId } = req.body;

    // Validation
    if (!name || !phone || !countryCode) {
      return res.status(400).json({ error: 'Name, phone, and country code are required' });
    }

    // Validate email if provided
    if (email && !email.includes('@')) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Format phone number
    const fullPhone = `${countryCode}${phone}`;

    // Insert into database
    const query = 'INSERT INTO leads (name, email, phone, "createdAt") VALUES ($1, $2, $3, NOW()) RETURNING id';
    const result = await pool.query(query, [name, email || null, fullPhone]);

    res.json({
      success: true,
      message: 'تم التسجيل بنجاح!',
      leadId: result.rows[0].id,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register. Please try again.' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Initialize database
async function initializeDatabase() {
  try {
    // Create leads table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(20) NOT NULL,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create telegramSessions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "telegramSessions" (
        id SERIAL PRIMARY KEY,
        "chatId" VARCHAR(50) UNIQUE NOT NULL,
        step VARCHAR(50) NOT NULL,
        name VARCHAR(255),
        email VARCHAR(255),
        country VARCHAR(255),
        "countryCode" VARCHAR(10),
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Database tables initialized');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

// Start server
async function start() {
  try {
    await initializeDatabase();
    console.log('Database connected');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
