import { query, sql } from '../db.js';

export async function createMessage({ name, email, phone, subject, message }, userId = null) {
  // الـ token سليم لكن المستخدم ممكن يكون اتحذف: نتأكد إنه موجود قبل الربط بيه
  let ownerId = null;
  if (userId) {
    const rows = await query('SELECT id FROM dbo.users WHERE id = @id', {
      id: [sql.UniqueIdentifier, userId],
    });
    if (rows[0]) ownerId = userId;
  }

  await query(
    `INSERT INTO dbo.contact_messages (user_id, name, email, phone, subject, message)
     VALUES (@userId, @name, @email, @phone, @subject, @message)`,
    {
      userId: [sql.UniqueIdentifier, ownerId],
      name: [sql.NVarChar(100), name],
      email: [sql.NVarChar(254), email],
      phone: [sql.NVarChar(20), phone ?? null],
      subject: [sql.NVarChar(100), subject],
      message: [sql.NVarChar(2000), message],
    },
  );
}
