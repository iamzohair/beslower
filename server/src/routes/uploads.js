import { Router } from 'express';
import multer from 'multer';
import { cloudinary, folder } from '../config/clients.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();
const types = ['image/jpeg', 'image/png', 'image/webp'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, done) => {
    if (types.includes(file.mimetype)) return done(null, true);
    return done(Object.assign(new Error('Use JPG, PNG or WebP images.'), { status: 415 }));
  },
});

const send = (file) => new Promise((resolve, reject) => {
  cloudinary.uploader
    .upload_stream(
      { folder, resource_type: 'image', allowed_formats: ['jpg', 'png', 'webp'] },
      (error, result) => (error ? reject(error) : resolve(result)),
    )
    .end(file.buffer);
});

router.use(requireAdmin);

router.post('/', upload.array('images', 5), async (req, res) => {
  if (!req.files?.length) return res.status(400).json({ error: 'Choose at least one image.' });

  const results = await Promise.allSettled(req.files.map(send));
  const done = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  if (done.length !== results.length) {
    await Promise.allSettled(done.map((image) => cloudinary.uploader.destroy(image.public_id)));
    return res.status(502).json({ error: 'Upload failed. Try again.' });
  }
  return res.status(201).json({
    images: done.map((image) => ({ url: image.secure_url, publicId: image.public_id })),
  });
});

router.delete('/', async (req, res) => {
  const publicId = req.body?.publicId;
  if (typeof publicId !== 'string' || !publicId.startsWith(`${folder}/`)) {
    return res.status(400).json({ error: 'Invalid image ID.' });
  }
  const { result } = await cloudinary.uploader.destroy(publicId, { invalidate: true });
  if (result !== 'ok' && result !== 'not found') {
    return res.status(502).json({ error: 'Could not delete the image.' });
  }
  return res.status(204).end();
});

export default router;
