// Conexión compartida por los scripts de base de datos.
// Entorno: --env=dev (por defecto, lee .env.local) o --env=prod (lee .env.production.local).
// Si DATABASE_URL ya está en el entorno (CI), se usa esa.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function parseArgs() {
  const args = Object.fromEntries(
    process.argv.slice(2).map((a) => {
      const [k, v] = a.replace(/^--/, '').split('=');
      return [k, v ?? true];
    })
  );
  args.env = args.env || 'dev';
  if (!['dev', 'prod'].includes(args.env)) throw new Error('--env debe ser dev o prod');
  return args;
}

function readEnvFile(file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return undefined;
  const m = fs.readFileSync(p, 'utf8').match(/^DATABASE_URL=(.*)$/m);
  return m?.[1].trim();
}

export function databaseUrl(env) {
  const url = process.env.DATABASE_URL || readEnvFile(env === 'prod' ? '.env.production.local' : '.env.local');
  if (!url) throw new Error(`No hay DATABASE_URL para ${env}`);
  return url;
}

export async function connect(env) {
  const client = new pg.Client({ connectionString: databaseUrl(env), ssl: { rejectUnauthorized: false } });
  await client.connect();
  return client;
}

export async function publicTables(client) {
  const { rows } = await client.query(
    "select tablename from pg_tables where schemaname = 'public' and tablename <> 'schema_migrations' order by tablename"
  );
  return rows.map((r) => r.tablename);
}
