// Restaura un respaldo de backup.mjs: vacía las tablas y vuelve a insertar las filas, todo en una transacción.
// Uso: npm run db:restore -- --file=backups/dev-....json.gz --yes
//      Producción exige además --env=prod --i-know-this-is-prod
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { connect, parseArgs, publicTables, root } from './connect.mjs';

const args = parseArgs();
if (!args.file) throw new Error('Falta --file=backups/<archivo>.json.gz');
if (!args.yes) throw new Error('Esto BORRA los datos actuales de la base. Repite con --yes');
if (args.env === 'prod' && !args['i-know-this-is-prod']) throw new Error('Para producción añade --i-know-this-is-prod');

const dump = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.resolve(root, args.file))).toString('utf8'));
const db = await connect(args.env);
try {
  const tables = await publicTables(db);
  await db.query('begin');
  // Desactiva FKs y triggers durante la carga (updated_at no se reescribe) — solo en esta transacción.
  await db.query("set local session_replication_role = 'replica'");
  await db.query(`truncate ${tables.map((t) => `"${t}"`).join(', ')}`);
  for (const [t, rows] of Object.entries(dump.tables)) {
    if (!tables.includes(t)) { console.warn(`  ! ${t} no existe en el esquema actual, se omite`); continue; }
    for (const row of rows) {
      const cols = Object.keys(row);
      const vals = cols.map((c) => (row[c] !== null && typeof row[c] === 'object' && !(row[c] instanceof Date) ? JSON.stringify(row[c]) : row[c]));
      await db.query(
        `insert into "${t}" (${cols.map((c) => `"${c}"`).join(',')}) values (${cols.map((_, i) => '$' + (i + 1)).join(',')})`,
        vals
      );
    }
    console.log(`  ✓ ${t}: ${rows.length}`);
  }
  await db.query('commit');
  console.log(`✓ Restaurado ${args.file} en ${args.env}`);
} catch (err) {
  await db.query('rollback');
  console.error('✗ Restauración cancelada, la base no cambió:', err.message);
  process.exit(1);
} finally {
  await db.end();
}
