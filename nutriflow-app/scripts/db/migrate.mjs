// Aplica las migraciones pendientes de supabase/migrations, en orden, una transacción por archivo.
// Uso: npm run db:migrate            (dev)
//      npm run db:migrate -- --env=prod
//      --baseline  marca como aplicadas las migraciones ya presentes (BD creada a mano) sin ejecutarlas
//      --status    solo lista qué está aplicado y qué falta
import fs from 'node:fs';
import path from 'node:path';
import { connect, parseArgs, root } from './connect.mjs';

const args = parseArgs();
const dir = path.join(root, 'supabase', 'migrations');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();

const db = await connect(args.env);
try {
  await db.query(`create table if not exists schema_migrations (
    version text primary key,
    applied_at timestamptz not null default now()
  )`);
  await db.query('alter table schema_migrations enable row level security');
  const { rows } = await db.query('select version from schema_migrations');
  const applied = new Set(rows.map((r) => r.version));
  const pending = files.filter((f) => !applied.has(f));

  console.log(`[${args.env}] aplicadas: ${applied.size} · pendientes: ${pending.length}`);
  pending.forEach((f) => console.log('  - ' + f));
  if (args.status || pending.length === 0) process.exit(0);

  for (const f of pending) {
    await db.query('begin');
    try {
      if (!args.baseline) await db.query(fs.readFileSync(path.join(dir, f), 'utf8'));
      await db.query('insert into schema_migrations (version) values ($1)', [f]);
      await db.query('commit');
      console.log(`  ✓ ${f}${args.baseline ? ' (baseline)' : ''}`);
    } catch (err) {
      await db.query('rollback');
      console.error(`  ✗ ${f}: ${err.message}`);
      process.exit(1);
    }
  }
} finally {
  await db.end();
}
