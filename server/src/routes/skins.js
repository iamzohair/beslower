import { createHmac } from 'node:crypto';
import { Router } from 'express';
import { cloudinary, folder, supabase } from '../config/clients.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();
const CATEGORIES = ['Pack', 'Rifle', 'Sniper', 'Knife', 'Pistol', 'SMG', 'Other'];
const TAGS = ['', 'Custom', 'Pack', 'New', 'Favorite'];
const PACK = ['v_ak47.mdl', 'v_awp.mdl', 'v_deagle.mdl', 'v_knife.mdl', 'v_m4a1.mdl'];
const imageBase = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
const fail = (status, message) => Object.assign(new Error(message), { status });
const unwrap = ({ data, error }) => {
  if (error?.code === 'PGRST116') throw fail(404, 'Skin not found.');
  if (error?.code === '22P02') throw fail(400, 'Invalid value.');
  if (error) throw error;
  return data;
};

function parse(body = {}) {
  const text = (name, max) => String(body[name] ?? '').trim().slice(0, max);
  const skin = {
    title: text('title', 120),
    model_name: text('model_name', 80),
    weapon_category: body.weapon_category,
    rarity: body.rarity || '',
    description: text('description', 2000),
    download_url: text('download_url', 2000),
    is_featured: body.is_featured === true,
    images: Array.isArray(body.images) ? body.images : [],
  };
  if (!skin.title) throw fail(400, 'Title is required.');
  const pack = skin.weapon_category === 'Pack';
  if (pack) {
    skin.model_name = PACK.join(', ');
    if (skin.images.length !== PACK.length) throw fail(400, 'A pack needs one screenshot for each of its 5 weapons.');
  }
  if (!pack && !/^[\w-]+\.mdl$/i.test(skin.model_name)) throw fail(400, 'Model name must look like v_ak47.mdl.');
  if (!CATEGORIES.includes(skin.weapon_category)) throw fail(400, 'Choose a category.');
  if (!TAGS.includes(skin.rarity)) throw fail(400, 'Choose a listed tag or none.');
  if (!/^https:\/\/\S+$/i.test(skin.download_url)) throw fail(400, 'Download link must start with https://');
  if (skin.images.length > 5 || !skin.images.every((u) => typeof u === 'string' && u.startsWith(imageBase))) {
    throw fail(400, 'Use up to 5 Cloudinary images.');
  }
  return skin;
}

async function destroyImages(urls) {
  const ids = urls
    .map((url) => url.match(/\/upload\/(?:v\d+\/)?(.+)\.\w+$/)?.[1])
    .filter((id) => id?.startsWith(`${folder}/`));
  await Promise.allSettled(ids.map((id) => cloudinary.uploader.destroy(id, { invalidate: true })));
}
const find = async (id) => unwrap(await supabase.from('skins').select('*').eq('id', id).single());

router.get('/', async (req, res) => {
  const { category, search } = req.query;
  let query = supabase.from('skins').select('*')
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (req.query.featured === 'true') query = query.eq('is_featured', true);
  if (CATEGORIES.includes(category)) query = query.eq('weapon_category', category);
  const term = typeof search === 'string' ? search.replace(/[,()"\\%*]/g, '').trim().slice(0, 60) : '';
  if (term) query = query.or(`title.ilike.%${term}%,model_name.ilike.%${term}%`);
  res.json(unwrap(await query));
});

router.get('/counts', async (req, res) => {
  const entries = await Promise.all(['All', ...CATEGORIES].map(async (name) => {
    let query = supabase.from('skins').select('*', { count: 'exact', head: true });
    if (name !== 'All') query = query.eq('weapon_category', name);
    const { count, error } = await query;
    if (error) throw error;
    return [name, count];
  }));
  res.json(Object.fromEntries(entries));
});

router.get('/:id', async (req, res) => res.json(await find(req.params.id)));

const visitorHash = (req) => {
  const ip = String(req.headers['x-nf-client-connection-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  return createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY)
    .update(`${ip}|${req.headers['user-agent'] || ''}`)
    .digest('hex');
};

router.post('/:id/download', async (req, res) => {
  const skin = await find(req.params.id);
  const row = { skin_id: skin.id, visitor_hash: visitorHash(req) };
  const { error } = await supabase.from('skin_downloads').insert(row);
  if (error && error.code !== '23505') throw error;
  if (!error) {
    const counted = await supabase.rpc('increment_skin_downloads', { skin_id: skin.id });
    if (counted.error) {
      await supabase.from('skin_downloads').delete().match(row);
      throw counted.error;
    }
  }
  const { downloads_count } = await find(skin.id);
  res.json({ downloads_count });
});

router.post('/', requireAdmin, async (req, res) => {
  res.status(201).json(unwrap(await supabase.from('skins').insert(parse(req.body)).select().single()));
});

router.put('/:id', requireAdmin, async (req, res) => {
  const skin = parse(req.body);
  const old = await find(req.params.id);
  const saved = unwrap(await supabase.from('skins').update(skin).eq('id', old.id).select().single());
  await destroyImages((old.images || []).filter((url) => !skin.images.includes(url)));
  res.json(saved);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const old = await find(req.params.id);
  unwrap(await supabase.from('skins').delete().eq('id', old.id));
  await destroyImages(old.images || []);
  res.status(204).end();
});

export default router;
