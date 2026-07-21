import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var _pgPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it in your Railway/Vercel project variables (see .env.example)."
    );
  }
  return new Pool({
    connectionString,
    ssl: connectionString.includes("localhost")
      ? false
      : { rejectUnauthorized: false },
    max: 5,
  });
}

<<<<<<< HEAD
// Lazy singleton: the pool is only created the first time it's actually
// needed (at request time), never at module-import/build time. This matters
// because Next.js imports this file while analyzing routes during the build,
// before hosts like Railway/Vercel have injected DATABASE_URL.
function getPool(): Pool {
=======
// Lazily create the pool on first use so it is NOT instantiated at
// module import time (e.g. during `next build` page-data collection,
// where DATABASE_URL is not available).
export function getPool(): Pool {
>>>>>>> 8296b560ae69fbc5eb23de84732e010fbbe10c9e
  if (!global._pgPool) {
    global._pgPool = createPool();
  }
  return global._pgPool;
}

export async function query<T = any>(text: string, params?: any[]): Promise<T[]> {
  const res = await getPool().query(text, params);
  return res.rows as T[];
}

export async function queryOne<T = any>(text: string, params?: any[]): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function getClient() {
  return getPool().connect();
}
