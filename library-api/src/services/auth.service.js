import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { query, sql } from '../db.js';
import { HttpError } from '../errors.js';

// hash وهمي: بنتحقق منه لما الإيميل مش موجود عشان زمن الرد يفضل متقارب
// ومحدش يقدر يعرف هل الإيميل مسجل ولا لأ من توقيت الرد (timing attack)
const DUMMY_HASH = await argon2.hash('dummy-password-for-timing-equalization');

// أرقام أخطاء SQL Server الخاصة بانتهاك UNIQUE
const UNIQUE_VIOLATION = [2627, 2601];

export async function register({ email, password }) {
  const passwordHash = await argon2.hash(password); // argon2id بإعدادات افتراضية آمنة
  try {
    await query('INSERT INTO dbo.users (email, password_hash) VALUES (@email, @hash)', {
      email: [sql.NVarChar(254), email],
      hash: [sql.NVarChar(255), passwordHash],
    });
  } catch (err) {
    // يغطي كمان حالة تسجيلين متزامنين بنفس الإيميل
    if (UNIQUE_VIOLATION.includes(err.number)) {
      throw new HttpError(409, 'This email is already registered.');
    }
    throw err;
  }
}

export async function login({ email, password }) {
  const rows = await query(
    'SELECT id, email, password_hash, role FROM dbo.users WHERE email = @email',
    { email: [sql.NVarChar(254), email] },
  );
  const user = rows[0];

  const valid = await argon2.verify(user?.password_hash ?? DUMMY_HASH, password);
  if (!user || !valid) throw new HttpError(401, 'Incorrect email or password.');

  const token = jwt.sign({ role: user.role }, config.JWT_SECRET, {
    algorithm: 'HS256',
    subject: String(user.id),
    issuer: 'library-api',
    expiresIn: config.JWT_EXPIRES_IN,
  });

  return { token, user: { email: user.email } };
}

export async function getProfile(userId) {
  const rows = await query(
    'SELECT email, role, created_at FROM dbo.users WHERE id = @id',
    { id: [sql.UniqueIdentifier, userId] },
  );
  if (!rows[0]) throw new HttpError(404, 'User not found.');
  return rows[0];
}
