import { Router } from 'express';
import { issueToken, keyMatches } from '../middleware/requireAdmin.js';

const router = Router();
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;

router.post('/unlock', (req, res) => {
  const now = Date.now();
  const ip = req.headers['x-nf-client-connection-ip'] || req.ip;
  let entry = attempts.get(ip);
  if (!entry || entry.reset < now) entry = { count: 0, reset: now + WINDOW };
  if (entry.count >= 5) return res.status(429).json({ error: 'Too many attempts. Wait 15 minutes.' });
  console.log('DEBUG_UNLOCK:', {
    hasBody: Boolean(req.body),
    bodyType: typeof req.body,
    keyType: typeof req.body?.key,
    keyLen: req.body?.key?.length,
    envExists: Boolean(process.env.ADMIN_ACCESS_KEY),
    envLen: process.env.ADMIN_ACCESS_KEY?.length,
  });
  if (!keyMatches(req.body?.key)) {
    attempts.set(ip, { ...entry, count: entry.count + 1 });
    return res.status(401).json({ error: 'Wrong key.' });
  }
  attempts.delete(ip);
  return res.json({ token: issueToken() });
});

export default router;
