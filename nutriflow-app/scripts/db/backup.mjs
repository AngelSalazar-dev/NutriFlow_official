// Respaldo de datos: todas las tablas públicas a backups/<env>-<fecha>.json.gz
// El esquema no va en el respaldo: vive en supabase/migrations (se guarda la lista aplicada).
// Uso: npm run db:backup            (dev)
//      npm run db:backup -- --env=prod
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { connect, parseArgs, publicTables, root } from './connect.mjs';

const args = parseArgs();
const db = await connect(args.env);
try {
  const dump = { env: args.env, createdAt: new Date().toISOString(), migrations: [], tables: {} };
  dump.migrations = (await db.query('select version from schema_migrations order by version').catch(() => ({ rows: [] }))).rows.map((r) => r.version);

  await db.query('begin isolation level repeatable read read only'); // foto consistente
  for (const t of await publicTables(db)) {
    dump.tables[t] = (await db.query(`select * from "${t}"`)).rows;
  }
  await db.query('commit');

  const outDir = path.join(root, 'backups');
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `${args.env}-${dump.createdAt.replace(/[:.]/g, '-')}.json.gz`);
  fs.writeFileSync(file, zlib.gzipSync(JSON.stringify(dump)));

  const counts = Object.entries(dump.tables).map(([t, r]) => `${t}=${r.length}`).join(' ');
  console.log(`✓ ${path.relative(root, file)}\n  ${counts}`);
} finally {
  await db.end();
}
