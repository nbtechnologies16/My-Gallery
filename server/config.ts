import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

// Local runtime override config file path if configured via UI
const CONFIG_FILE = path.join(process.cwd(), 'data', 'config.json');

function getRuntimeConfig() {
  let fileConfig: Record<string, string> = {};
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      fileConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
    } catch {
      // ignore
    }
  }

  return {
    PORT: process.env.PORT || 3000,
    MONGODB_URI: process.env.MONGODB_URI || fileConfig.MONGODB_URI || '',
    JWT_SECRET: process.env.JWT_SECRET || fileConfig.JWT_SECRET || 'private-gallery-super-secret-jwt-key-2026',
    GOOGLE_DRIVE_CLIENT_ID: process.env.GOOGLE_DRIVE_CLIENT_ID || fileConfig.GOOGLE_DRIVE_CLIENT_ID || '',
    GOOGLE_DRIVE_CLIENT_SECRET: process.env.GOOGLE_DRIVE_CLIENT_SECRET || fileConfig.GOOGLE_DRIVE_CLIENT_SECRET || '',
    GOOGLE_DRIVE_REFRESH_TOKEN: process.env.GOOGLE_DRIVE_REFRESH_TOKEN || fileConfig.GOOGLE_DRIVE_REFRESH_TOKEN || '',
    GOOGLE_DRIVE_FOLDER_ID: process.env.GOOGLE_DRIVE_FOLDER_ID || fileConfig.GOOGLE_DRIVE_FOLDER_ID || '',
  };
}

export const config = getRuntimeConfig();

export function updateRuntimeConfig(updates: Partial<ReturnType<typeof getRuntimeConfig>>) {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  let existing: Record<string, string> = {};
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      existing = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
    } catch {
      // ignore
    }
  }

  const newConfig = { ...existing, ...updates };
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(newConfig, null, 2), 'utf-8');

  // Update in-memory config object
  Object.assign(config, getRuntimeConfig());
}
