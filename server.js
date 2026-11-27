const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'reports.json');

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

function readReports() {
  if (!fs.existsSync(DB_FILE)) {
    return [];
  }
  const data = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(data);
}

function writeReports(reports) {
  fs.writeFileSync(DB_FILE, JSON.stringify(reports, null, 2));
}

app.get('/api/reports', (req, res) => {
  const reports = readReports();
  res.json(reports);
});

app.post('/api/reports', (req, res) => {
  const reports = readReports();
  const report = { id: Date.now(), ...req.body, createdAt: new Date().toISOString() };
  reports.push(report);
  writeReports(reports);
  res.status(201).json(report);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
