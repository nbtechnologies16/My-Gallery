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

export function getLocalDb(): LocalDbSchema {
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
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    const initial: LocalDbSchema = { users: [], photos: [], albums: [], settings: {} };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

export function saveLocalDb(data: LocalDbSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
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
