// Test fixture for express-missing-authorization. Run: semgrep --test semgrep-rules/
// `ruleid:` marks a line the rule must flag; `ok:` marks a line it must not.
const express = require('express');
const axios = require('axios');
const { requireAuth } = require('./middleware/requireAuth');

const app = express();
const router = express.Router();
const adminRouter = express.Router();

// ruleid: express-missing-authorization
app.post('/orders', (req, res) => res.json({}));

// ruleid: express-missing-authorization
router.delete('/:id', (req, res) => res.status(204).end());

// ruleid: express-missing-authorization
adminRouter.patch('/users/:id', validateBody, (req, res) => res.json({}));

// ruleid: express-missing-authorization
router.put('/:id', async function update(req, res) {
  res.json({});
});

// ok: express-missing-authorization
app.post('/orders', requireAuth, (req, res) => res.json({}));

// ok: express-missing-authorization
router.delete('/:id', rateLimit, requireAuth, (req, res) => res.status(204).end());

// ok: express-missing-authorization
router.patch('/:id', requireAuth({ role: 'admin' }), (req, res) => res.json({}));

// Reads are out of scope for this rule.
// ok: express-missing-authorization
router.get('/:id', (req, res) => res.json({}));

// HTTP clients are not route definitions.
// ok: express-missing-authorization
axios.post('/api/orders', { item: 'book' });

// Public by design, with a documented reason.
// nosemgrep: express-missing-authorization -- public: account creation
router.post('/register', (req, res) => res.json({}));

function validateBody(req, res, next) { next(); }
function rateLimit(req, res, next) { next(); }
