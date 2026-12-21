import sql from 'mssql';
import { config } from './config.js';

const poolConfig = {
  server: config.DB_SERVER,
  database: config.DB_NAME,
  user: config.DB_USER,
  password: config.DB_PASSWORD,
  // لو فيه instance name بنستخدمه، وإلا بنستخدم رقم البورت
  ...(config.DB_INSTANCE ? {} : { port: config.DB_PORT }),
  options: {
    ...(config.DB_INSTANCE ? { instanceName: config.DB_INSTANCE } : {}),
    encrypt: true,
    trustServerCertificate: config.DB_TRUST_CERT,
  },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30_000 },
  connectionTimeout: 10_000,
  requestTimeout: 15_000,
};

let poolPromise;

// pool واحد مشترك لكل التطبيق (يتفتح مرة واحدة ويتعاد استخدامه)
export function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(poolConfig).connect().catch((err) => {
      poolPromise = undefined; // نسمح بإعادة المحاولة
      throw err;
    });
  }
  return poolPromise;
}

/**
 * query('SELECT ... WHERE email = @email', { email: [sql.NVarChar(254), email] })
 * القيم دايماً بتتبعت كـ parameters (حماية من SQL Injection)، مش بتتدمج في النص.
 */
export async function query(text, inputs = {}) {
  const pool = await getPool();
  const request = pool.request();
  for (const [name, [type, value]] of Object.entries(inputs)) {
    request.input(name, type, value);
  }
  const result = await request.query(text);
  return result.recordset ?? [];
}

export async function closePool() {
  if (poolPromise) await (await poolPromise).close();
}

export { sql };
