import { Router } from 'express';
import { supabase } from '../config/clients.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();
const fail = (status, message) => Object.assign(new Error(message), { status });
const unwrap = ({ data, error }) => {
  if (error?.code === 'PGRST116') throw fail(404, 'Server not found.');
  if (error?.code === '22P02') throw fail(400, 'Invalid value.');
  if (error) throw error;
  return data;
};
const all = async () => unwrap(await supabase.from('servers').select('*').order('sort_order').order('created_at'));
const setCurrent = async (id) => unwrap(await supabase.rpc('set_current_server', { server_id: id }));

function parse(body = {}) {
  const text = (key, max) => String(body[key] ?? '').trim().slice(0, max);
  const server = { name: text('name', 60), ip: text('ip', 80), region: text('region', 30), mode: text('mode', 30), notes: text('notes', 200) };
  if (!server.name) throw fail(400, 'Name is required.');
  // Strict on purpose: visitors paste this into the game console, where ; would chain commands
  if (!/^[\w.-]{3,}(:\d{1,5})?$/.test(server.ip)) throw fail(400, 'IP must look like host.ro or 1.2.3.4:27015.');
  return server;
}

router.get('/', async (req, res) => res.json(await all()));

router.post('/', requireAdmin, async (req, res) => {
  const list = await all();
  const sort_order = list.length ? Math.max(...list.map((s) => s.sort_order)) + 1 : 0;
  const saved = unwrap(await supabase.from('servers').insert({ ...parse(req.body), sort_order }).select().single());
  if (req.body.is_current_playing === true) await setCurrent(saved.id);
  res.status(201).json(saved);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const current = req.body?.is_current_playing === true;
  const changes = { ...parse(req.body), ...(!current && { is_current_playing: false }) };
  const saved = unwrap(await supabase.from('servers').update(changes).eq('id', req.params.id).select().single());
  if (current) await setCurrent(saved.id);
  res.json(saved);
});

router.post('/:id/current', requireAdmin, async (req, res) => {
  unwrap(await supabase.from('servers').select('id').eq('id', req.params.id).single());
  await setCurrent(req.params.id);
  res.status(204).end();
});

router.post('/:id/move', requireAdmin, async (req, res) => {
  const list = await all();
  const from = list.findIndex((s) => s.id === req.params.id);
  const to = from + (req.body?.direction === 'up' ? -1 : 1);
  if (from < 0) throw fail(404, 'Server not found.');
  if (to >= 0 && to < list.length) {
    [list[from], list[to]] = [list[to], list[from]];
    await Promise.all(list.map(async (s, i) => unwrap(await supabase.from('servers').update({ sort_order: i }).eq('id', s.id))));
  }
  res.status(204).end();
});

router.delete('/:id', requireAdmin, async (req, res) => {
  unwrap(await supabase.from('servers').delete().eq('id', req.params.id));
  res.status(204).end();
});

export default router;
