require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('../db');

async function migrate() {
  const migration = fs.readFileSync(
    path.join(__dirname, 'migrations', '001_initial.sql'),
    'utf8'
  );
  await db.query(migration);

  const phone = String(process.env.SUPER_ADMIN_PHONE || '').trim().replace(/[\s()-]/g, '');
  const password = process.env.SUPER_ADMIN_PASSWORD || '';
  const fullName = String(process.env.SUPER_ADMIN_NAME || 'Super Admin').trim();
  if (phone || password) {
    if (!phone || password.length < 12) {
      throw new Error('Superadmin yaratish uchun SUPER_ADMIN_PHONE va kamida 12 belgili SUPER_ADMIN_PASSWORD ikkalasi ham kerak.');
    }
    const existing = await db.query('SELECT id FROM users WHERE phone = $1 LIMIT 1', [phone]);
    if (existing.rowCount === 0) {
      const passwordHash = await bcrypt.hash(password, 12);
      await db.query(
        'INSERT INTO users (full_name, phone, password_hash, role) VALUES ($1, $2, $3, $4)',
        [fullName || 'Super Admin', phone, passwordHash, 'super_admin']
      );
      console.log('Superadmin hisobi yaratildi. Telefon: ' + phone);
    } else {
      console.log('Bu telefon bilan hisob mavjud; parol o‘zgartirilmadi.');
    }
  } else {
    console.log('Jadvallar tayyor. Superadmin yaratish uchun SUPER_ADMIN_PHONE va SUPER_ADMIN_PASSWORD ni sozlang.');
  }
}

migrate()
  .then(() => db.pool.end())
  .catch(async (error) => {
    console.error('Migration bajarilmadi:', error.message);
    await db.pool.end();
    process.exitCode = 1;
  });
