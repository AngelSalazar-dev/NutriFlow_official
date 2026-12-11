// Conector de base de datos (Postgres / Supabase).
// Conserva la interfaz que tenía con mysql2 — query() devuelve [rows, fields] y,
// en INSERT/UPDATE/DELETE sin RETURNING, [{ affectedRows }, fields] — para que las
// rutas existentes no cambien de forma. El nombre del archivo se mantiene por los imports.
import { Pool, PoolClient, types } from 'pg';

// numeric y bigint (count(*)) llegan como string en pg; el código espera números.
types.setTypeParser(1700, (v) => parseFloat(v));
types.setTypeParser(20, (v) => parseInt(v, 10));
// date → 'YYYY-MM-DD' tal cual, sin desfase de zona horaria.
types.setTypeParser(1082, (v) => v);

export type DbConnection = PoolClient;

export interface ResultHeader {
  affectedRows: number;
  insertId: null;
}

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not set');
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 10,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 30_000,
    });
  }
  return pool;
}

/** MySQL → Postgres: `?` → $n, `ident` → "ident", y funciones MySQL comunes. Ignora literales '...'. */
export function toPg(sql: string): string {
  let out = '';
  let n = 0;
  let inStr = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      inStr = !inStr;
      out += ch;
    } else if (inStr) {
      out += ch;
    } else if (ch === '?') {
      out += '$' + ++n;
    } else if (ch === '`') {
      out += '"';
    } else {
      out += ch;
    }
  }
  return out
    .replace(/\bCURDATE\(\)/gi, 'CURRENT_DATE')
    .replace(/\bUUID\(\)/gi, 'gen_random_uuid()::text')
    .replace(/\bIFNULL\(/gi, 'COALESCE(')
    // Postgres pasa a minúsculas los alias sin comillas; el código lee alias camelCase.
    .replace(/\b(AS|as)\s+([a-z_]*[A-Z][A-Za-z0-9_]*)\b/g, '$1 "$2"');
}

export async function query<T = any>(sql: string, params: any[] = [], connection?: DbConnection): Promise<[T, any]> {
  const runner = connection ?? getPool();
  const res = await runner.query(toPg(sql), params);
  if (res.command === 'SELECT' || res.fields.length > 0) {
    return [res.rows as T, res.fields];
  }
  const header: ResultHeader = { affectedRows: res.rowCount ?? 0, insertId: null };
  return [header as T, res.fields];
}

export async function transaction<T>(callback: (connection: DbConnection) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export const closePool = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};

export function rowToObject<T = any>(row: any): T {
  if (!row) return {} as T;
  return JSON.parse(JSON.stringify(row));
}

export function rowsToObjects<T = any>(rows: any): T[] {
  if (!rows) return [];
  if (!Array.isArray(rows)) return [rowToObject<T>(rows)];
  return rows.map((row) => rowToObject<T>(row));
}
