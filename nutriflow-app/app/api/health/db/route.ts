import { NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export const dynamic = 'force-dynamic';

// Health check: solo dice si la base responde y cuántas tablas hay; nunca detalles de conexión.
export async function GET() {
  try {
    const [rows] = await query<{ n: number }[]>(
      "SELECT count(*) AS n FROM pg_tables WHERE schemaname = 'public'"
    );
    return NextResponse.json({ status: 'ok', tables: rows[0].n, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('[HEALTH_DB]', error);
    return NextResponse.json({ status: 'error' }, { status: 503 });
  }
}
