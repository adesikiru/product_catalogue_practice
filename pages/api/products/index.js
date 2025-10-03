import { getDB } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export default async function handler(req, res) {
  const auth = req.headers.authorization || '';
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Unauthorized' });
  const payload = verifyToken(parts[1]);
  if (!payload) return res.status(401).json({ error: 'Invalid token' });

  const db = await getDB();

  if (req.method === 'POST') {
    const { name, description = '', price = 0 } = req.body || {};
    if (!name) return res.status(400).json({ error: 'Product name required' });
    const info = await db.run('INSERT INTO products (name, description, price) VALUES (?, ?, ?)', name, description, price);
    const product = await db.get('SELECT * FROM products WHERE id = ?', info.lastID);
    return res.status(201).json(product);
  }

  if (req.method === 'GET') {
    const { name, q, page = 1, pageSize = 100 } = req.query;
    const where = [];
    const params = [];
    if (name) { where.push('LOWER(name) LIKE ?'); params.push('%' + name.toLowerCase() + '%'); }
    if (q) { where.push('LOWER(description) LIKE ?'); params.push('%' + q.toLowerCase() + '%'); }
    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const offset = (Number(page) - 1) * Number(pageSize);
    const rows = await db.all(`SELECT * FROM products ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`, ...params, Number(pageSize), offset);
    return res.status(200).json(rows);
  }

  res.status(405).end();
}
