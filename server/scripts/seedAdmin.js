import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/user.js';
import { hashPassword } from '../src/utils/password.js';

dotenv.config({ path: new URL('../.env', import.meta.url).pathname.replace(/^\//, '') });

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'bharathees16@gmail.com').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Administrator';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/placetrack';

async function seedAdmin() {
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to MongoDB (${MONGO_URI.replace(/:\/\/[^@]*@/, '://***@')})`);

  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      existing.studentId = undefined;
      existing.department = undefined;
      existing.cgpa = undefined;
      existing.passOutYear = undefined;
      await existing.save();
      console.log(`Promoted existing user ${ADMIN_EMAIL} to admin.`);
    } else {
      console.log(`Admin ${ADMIN_EMAIL} already exists — nothing to do.`);
    }
    await mongoose.disconnect();
    return;
  }

  const admin = new User({
    role: 'admin',
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    passwordHash: hashPassword(ADMIN_PASSWORD),
  });
  await admin.save();

  console.log(`Admin created: ${ADMIN_EMAIL}`);
  console.log('Login at /login with role "Administrator".');
  console.log('Change the password after first login (Settings page).');

  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
