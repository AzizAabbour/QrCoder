import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import path from 'path';
import { db } from './db.js';
import { storage } from './storage.js';
import { requireAuth, signToken } from './middleware/auth.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MAX_FILE_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB) || 50;

// Security & middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Allowed file extensions & MIME types
const ALLOWED_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg',
  '.pdf',
  '.doc', '.docx',
  '.xls', '.xlsx',
  '.ppt', '.pptx',
  '.mp4', '.mov', '.webm',
  '.txt', '.csv', '.zip',
]);

const multerStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, storage.getUploadDir());
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage: multerStorage,
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`Unsupported file format: ${ext}`));
    }
    cb(null, true);
  },
});

function detectDevice(ua = '') {
  const lower = ua.toLowerCase();
  if (/iphone|ipad|ipod/.test(lower)) return 'iOS';
  if (/android/.test(lower)) return 'Android';
  if (/mobile/.test(lower)) return 'Mobile';
  return 'Desktop';
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'QRCoder API',
    database: db.isPostgres() ? 'postgresql' : 'local-persistent',
  });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
    }
    const existing = await db.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.createUser({ name: name.trim(), email: email.trim(), passwordHash });
    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await db.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const safeUser = { id: user.id, name: user.name, email: user.email, created_at: user.created_at };
    const token = signToken(safeUser);
    res.json({ user: safeUser, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const user = await db.findUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

// File upload & QR creation
app.post('/api/files/upload', requireAuth, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'File upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided.' });
    }
    try {
      const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
      const shortCode = crypto.randomBytes(6).toString('base64url');
      const title = (req.body.title || req.file.originalname).trim();
      const qrFgColor = req.body.qr_fg_color || '#111111';
      const qrBgColor = req.body.qr_bg_color || '#FFFFFF';

      const created = await db.createFile({
        user_id: req.user.id,
        short_code: shortCode,
        title,
        original_name: req.file.originalname,
        mime_type: req.file.mimetype,
        file_size: req.file.size,
        file_ext: ext,
        storage_key: req.file.filename,
        qr_fg_color: qrFgColor,
        qr_bg_color: qrBgColor,
      });

      res.status(201).json({ file: created });
    } catch (dbErr) {
      console.error('Upload DB error:', dbErr);
      res.status(500).json({ error: 'Failed to save file metadata.' });
    }
  });
});

// List user's files
app.get('/api/files', requireAuth, async (req, res) => {
  try {
    const files = await db.getFilesByUser(req.user.id);
    res.json({ files });
  } catch (err) {
    console.error('List files error:', err);
    res.status(500).json({ error: 'Failed to load files.' });
  }
});

// Update file / QR settings
app.patch('/api/files/:id', requireAuth, async (req, res) => {
  try {
    const updated = await db.updateFile(req.params.id, req.user.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'File not found.' });
    }
    res.json({ file: updated });
  } catch (err) {
    console.error('Update file error:', err);
    res.status(500).json({ error: 'Failed to update file.' });
  }
});

// Delete file
app.delete('/api/files/:id', requireAuth, async (req, res) => {
  try {
    const removed = await db.deleteFile(req.params.id, req.user.id);
    if (!removed) {
      return res.status(404).json({ error: 'File not found.' });
    }
    storage.deleteFile(removed.storage_key);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete file error:', err);
    res.status(500).json({ error: 'Failed to delete file.' });
  }
});

// Analytics
app.get('/api/analytics', requireAuth, async (req, res) => {
  try {
    const files = await db.getFilesByUser(req.user.id);
    const events = await db.getScanEventsByUser(req.user.id);

    const totalFiles = files.length;
    const totalScans = files.reduce((sum, f) => sum + (Number(f.scan_count) || 0), 0);
    const totalStorageBytes = files.reduce((sum, f) => sum + (Number(f.file_size) || 0), 0);
    const activeQRCodes = files.filter((f) => f.is_active).length;

    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;
    const dailyScans = events.filter((e) => now - new Date(e.scanned_at) <= dayMs).length;
    const weeklyScans = events.filter((e) => now - new Date(e.scanned_at) <= 7 * dayMs).length;
    const monthlyScans = events.filter((e) => now - new Date(e.scanned_at) <= 30 * dayMs).length;

    // Last 7 days breakdown
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * dayMs);
      const dateStr = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const count = events.filter((e) => e.scanned_at.slice(0, 10) === dateStr).length;
      last7Days.push({ date: dateStr, label, scans: count });
    }

    const topQRCodes = [...files]
      .sort((a, b) => (b.scan_count || 0) - (a.scan_count || 0))
      .slice(0, 5);

    res.json({
      summary: {
        totalFiles,
        activeQRCodes,
        totalScans,
        totalStorageBytes,
        dailyScans,
        weeklyScans,
        monthlyScans,
      },
      last7Days,
      topQRCodes,
      recentScans: events.slice(0, 20),
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to load analytics.' });
  }
});

// Public QR viewer metadata + scan tracking
app.get('/api/public/files/:shortCode', async (req, res) => {
  try {
    const file = await db.getFileByShortCode(req.params.shortCode);
    if (!file || !file.is_active) {
      return res.status(404).json({ error: 'This QR code is inactive or does not exist.' });
    }

    const ua = req.headers['user-agent'] || '';
    const ipHash = crypto
      .createHash('sha256')
      .update(req.ip || 'unknown')
      .digest('hex')
      .slice(0, 16);

    await db.recordScan(file.id, {
      userAgent: ua,
      deviceType: detectDevice(ua),
      ipHash,
    });

    res.json({
      file: {
        id: file.id,
        short_code: file.short_code,
        title: file.title,
        original_name: file.original_name,
        mime_type: file.mime_type,
        file_size: file.file_size,
        file_ext: file.file_ext,
        scan_count: (file.scan_count || 0) + 1,
        created_at: file.created_at,
      },
    });
  } catch (err) {
    console.error('Public file error:', err);
    res.status(500).json({ error: 'Failed to load file.' });
  }
});

// Public raw file stream / download
app.get('/api/public/files/:shortCode/raw', async (req, res) => {
  try {
    const file = await db.getFileByShortCode(req.params.shortCode);
    if (!file || !file.is_active) {
      return res.status(404).json({ error: 'File not found or inactive.' });
    }
    const filePath = storage.getFilePath(file.storage_key);
    const isDownload = req.query.download === '1';
    res.setHeader('Content-Type', file.mime_type || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename="${encodeURIComponent(file.original_name)}"`
    );
    res.sendFile(filePath);
  } catch (err) {
    console.error('Raw file error:', err);
    res.status(500).json({ error: 'Failed to serve file.' });
  }
});

app.listen(PORT, () => {
  console.log(`QRCoder API running on http://localhost:${PORT}`);
});
