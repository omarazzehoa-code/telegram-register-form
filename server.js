const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection pool
let pool;

async function initializeDatabase() {
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
}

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
    const connection = await pool.getConnection();
    try {
      const query = 'INSERT INTO leads (name, email, phone, createdAt) VALUES (?, ?, ?, NOW())';
      const [result] = await connection.execute(query, [name, email || null, fullPhone]);

      res.json({
        success: true,
        message: 'تم التسجيل بنجاح!',
        leadId: result.insertId,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register. Please try again.' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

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
