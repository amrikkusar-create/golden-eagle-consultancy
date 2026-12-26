const express = require('express');
const multer = require('multer');
const { Pool } = require('pg');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL;
const OWNER_PASSWORD = process.env.OWNER_PASSWORD;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!DATABASE_URL || !OWNER_PASSWORD || !SESSION_SECRET) {
  console.error('Missing required environment variables: DATABASE_URL, OWNER_PASSWORD, SESSION_SECRET');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return cb(new Error('Upload a JPG, PNG or WEBP payment screenshot.'));
    }
    cb(null, true);
  }
});

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});
app.use(express.json({ limit: '20kb' }));

const COOKIE_NAME = 'gec_owner_session';
function sign(value) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('hex');
}
function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map(part => part.trim()).filter(Boolean).map(part => {
    const i = part.indexOf('=');
    return [part.slice(0, i), decodeURIComponent(part.slice(i + 1))];
  }));
}
function createSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })).toString('base64url');
  return payload + '.' + sign(payload);
}
function isOwner(req, res, next) {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: 'Please sign in again.' });
  const [payload, signature] = token.split('.');
  if (!payload || !signature || !safeEqual(sign(payload), signature)) {
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (session.exp < Date.now()) throw new Error('expired');
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
  next();
}

let loginAttempts = new Map();
app.post('/api/owner/login', (req, res) => {
  const ip = req.ip;
  const now = Date.now();
  const record = loginAttempts.get(ip) || { count: 0, until: now + 15 * 60 * 1000 };
  if (record.until < now) { record.count = 0; record.until = now + 15 * 60 * 1000; }
  if (record.count >= 8) return res.status(429).json({ error: 'Too many attempts. Please try again after 15 minutes.' });
  if (!safeEqual(req.body && req.body.password || '', OWNER_PASSWORD)) {
    record.count += 1;
    loginAttempts.set(ip, record);
    return res.status(401).json({ error: 'Incorrect password.' });
  }
  loginAttempts.delete(ip);
  res.setHeader('Set-Cookie', COOKIE_NAME + '=' + encodeURIComponent(createSession()) + '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800');
  res.json({ ok: true });
});
app.post('/api/owner/logout', (_req, res) => {
  res.setHeader('Set-Cookie', COOKIE_NAME + '=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0');
  res.json({ ok: true });
});
app.get('/api/owner/session', isOwner, (_req, res) => res.json({ authenticated: true }));
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/bookings', upload.single('paymentScreenshot'), async (req, res) => {
  try {
    const { fullName, mobile, email, consultationTopic, appointmentDate, transactionId, paymentConfirmation } = req.body;
    if (!fullName || !mobile || !email || !consultationTopic || !appointmentDate || !transactionId || paymentConfirmation !== 'on' || !req.file) {
      return res.status(400).json({ error: 'Please complete all fields and attach your payment screenshot.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) || appointmentDate < new Date().toISOString().slice(0, 10)) {
      return res.status(400).json({ error: 'Please choose a valid future appointment date.' });
    }
    const result = await pool.query(
      `INSERT INTO consultation_bookings
       (full_name, mobile, email, consultation_topic, preferred_date, transaction_id, payment_screenshot, screenshot_mime, screenshot_name)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [fullName.trim().slice(0,120), mobile.trim().slice(0,30), email.trim().slice(0,254), consultationTopic.slice(0,100), appointmentDate, transactionId.trim().slice(0,100), req.file.buffer, req.file.mimetype, req.file.originalname.slice(0,180)]
    );
    res.status(201).json({ ok: true, bookingId: result.rows[0].id });
  } catch (error) {
    console.error('Booking submission failed:', error);
    res.status(500).json({ error: 'We could not save your request right now. Please try again shortly.' });
  }
});

app.get('/api/owner/bookings', isOwner, async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, mobile, email, consultation_topic, preferred_date, transaction_id,
              screenshot_name, status, created_at, updated_at
       FROM consultation_bookings ORDER BY created_at DESC LIMIT 500`
    );
    res.json({ bookings: result.rows });
  } catch (error) {
    console.error('Booking list failed:', error);
    res.status(500).json({ error: 'Could not load booking requests.' });
  }
});

app.get('/api/owner/bookings/:id/screenshot', isOwner, async (req, res) => {
  try {
    const result = await pool.query('SELECT payment_screenshot, screenshot_mime FROM consultation_bookings WHERE id = $1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Booking not found.' });
    res.setHeader('Content-Type', result.rows[0].screenshot_mime);
    res.setHeader('Content-Disposition', 'inline; filename="payment-proof"');
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(result.rows[0].payment_screenshot);
  } catch (error) {
    console.error('Screenshot retrieval failed:', error);
    res.status(500).json({ error: 'Could not open payment screenshot.' });
  }
});

app.patch('/api/owner/bookings/:id/status', isOwner, async (req, res) => {
  const { status } = req.body || {};
  if (!['accepted', 'rejected', 'pending'].includes(status)) return res.status(400).json({ error: 'Invalid booking status.' });
  try {
    const result = await pool.query(
      'UPDATE consultation_bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING id, status',
      [status, req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Booking not found.' });
    res.json({ booking: result.rows[0] });
  } catch (error) {
    console.error('Booking status update failed:', error);
    res.status(500).json({ error: 'Could not update booking status.' });
  }
});

app.use(express.static(path.join(__dirname), { extensions: ['html'], index: 'index.html' }));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found.' });
  next();
});

(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS consultation_bookings (
      id BIGSERIAL PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      mobile VARCHAR(30) NOT NULL,
      email VARCHAR(254) NOT NULL,
      consultation_topic VARCHAR(100) NOT NULL,
      preferred_date DATE NOT NULL,
      transaction_id VARCHAR(100) NOT NULL,
      payment_screenshot BYTEA NOT NULL,
      screenshot_mime VARCHAR(50) NOT NULL,
      screenshot_name VARCHAR(180) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  app.listen(PORT, () => console.log('Golden Eagle Consultancy server listening on port ' + PORT));
})().catch(error => {
  console.error('Database initialization failed:', error);
  process.exit(1);
});
