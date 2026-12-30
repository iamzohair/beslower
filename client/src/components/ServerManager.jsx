import { useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowDown, ArrowUp, Copy } from 'lucide-react';
import { api } from '../lib/api.js';
import useAdminList from '../lib/useAdminList.js';
import LoadState from './LoadState.jsx';
import { copyText } from '../lib/copy.js';

const EMPTY = { name: '', ip: '', region: '', mode: '', notes: '', is_current_playing: false };

export default function ServerManager({ token, onError }) {
  const { data, setData: setServers, error, reload: load } = useAdminList('/servers', token);
  const servers = data || [];
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const reset = () => { setForm(EMPTY); setEditing(null); };
  // Shows the change at once, then confirms with the server or rolls back
  const run = async (next, request, message) => {
    const before = servers;
    setBusy(true);
    if (next) setServers(next);
    try {
      await request();
      toast.success(message);
      await load();
      return true;
    } catch (e) {
      setServers(before);
      toast.error(e.message);
      if (e.status === 401) onError(e);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.ip.trim()) { toast.error('Name and IP are required.'); return; }
    const ok = await run(null, () => api(editing ? `/servers/${editing}` : '/servers', { method: editing ? 'PUT' : 'POST', body: form, token }), 'Server saved.');
    if (ok) reset();
  };
  const current = (server) => run(
    servers.map((s) => ({ ...s, is_current_playing: s.id === server.id })),
    () => api(`/servers/${server.id}/current`, { method: 'POST', token }), `${server.name} is now in the Hero.`,
  );
  const move = (i, step) => {
    const next = [...servers];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    run(next, () => api(`/servers/${servers[i].id}/move`, { method: 'POST', body: { direction: step < 0 ? 'up' : 'down' }, token }), 'Order updated.');
  };
  const remove = async (server) => {
    if (!window.confirm(`Delete “${server.name}”?`)) return;
    const ok = await run(servers.filter((s) => s.id !== server.id), () => api(`/servers/${server.id}`, { method: 'DELETE', token }), 'Server deleted.');
    if (ok && editing === server.id) reset();
  };
  const field = (key, placeholder, required) => (
    <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} aria-label={key} required={required} className="field" />
  );

  return (
    <>
      <form onSubmit={save} className="glass grid gap-3 p-5 sm:grid-cols-2">
        <h2 className="text-xl font-semibold sm:col-span-2">{editing ? 'Edit server' : 'Add server'}</h2>
        {field('name', 'Server name', true)}
        {field('ip', 'IP or host:port', true)}
        {field('region', 'Region (optional)')}
        {field('mode', 'Mode (optional)')}
        <div className="sm:col-span-2">{field('notes', 'Notes (optional)')}</div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={form.is_current_playing} onChange={(e) => setForm({ ...form, is_current_playing: e.target.checked })} /> Currently playing (shows in the Hero)</label>
        <div className="flex gap-3 sm:col-span-2">
          <button disabled={busy} className="btn-pink">{busy ? 'Saving…' : 'Save server'}</button>
          {editing && <button type="button" onClick={reset} className="text-sm text-soft">Cancel edit</button>}
        </div>
      </form>
      <LoadState data={data} error={error} onRetry={load} label="servers" />
      <ul className="glass divide-y divide-pink/20 px-5">
        {servers.map((s, i) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <div className="min-w-0 flex-1 basis-40"><p className="truncate font-semibold">{s.name}</p><p className="break-all font-mono text-xs text-soft">{s.ip}</p></div>
            <button disabled={busy || s.is_current_playing} onClick={() => current(s)} className="text-berry disabled:font-semibold">{s.is_current_playing ? '● Current' : 'Set as Hero'}</button>
            <button onClick={() => copyText(s.ip)} aria-label={`Copy IP of ${s.name}`}><Copy size={16} /></button>
            <button disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label="Move up" className="disabled:opacity-30"><ArrowUp size={16} /></button>
            <button disabled={busy || i === servers.length - 1} onClick={() => move(i, 1)} aria-label="Move down" className="disabled:opacity-30"><ArrowDown size={16} /></button>
            <button disabled={busy} onClick={() => { setEditing(s.id); setForm({ ...EMPTY, ...s }); }} className="text-berry">Edit</button>
            <button disabled={busy} onClick={() => remove(s)} className="text-soft">Delete</button>
          </li>
        ))}
        {data && !servers.length && <li className="py-4 text-soft">No servers yet. Add the first one above.</li>}
      </ul>
    </>
  );
}
