import { Router } from 'express';
import { issueToken, keyMatches } from '../middleware/requireAdmin.js';

const router = Router();
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;

router.post('/unlock', (req, res) => {
  const now = Date.now();
  let entry = attempts.get(req.ip);
  if (!entry || entry.reset < now) entry = { count: 0, reset: now + WINDOW };
  if (entry.count >= 5) return res.status(429).json({ error: 'Too many attempts. Wait 15 minutes.' });
  if (!keyMatches(req.body?.key)) {
    attempts.set(req.ip, { ...entry, count: entry.count + 1 });
    return res.status(401).json({ error: 'Wrong key.' });
  }
  attempts.delete(req.ip);
  return res.json({ token: issueToken() });
});

export default router;
