import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let pool = null;

if (process.env.DATABASE_URL) {
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });
}

function ensureLocalDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(
      DB_FILE,
      JSON.stringify({ users: [], files: [], scan_events: [] }, null, 2),
      'utf-8'
    );
  }
}

function readLocalDb() {
  ensureLocalDb();
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writeLocalDb(data) {
  ensureLocalDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export const db = {
  isPostgres: () => Boolean(pool),

  async createUser({ name, email, passwordHash }) {
    if (pool) {
      const res = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
        [name, email.toLowerCase(), passwordHash]
      );
      return res.rows[0];
    }
    const data = readLocalDb();
    const user = {
      id: crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      password_hash: passwordHash,
      created_at: new Date().toISOString(),
    };
    data.users.push(user);
    writeLocalDb(data);
    return { id: user.id, name: user.name, email: user.email, created_at: user.created_at };
  },

  async findUserByEmail(email) {
    if (pool) {
      const res = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
      return res.rows[0] || null;
    }
    const data = readLocalDb();
    return data.users.find((u) => u.email === email.toLowerCase()) || null;
  },

  async findUserById(id) {
    if (pool) {
      const res = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = $1', [id]);
      return res.rows[0] || null;
    }
    const data = readLocalDb();
    const u = data.users.find((u) => u.id === id);
    return u ? { id: u.id, name: u.name, email: u.email, created_at: u.created_at } : null;
  },

  async createFile(fileRecord) {
    if (pool) {
      const res = await pool.query(
        `INSERT INTO files (user_id, short_code, title, original_name, mime_type, file_size, file_ext, storage_key, qr_fg_color, qr_bg_color)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          fileRecord.user_id,
          fileRecord.short_code,
          fileRecord.title,
          fileRecord.original_name,
          fileRecord.mime_type,
          fileRecord.file_size,
          fileRecord.file_ext,
          fileRecord.storage_key,
          fileRecord.qr_fg_color || '#111111',
          fileRecord.qr_bg_color || '#FFFFFF',
        ]
      );
      return res.rows[0];
    }
    const data = readLocalDb();
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      user_id: fileRecord.user_id,
      short_code: fileRecord.short_code,
      title: fileRecord.title,
      original_name: fileRecord.original_name,
      mime_type: fileRecord.mime_type,
      file_size: fileRecord.file_size,
      file_ext: fileRecord.file_ext,
      storage_key: fileRecord.storage_key,
      qr_fg_color: fileRecord.qr_fg_color || '#111111',
      qr_bg_color: fileRecord.qr_bg_color || '#FFFFFF',
      is_active: true,
      scan_count: 0,
      created_at: now,
      updated_at: now,
    };
    data.files.push(record);
    writeLocalDb(data);
    return record;
  },

  async getFilesByUser(userId) {
    if (pool) {
      const res = await pool.query(
        'SELECT * FROM files WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      return res.rows;
    }
    const data = readLocalDb();
    return data.files
      .filter((f) => f.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async getFileByShortCode(shortCode) {
    if (pool) {
      const res = await pool.query('SELECT * FROM files WHERE short_code = $1', [shortCode]);
      return res.rows[0] || null;
    }
    const data = readLocalDb();
    return data.files.find((f) => f.short_code === shortCode) || null;
  },

  async getFileByIdAndUser(id, userId) {
    if (pool) {
      const res = await pool.query('SELECT * FROM files WHERE id = $1 AND user_id = $2', [id, userId]);
      return res.rows[0] || null;
    }
    const data = readLocalDb();
    return data.files.find((f) => f.id === id && f.user_id === userId) || null;
  },

  async updateFile(id, userId, updates) {
    if (pool) {
      const fields = [];
      const values = [];
      let idx = 1;
      for (const [key, val] of Object.entries(updates)) {
        if (['title', 'is_active', 'qr_fg_color', 'qr_bg_color'].includes(key)) {
          fields.push(`${key} = $${idx++}`);
          values.push(val);
        }
      }
      if (fields.length === 0) return this.getFileByIdAndUser(id, userId);
      fields.push(`updated_at = NOW()`);
      values.push(id, userId);
      const res = await pool.query(
        `UPDATE files SET ${fields.join(', ')} WHERE id = $${idx++} AND user_id = $${idx} RETURNING *`,
        values
      );
      return res.rows[0] || null;
    }
    const data = readLocalDb();
    const file = data.files.find((f) => f.id === id && f.user_id === userId);
    if (!file) return null;
    if (updates.title !== undefined) file.title = updates.title;
    if (updates.is_active !== undefined) file.is_active = updates.is_active;
    if (updates.qr_fg_color !== undefined) file.qr_fg_color = updates.qr_fg_color;
    if (updates.qr_bg_color !== undefined) file.qr_bg_color = updates.qr_bg_color;
    file.updated_at = new Date().toISOString();
    writeLocalDb(data);
    return file;
  },

  async deleteFile(id, userId) {
    if (pool) {
      const res = await pool.query('DELETE FROM files WHERE id = $1 AND user_id = $2 RETURNING *', [id, userId]);
      return res.rows[0] || null;
    }
    const data = readLocalDb();
    const idx = data.files.findIndex((f) => f.id === id && f.user_id === userId);
    if (idx === -1) return null;
    const [removed] = data.files.splice(idx, 1);
    data.scan_events = data.scan_events.filter((e) => e.file_id !== id);
    writeLocalDb(data);
    return removed;
  },

  async recordScan(fileId, { userAgent, deviceType, ipHash }) {
    if (pool) {
      await pool.query('UPDATE files SET scan_count = scan_count + 1 WHERE id = $1', [fileId]);
      await pool.query(
        'INSERT INTO scan_events (file_id, user_agent, device_type, ip_hash) VALUES ($1, $2, $3, $4)',
        [fileId, userAgent, deviceType, ipHash]
      );
      return;
    }
    const data = readLocalDb();
    const file = data.files.find((f) => f.id === fileId);
    if (file) {
      file.scan_count = (file.scan_count || 0) + 1;
    }
    data.scan_events.push({
      id: crypto.randomUUID(),
      file_id: fileId,
      scanned_at: new Date().toISOString(),
      user_agent: userAgent,
      device_type: deviceType,
      ip_hash: ipHash,
    });
    writeLocalDb(data);
  },

  async getScanEventsByUser(userId) {
    if (pool) {
      const res = await pool.query(
        `SELECT se.*, f.title AS file_title, f.short_code, f.file_ext
         FROM scan_events se
         JOIN files f ON se.file_id = f.id
         WHERE f.user_id = $1
         ORDER BY se.scanned_at DESC
         LIMIT 500`,
        [userId]
      );
      return res.rows;
    }
    const data = readLocalDb();
    const userFiles = new Map(data.files.filter((f) => f.user_id === userId).map((f) => [f.id, f]));
    return data.scan_events
      .filter((e) => userFiles.has(e.file_id))
      .map((e) => {
        const f = userFiles.get(e.file_id);
        return {
          ...e,
          file_title: f.title,
          short_code: f.short_code,
          file_ext: f.file_ext,
        };
      })
      .sort((a, b) => new Date(b.scanned_at) - new Date(a.scanned_at))
      .slice(0, 500);
  },
};
