import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import initSqlJs from 'sql.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'taskler-data')
  : path.resolve(__dirname, '../.data');
const dbFilePath = path.join(dataDir, 'taskler.sqlite');

let db = null;
let saveTimeout = null;

function debouncedSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveDb();
  }, 300);
}

export function saveDb() {
  if (!db) return;
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const binaryArray = db.export();
    const buffer = Buffer.from(binaryArray);
    fs.writeFileSync(dbFilePath, buffer);
  } catch (err) {
    console.error('Error saving SQLite database to disk:', err);
  }
}

export async function initDatabase() {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(dbFilePath)) {
    try {
      const fileBuffer = fs.readFileSync(dbFilePath);
      db = new SQL.Database(fileBuffer);
      console.log('Loaded existing Taskler SQLite database from disk.');
    } catch (err) {
      console.warn('Failed to load database file, creating fresh one:', err);
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
    console.log('Created fresh Taskler SQLite database.');
  }

  // Schema creation
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      password_hash TEXT,
      avatar_url TEXT,
      role TEXT DEFAULT 'member',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS goals (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      target_outcome TEXT NOT NULL,
      baseline TEXT,
      deadline_date TEXT,
      duration_weeks INTEGER DEFAULT 8,
      daily_time_minutes INTEGER DEFAULT 45,
      pacing TEXT DEFAULT 'balanced',
      constraints TEXT,
      status TEXT DEFAULT 'active',
      progress_percent INTEGER DEFAULT 0,
      streak_days INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS phases (
      id TEXT PRIMARY KEY,
      goal_id TEXT NOT NULL,
      phase_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      focus TEXT NOT NULL,
      duration_weeks INTEGER NOT NULL,
      rationale TEXT,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS weeks (
      id TEXT PRIMARY KEY,
      phase_id TEXT NOT NULL,
      goal_id TEXT NOT NULL,
      week_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      target_milestone TEXT NOT NULL,
      advice TEXT,
      order_index INTEGER NOT NULL,
      is_current INTEGER DEFAULT 0,
      FOREIGN KEY (phase_id) REFERENCES phases(id) ON DELETE CASCADE,
      FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS daily_tasks (
      id TEXT PRIMARY KEY,
      week_id TEXT NOT NULL,
      goal_id TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      day_of_week TEXT,
      scheduled_date TEXT,
      title TEXT NOT NULL,
      micro_steps TEXT,
      rationale TEXT,
      time_estimate_mins INTEGER DEFAULT 30,
      category TEXT DEFAULT 'action',
      is_keystone INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      notes TEXT,
      completed_at DATETIME,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (week_id) REFERENCES weeks(id) ON DELETE CASCADE,
      FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS checkins (
      id TEXT PRIMARY KEY,
      goal_id TEXT NOT NULL,
      checkin_date TEXT NOT NULL,
      tasks_completed INTEGER DEFAULT 0,
      total_tasks INTEGER DEFAULT 0,
      energy_level INTEGER DEFAULT 3,
      mood TEXT,
      reflection TEXT,
      ai_feedback TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS health_chat_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT DEFAULT 'user_default',
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT DEFAULT 'General Health',
      urgency TEXT DEFAULT 'routine',
      follow_up_questions TEXT DEFAULT '[]',
      recommended_habit TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Safe migrations for existing databases
  const userCols = query(`PRAGMA table_info(users)`).map(c => c.name);
  if (!userCols.includes('password_hash')) {
    db.run(`ALTER TABLE users ADD COLUMN password_hash TEXT`);
  }
  if (!userCols.includes('role')) {
    db.run(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'member'`);
  }
  if (!userCols.includes('auth_provider')) {
    db.run(`ALTER TABLE users ADD COLUMN auth_provider TEXT DEFAULT 'email'`);
  }

  const chatCols = query(`PRAGMA table_info(health_chat_messages)`).map(c => c.name);
  if (!chatCols.includes('user_id')) {
    db.run(`ALTER TABLE health_chat_messages ADD COLUMN user_id TEXT DEFAULT 'user_default'`);
  }

  // Create default demo user if none exists, or backfill password_hash for demo user
  const defaultPassSalt = crypto.randomBytes(16).toString('hex');
  const defaultPassHash = `${defaultPassSalt}:${crypto.scryptSync('taskler123', defaultPassSalt, 64).toString('hex')}`;

  const existingUsers = query('SELECT * FROM users LIMIT 1');
  if (existingUsers.length === 0) {
    run(`INSERT INTO users (id, name, email, password_hash, avatar_url, role) VALUES (?, ?, ?, ?, ?, ?)`, [
      'user_default',
      'Alex Hunter',
      'alex@taskler.app',
      defaultPassHash,
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      'pro'
    ]);
  } else {
    const defaultUser = get('SELECT * FROM users WHERE id = ?', ['user_default']);
    if (defaultUser && !defaultUser.password_hash) {
      run(`UPDATE users SET password_hash = ?, email = COALESCE(email, 'alex@taskler.app') WHERE id = 'user_default'`, [defaultPassHash]);
    }
  }

  saveDb();
  return db;
}

export function query(sqlText, params = []) {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sqlText);
  if (params && params.length > 0) {
    const sanitized = params.map(p => (p === undefined ? null : p));
    stmt.bind(sanitized);
  }
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export function get(sqlText, params = []) {
  const rows = query(sqlText, params);
  return rows.length > 0 ? rows[0] : null;
}

export function run(sqlText, params = []) {
  if (!db) throw new Error('Database not initialized');
  const sanitized = params ? params.map(p => (p === undefined ? null : p)) : [];
  db.run(sqlText, sanitized);
  debouncedSave();
}

export function transaction(fn) {
  if (!db) throw new Error('Database not initialized');
  db.run('BEGIN TRANSACTION');
  try {
    fn();
    db.run('COMMIT');
    saveDb();
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}
