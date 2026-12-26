const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// អនុញ្ញាត JSON ទំហំធំ (សម្រាប់រូបភាព Poster, រូបថតសិស្ស, និង PDF)
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname)));

// ភ្ជាប់ SQLite Database (បង្កើតឯកសារ school.db ស្វ័យប្រវត្តិ)
const db = new sqlite3.Database(path.join(__dirname, 'school.db'), (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database (school.db).');
  }
});

// បង្កើតតារាង school_data ប្រសិនបើមិនទាន់មាន
db.run(`
  CREATE TABLE IF NOT EXISTS school_data (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`);

// API ទាញយកទិន្នន័យពី Database
app.get('/api/db', (req, res) => {
  db.get('SELECT payload, updated_at FROM school_data WHERE id = 1', (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.json({ payload: null, updatedAt: null });
    }
    res.json({ payload: row.payload, updatedAt: row.updated_at });
  });
});

// API រក្សាទុកទិន្នន័យចូល Database
app.post('/api/db', (req, res) => {
  const { payload } = req.body;
  if (!payload) {
    return res.status(400).json({ error: 'Missing payload' });
  }
  const updatedAt = new Date().toISOString();
  db.run(
    `INSERT INTO school_data (id, payload, updated_at)
     VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`,
    [payload, updatedAt],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ ok: true, updatedAt });
    }
  );
});

// បើក index.html សម្រាប់រាល់តំណវេបសាយ
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
