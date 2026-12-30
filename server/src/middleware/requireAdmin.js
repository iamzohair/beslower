import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const TTL = 2 * 60 * 60 * 1000;
const sign = (value) => createHmac('sha256', process.env.ADMIN_ACCESS_KEY).update(value).digest('base64url');
const same = (a, b) => timingSafeEqual(
  createHash('sha256').update(a).digest(),
  createHash('sha256').update(b).digest(),
);

export const keyMatches = (key) => typeof key === 'string' && same(key, process.env.ADMIN_ACCESS_KEY);
export const issueToken = () => {
  const expires = String(Date.now() + TTL);
  return `${expires}.${sign(expires)}`;
};
export function requireAdmin(req, res, next) {
  const [, token = ''] = (req.headers.authorization || '').split(' ');
  const [expires = '', signature = ''] = token.split('.');
  if (!same(signature, sign(expires)) || !(Number(expires) > Date.now())) {
    return res.status(401).json({ error: 'Session expired. Unlock admin again.' });
  }
  return next();
}
