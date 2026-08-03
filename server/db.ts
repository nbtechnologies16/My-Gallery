import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { config } from './config.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

export interface LocalDbSchema {
  users: any[];
  photos: any[];
  albums: any[];
  settings: Record<string, any>;
}

let isMongoConnected = false;
let mongoMode: 'mongodb' | 'local_fallback' = 'local_fallback';
let localDbCache: LocalDbSchema | null = null;

export function getLocalDb(): LocalDbSchema {
  if (localDbCache) {
    return localDbCache;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: LocalDbSchema = {
      users: [],
      photos: [],
      albums: [],
      settings: {},
    };
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    } catch (e) {
      console.error('[DB] Failed to write initial DB_FILE:', e);
    }
    localDbCache = initial;
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    localDbCache = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
      albums: Array.isArray(parsed.albums) ? parsed.albums : [],
      settings: parsed.settings || {},
    };
    return localDbCache;
  } catch (err: any) {
    console.warn('[DB] Could not parse DB_FILE, attempting backup recovery or fallback:', err?.message);
    if (localDbCache) return localDbCache;
    const fallback: LocalDbSchema = { users: [], photos: [], albums: [], settings: {} };
    localDbCache = fallback;
    return fallback;
  }
}

export function saveLocalDb(data: LocalDbSchema) {
  localDbCache = data;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempFile = path.join(DATA_DIR, `db.json.tmp.${Date.now()}`);
  try {
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    // Fallback sync write directly if rename fails
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (writeErr) {
      console.error('[DB] Failed to save DB to disk:', writeErr);
    }
  }
}

export async function connectDb() {
  if (!config.MONGODB_URI) {
    console.log('[DB] MONGODB_URI not provided. Running with persistent local database engine (data/db.json).');
    mongoMode = 'local_fallback';
    isMongoConnected = false;
    getLocalDb(); // Initialize local store
    return;
  }

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(config.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000,
    });
    isMongoConnected = true;
    mongoMode = 'mongodb';
    console.log('[DB] Successfully connected to MongoDB.');
  } catch (err: any) {
    console.warn(`[DB] MongoDB connection error (${err.message}). Falling back to local persistent store.`);
    isMongoConnected = false;
    mongoMode = 'local_fallback';
    getLocalDb();
  }
}

export function getDbStatus() {
  return {
    isConnected: isMongoConnected || mongoMode === 'local_fallback',
    isRealMongo: isMongoConnected,
    mode: mongoMode,
  };
}

export { UPLOADS_DIR };
