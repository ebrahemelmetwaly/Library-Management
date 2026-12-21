import { readFile } from 'node:fs/promises';
import { closePool, getPool } from './db.js';

const script = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const pool = await getPool();
await pool.request().batch(script);
console.log('Database schema is ready.');
await closePool();
