const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const COUNTER_FILE = path.join(__dirname, 'data', 'counter.json');

// Ensure data dir and counter file exist
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(COUNTER_FILE)) {
  fs.writeFileSync(COUNTER_FILE, JSON.stringify({ count: 0 }));
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/count', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(COUNTER_FILE, 'utf8'));
    res.json(data);
  } catch {
    res.json({ count: 0 });
  }
});

app.post('/api/count', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(COUNTER_FILE, 'utf8'));
    data.count++;
    fs.writeFileSync(COUNTER_FILE, JSON.stringify(data));
    res.json(data);
  } catch {
    res.json({ count: 0 });
  }
});

app.listen(PORT, () => {
  console.log(`Noname → cURL running on http://localhost:${PORT}`);
});
