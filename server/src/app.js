import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import uploads from './routes/uploads.js';
import admin from './routes/admin.js';
import servers from './routes/servers.js';
import settings from './routes/settings.js';
import skins from './routes/skins.js';

const app = express();
app.set('trust proxy', 1);
const origins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173').split(',').map((o) => o.trim());

app.use(cors({ origin: origins }));
// serverless-http can hand the body over as a raw Buffer, which express.json() then skips
app.use((req, res, next) => {
  if (!Buffer.isBuffer(req.body) || !req.is('application/json')) return next();
  if (req.body.length > 50 * 1024) return res.status(413).json({ error: 'Request is too large.' });
  try {
    req.body = JSON.parse(req.body.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Invalid JSON.' });
  }
  return next();
});
app.use(express.json({ limit: '50kb' }));
// Change the build label to confirm that a new deploy is really the one being served
app.get('/api/health', (req, res) => res.json({ ok: true, build: 'unlock-fix-2' }));
app.use('/api/uploads', uploads);
app.use('/api/admin', admin);
app.use('/api/skins', skins);
app.use('/api/settings', settings);
app.use('/api/servers', servers);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: 'Up to 5 images, 4 MB each.' });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ error: status >= 500 ? 'Server error. Try again.' : error.message });
});

export default app;