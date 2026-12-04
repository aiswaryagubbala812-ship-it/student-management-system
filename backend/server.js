const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Aishu812!',
  database: 'studentdb',
  allowPublicKeyRetrieval: true
});

db.connect(err => {
  if (err) {
    console.log('MySQL Error:', err.message);
  } else {
    console.log('MySQL Connected!');
  }
});

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.get('/api/students', (req, res) => {
  db.query('SELECT * FROM students', (err, results) => {
    if (err) return res.json(err);
    res.json(results);
  });
});

app.post('/api/students', (req, res) => {
  const { name, email, course } = req.body;
  db.query('INSERT INTO students (name, email, course) VALUES (?, ?, ?)', [name, email, course], (err, result) => {
    if (err) return res.json(err);
    res.json({ message: 'Student added!', id: result.insertId });
  });
});

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});