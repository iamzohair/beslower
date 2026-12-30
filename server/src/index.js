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
app.use(express.json({ limit: '50kb' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/uploads', uploads);
app.use('/api/admin', admin);
app.use('/api/skins', skins);
app.use('/api/settings', settings);
app.use('/api/servers', servers);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: 'Up to 5 images, 5 MB each.' });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ error: status >= 500 ? 'Server error. Try again.' : error.message });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`beslower API on port ${port}`));
