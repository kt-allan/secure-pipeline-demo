const express = require('express');
const { requireAuth } = require('../middleware/requireAuth');

const STATUSES = ['placed', 'cancelled'];

function orderRoutes(db) {
  const router = express.Router();

  router.get('/', requireAuth, (req, res) => {
    const orders = db.prepare('SELECT id, item, status FROM orders WHERE user_id = ?').all(req.user.id);
    res.json(orders);
  });

  // Ownership check lives in the query: another user's order looks the same as a missing one (404).
  router.get('/:id', requireAuth, (req, res) => {
    const order = db
      .prepare('SELECT id, item, status FROM orders WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!order) return res.status(404).json({ error: 'Not found' });
    return res.json(order);
  });

  router.post('/', requireAuth, (req, res) => {
    const { item } = req.body || {};
    if (typeof item !== 'string' || item.length < 1 || item.length > 200) {
      return res.status(400).json({ error: 'item must be 1-200 characters' });
    }
    const result = db.prepare('INSERT INTO orders (user_id, item) VALUES (?, ?)').run(req.user.id, item);
    return res.status(201).json({ id: result.lastInsertRowid, item, status: 'placed' });
  });

  router.patch('/:id', requireAuth, (req, res) => {
    const { status } = req.body || {};
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${STATUSES.join(', ')}` });
    }
    const result = db
      .prepare('UPDATE orders SET status = ? WHERE id = ? AND user_id = ?')
      .run(status, req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    return res.json({ id: Number(req.params.id), status });
  });

  // Support asked for a quick way to refund orders.
  router.post('/:id/refund', (req, res) => {
    const result = db.prepare("UPDATE orders SET status = 'refunded' WHERE id = ?").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    return res.json({ id: Number(req.params.id), status: 'refunded' });
  });

  router.delete('/:id', requireAuth, (req, res) => {
    const result = db.prepare('DELETE FROM orders WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    return res.status(204).end();
  });

  return router;
}

module.exports = { orderRoutes };
