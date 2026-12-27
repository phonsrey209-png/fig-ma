const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { Pool } = require('pg');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname)));

const usePostgres = Boolean(process.env.DATABASE_URL);
let pool = null;
let db = null;

if (usePostgres) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  pool.query(`
    CREATE TABLE IF NOT EXISTS school_data (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `).then(() => console.log('Connected to Supabase PostgreSQL.'))
    .catch(err => console.error('Postgres init error:', err.message));
} else {
  db = new sqlite3.Database(path.join(__dirname, 'school.db'), (err) => {
    if (err) console.error('Database connection error:', err.message);
    else console.log('Connected to SQLite database (school.db).');
  });
  db.run(`
    CREATE TABLE IF NOT EXISTS school_data (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

const otpStore = new Map();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

app.post('/api/send-otp', async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ error: 'សូមបញ្ចូល Email!' });

  const code = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(email, { code, expiresAt: Date.now() + 5 * 60 * 1000 });

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[DEMO OTP] លេខកូដសម្រាប់ ${email} គឺ៖ ${code}`);
    return res.json({
      ok: true,
      demo: true,
      message: 'មិនទាន់បានកំណត់ EMAIL_USER / EMAIL_PASS លើ Render ទេ (មើលកូដក្នុង Logs)'
    });
  }

  try {
    await transporter.sendMail({
      from: `"3D Modern Blue School" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'លេខកូដផ្ទៀងផ្ទាត់ (OTP) - 3D Modern Blue School',
      html: `
        <div style="font-family: sans-serif; padding: 20px; background: #06141B; color: #ffffff; border-radius: 12px;">
          <h2 style="color: #38BDF8;">3D Modern Blue School</h2>
          <p>លេខកូដ OTP សម្រាប់ផ្ទៀងផ្ទាត់គណនីរបស់អ្នកគឺ៖</p>
          <h1 style="letter-spacing: 6px; color: #22C55E;">${code}</h1>
          <p style="font-size: 12px; color: #9BA8AB;">លេខកូដនេះមានសុពលភាព ៥ នាទី។</p>
        </div>
      `
    });
    res.json({ ok: true, message: 'បានផ្ញើលេខកូដ OTP ទៅកាន់ Email រួចរាល់!' });
  } catch (err) {
    console.error('Send email error:', err);
    res.status(500).json({ error: 'មិនអាចផ្ញើ Email បានទេ: ' + err.message });
  }
});

app.post('/api/verify-otp', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const code = (req.body.code || '').trim();
  const record = otpStore.get(email);

  if (!record) return res.status(400).json({ error: 'រកមិនឃើញលេខកូដ OTP សម្រាប់ Email នេះទេ!' });
  if (Date.now() > record.expiresAt) {
    otpStore.delete(email);
    return res.status(400).json({ error: 'លេខកូដ OTP បានផុតកំណត់ហើយ!' });
  }
  if (record.code !== code) return res.status(400).json({ error: 'លេខកូដ OTP មិនត្រឹមត្រូវទេ!' });

  otpStore.delete(email);
  res.json({ ok: true, message: 'ផ្ទៀងផ្ទាត់លេខកូដ OTP ជោគជ័យ!' });
});

app.get('/api/db', async (req, res) => {
  try {
    if (usePostgres) {
      const { rows } = await pool.query('SELECT payload, updated_at FROM school_data WHERE id = 1');
      if (!rows.length) return res.json({ payload: null, updatedAt: null });
      return res.json({ payload: rows[0].payload, updatedAt: rows[0].updated_at });
    }
    db.get('SELECT payload, updated_at FROM school_data WHERE id = 1', (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.json({ payload: null, updatedAt: null });
      res.json({ payload: row.payload, updatedAt: row.updated_at });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/db', async (req, res) => {
  const { payload } = req.body;
  if (!payload) return res.status(400).json({ error: 'Missing payload' });
  const updatedAt = new Date().toISOString();

  try {
    if (usePostgres) {
      await pool.query(
        `INSERT INTO school_data (id, payload, updated_at)
         VALUES (1, $1, $2)
         ON CONFLICT(id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
        [payload, updatedAt]
      );
      return res.json({ ok: true, updatedAt });
    }
    db.run(
      `INSERT INTO school_data (id, payload, updated_at)
       VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`,
      [payload, updatedAt],
      (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ ok: true, updatedAt });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
