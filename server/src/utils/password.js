import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export function hashPassword(password) {
  return bcrypt.hashSync(password, 12);
}

export function comparePassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

function getSecret() {
  return process.env.JWT_SECRET || 'replace-with-a-secure-secret';
}

export function signToken(userId) {
  return jwt.sign({ userId }, getSecret(), { expiresIn: '7d' });
}
