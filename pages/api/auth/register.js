import { getDB } from '../../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username + password required' });
  const db = await getDB();
  const exists = await db.get('SELECT * FROM users WHERE username = ?', username);
  if (exists) return res.status(400).json({ error: 'User exists' });
  const hash = bcrypt.hashSync(password, 10);
  await db.run('INSERT INTO users (username, password_hash) VALUES (?, ?)', username, hash);
  res.json({ ok: true });
}
