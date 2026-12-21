import { createApp } from './app.js';
import { config } from './config.js';
import { closePool, getPool } from './db.js';

// نتأكد من الاتصال بقاعدة البيانات قبل ما نستقبل أي طلب، ولو فشل نوقف برسالة واضحة
try {
  await getPool();
  console.log('Connected to SQL Server.');
} catch (err) {
  console.error('Could not connect to SQL Server:', err.message);
  process.exit(1);
}

const server = createApp().listen(config.PORT, () => {
  console.log(`API listening on http://localhost:${config.PORT}`);
});

// إغلاق نظيف: نوقف استقبال طلبات جديدة ثم نقفل اتصالات DB (يمنع تسريب الموارد)
async function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
