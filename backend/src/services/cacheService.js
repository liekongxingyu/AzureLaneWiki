import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.resolve(__dirname, '../../cache');

class CacheService {
  constructor() {
    this.memory = new Map();
    this.dirReady = false;
  }

  async ensureDir() {
    if (this.dirReady) return;
    await fs.mkdir(CACHE_DIR, { recursive: true });
    this.dirReady = true;
  }

  sanitizeKey(key) {
    return key.replace(/[^a-zA-Z0-9_\-\u4e00-\u9fa5]/g, '_');
  }

  getFilePath(key) {
    return path.join(CACHE_DIR, `${this.sanitizeKey(key)}.json`);
  }

  async get(key, ttlMs) {
    const now = Date.now();
    const mem = this.memory.get(key);
    if (mem && now - mem.timestamp < ttlMs) {
      return mem.data;
    }

    try {
      const filePath = this.getFilePath(key);
      const raw = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.timestamp === 'number' && now - parsed.timestamp < ttlMs) {
        this.memory.set(key, parsed);
        return parsed.data;
      }
    } catch {
      // Cache miss
    }
    return null;
  }

  async set(key, data) {
    const entry = { timestamp: Date.now(), data };
    this.memory.set(key, entry);
    try {
      await this.ensureDir();
      await fs.writeFile(this.getFilePath(key), JSON.stringify(entry), 'utf-8');
    } catch (err) {
      console.warn(`[CacheService] Failed to persist cache for ${key}:`, err.message);
    }
  }
}

export const cacheService = new CacheService();
