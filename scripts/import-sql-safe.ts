import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { getDbConfig } from '../server/db.js';

/**
 * Safely imports a MySQL dump file into the configured database (DB_* / MYSQL* in .env)
 * WITHOUT deleting any existing data:
 *  - Skips DROP TABLE statements
 *  - Rewrites CREATE TABLE -> CREATE TABLE IF NOT EXISTS
 *  - Rewrites INSERT INTO -> INSERT IGNORE INTO
 *  - Skips LOCK/UNLOCK TABLES and mysqldump comment pragmas
 */
async function main() {
  const dumpPath = process.argv[2] || 'C:\\Users\\pranav\\OneDrive\\Documents\\dumps\\Dump20261229.sql';
  const resolved = path.resolve(dumpPath);

  if (!fs.existsSync(resolved)) {
    console.error(`SQL backup file not found: ${resolved}`);
    process.exit(1);
  }

  const cfg = getDbConfig();
  if (cfg.host === 'localhost' || cfg.host === '127.0.0.1') {
    console.warn(`[Import] WARNING: DB_HOST is currently '${cfg.host}'. Set DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME to your Railway MySQL credentials before importing to production.`);
    if (process.argv[3] !== '--allow-local') {
      console.error('[Import] Aborted to avoid overwriting local DB unintentionally. Pass --allow-local to override.');
      process.exit(1);
    }
  }

  console.log(`[Import] Reading SQL backup: ${resolved}`);
  const raw = fs.readFileSync(resolved, 'utf8');

  // Split statements respecting semicolons at end of lines (standard mysqldump output)
  const statements = raw
    .replace(/\r\n/g, '\n')
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const safeStatements: string[] = [];
  let skippedDrops = 0;

  for (const stmt of statements) {
    // Skip comment-only blocks and mysqldump lock/metadata toggles
    const lines = stmt
      .split('\n')
      .filter((l) => !l.trim().startsWith('--'))
      .join('\n')
      .trim();
    if (!lines) continue;
    if (/^\/\*!\d+/.test(lines)) continue;
    if (/^(LOCK TABLES|UNLOCK TABLES)/i.test(lines)) continue;
    if (/^DROP TABLE/i.test(lines)) {
      skippedDrops++;
      continue;
    }
    if (/^CREATE DATABASE/i.test(lines) || /^USE\s+/i.test(lines)) continue;

    let rewritten = lines;
    rewritten = rewritten.replace(/^CREATE TABLE\s+(?!IF NOT EXISTS)/i, 'CREATE TABLE IF NOT EXISTS ');
    rewritten = rewritten.replace(/^INSERT INTO\s+/i, 'INSERT IGNORE INTO ');
    safeStatements.push(rewritten);
  }

  console.log(`[Import] Prepared ${safeStatements.length} safe statements (skipped ${skippedDrops} DROP TABLE statements).`);
  console.log(`[Import] Connecting to ${cfg.host}:${cfg.port}/${cfg.database}...`);

  const useSsl = process.env.DB_SSL?.trim().toLowerCase() === 'true';
  const conn = await mysql.createConnection({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    connectTimeout: 15000,
    ...(useSsl ? { ssl: { rejectUnauthorized: true } } : { allowPublicKeyRetrieval: true }),
  });

  try {
    let executed = 0;
    for (const stmt of safeStatements) {
      await conn.query(stmt);
      executed++;
    }
    console.log(`[Import] Successfully executed ${executed} non-destructive statements.`);

    const [tables] = await conn.query<mysql.RowDataPacket[]>('SHOW TABLES');
    const names = tables.map((t) => String(Object.values(t)[0])).sort();
    console.log(`[Import] Tables present (${names.length}):`, names);

    for (const t of ['users', 'admin_credentials', 'rfqs', 'cad_files', 'quotations', 'orders', 'reviews', 'contact_inquiries', 'email_notifications']) {
      if (names.includes(t)) {
        const [cnt] = await conn.query<mysql.RowDataPacket[]>(`SELECT COUNT(*) AS c FROM \`${t}\``);
        console.log(`  - ${t}: ${cnt[0].c} rows`);
      }
    }
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('[Import] Failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
