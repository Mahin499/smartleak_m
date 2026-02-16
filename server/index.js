const http = require('http');
const fs = require('fs');
const url = require('url');
const path = require('path');
const { detectAnomalies, predictLeakProbability, predictMaintenance } = require('./algorithms');

const DB_FILE = path.join(__dirname, 'db.json');

function loadDB() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { sensors: [], readings: [], alerts: [] };
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const { pathname, query } = parsed;
  const method = req.method;
  const db = loadDB();

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (pathname === '/api/sensors') {
    if (method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(db.sensors));
    }
    if (method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const data = JSON.parse(body || '{}');
        const sensor = { id: 's_' + Date.now(), ...data };
        db.sensors.unshift(sensor);
        saveDB(db);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(sensor));
      });
      return;
    }
  }

  if (pathname === '/api/readings') {
    if (method === 'GET') {
      const sensor_id = query.sensor_id;
      let out = db.readings;
      if (sensor_id) out = out.filter(r => r.sensor_id === sensor_id);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(out));
    }

    if (method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const data = JSON.parse(body || '{}');
        const reading = { id: 'r_' + Date.now(), timestamp: new Date().toISOString(), ...data };
        db.readings.unshift(reading);

        // run analysis
        const historical = db.readings.filter(r => r.sensor_id === reading.sensor_id && r.id !== reading.id).slice(0, 50);
        const anomaly = detectAnomalies(reading, historical);
        const leak = predictLeakProbability(reading, historical);
        const maintenance = predictMaintenance(historical);

        if (anomaly.hasAnomaly && anomaly.severity !== 'info') {
          const alert = {
            id: 'a_' + Date.now(),
            alert_type: anomaly.anomalyType === 'none' ? 'WARNING' : 'LEAK',
            severity: anomaly.severity,
            sensor_id: reading.sensor_id,
            message: anomaly.details,
            acknowledged: false,
            resolved: false,
            timestamp: new Date().toISOString(),
          };
          db.alerts.unshift(alert);
        }

        saveDB(db);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ reading, anomaly, leak, maintenance }));
      });
      return;
    }
  }

  if (pathname === '/api/alerts') {
    if (method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(db.alerts));
    }
  }

  if (pathname === '/api/analyze') {
    const sensor_id = query.sensor_id;
    if (!sensor_id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'sensor_id required' }));
    }
    const historical = db.readings.filter(r => r.sensor_id === sensor_id).slice(0, 100);
    const latest = historical[0];
    if (!latest) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: 'no data' }));
    }
    const anomaly = detectAnomalies(latest, historical.slice(1));
    const leak = predictLeakProbability(latest, historical.slice(1));
    const maintenance = predictMaintenance(historical);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ anomaly, leak, maintenance }));
  }

  // static file fallback
  if (pathname === '/' || pathname === '/index.html') {
    const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(html);
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log('Backend running on http://localhost:' + PORT));
