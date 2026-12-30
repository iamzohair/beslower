import { Router } from 'express';
import { supabase } from '../config/clients.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();

router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('site_settings').select('value').eq('key', 'server_address').maybeSingle();
  if (error) throw error;
  res.json({ server_address: data?.value || 'ADDICTED.OLD-GAMING.RO' });
});

router.put('/', requireAdmin, async (req, res) => {
  const value = String(req.body?.server_address ?? '').trim();
  if (!/^[\w.:-]{3,80}$/.test(value)) {
    return res.status(400).json({ error: 'Use letters, numbers, dots, dashes or a port, like NAME.RO:27015.' });
  }
  const { error } = await supabase.from('site_settings').upsert({ key: 'server_address', value }, { onConflict: 'key' });
  if (error) throw error;
  return res.json({ server_address: value });
});

export default router;
