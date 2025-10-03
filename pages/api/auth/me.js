import { verifyToken } from '../../../lib/auth';
import { getDB } from '../../../lib/db';

export default async function handler(req, res) {
  const auth = req.headers.authorization || '';
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Unauthorized' });
  const payload = verifyToken(parts[1]);
  if (!payload) return res.status(401).json({ error: 'Invalid token' });
  const db = await getDB();
  const user = await db.get('SELECT id, username FROM users WHERE id = ?', payload.id);
  res.json({ user });
}
