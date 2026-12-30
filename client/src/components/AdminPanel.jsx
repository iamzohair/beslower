import { useState } from 'react';
import { motion } from 'framer-motion';
import { api, CATEGORIES, TAGS, PACK } from '../lib/api.js';
import useAdminList from '../lib/useAdminList.js';
import LoadState from './LoadState.jsx';
import ServerManager from './ServerManager.jsx';
import PackUploader from './PackUploader.jsx';
import ImageUploader from './ImageUploader.jsx';

const EMPTY = { title: '', model_name: '', weapon_category: 'Rifle', rarity: '', description: '', download_url: '', is_featured: false };

function Unlock({ onToken, navigate }) {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { onToken((await api('/admin/unlock', { method: 'POST', body: { key } })).token); }
    catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center px-4 pb-10 pt-24">
      <motion.form initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} onSubmit={submit} className="glass w-full max-w-sm space-y-4 p-8">
        <h1 className="text-gradient text-2xl font-semibold">Admin unlock</h1>
        <input type="password" autoFocus required value={key} onChange={(e) => setKey(e.target.value)} aria-label="Admin key" placeholder="Admin key" className="field" />
        {error && <p role="alert" className="text-sm text-berry">{error}</p>}
        <button disabled={busy} className="btn-pink w-full justify-center">{busy ? 'Unlocking…' : 'Unlock'}</button>
        <button type="button" onClick={() => navigate('/')} className="w-full text-sm text-soft">Back to skins</button>
      </motion.form>
    </div>
  );
}

export default function AdminPanel({ navigate }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('beslower_admin'));
  const { data, error, reload } = useAdminList('/skins', token);
  const skins = data || [];
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [items, setItems] = useState([]);
  const [slots, setSlots] = useState(() => PACK.map(() => null));
  const [tab, setTab] = useState('skins');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const session = (value) => {
    if (value) sessionStorage.setItem('beslower_admin', value);
    else sessionStorage.removeItem('beslower_admin');
    setToken(value);
  };
  if (!token) return <Unlock onToken={session} navigate={navigate} />;

  const reset = () => {
    [...items, ...slots].forEach((i) => i?.file && URL.revokeObjectURL(i.url));
    setForm(EMPTY); setEditing(null); setItems([]); setSlots(PACK.map(() => null));
  };
  const edit = (skin) => {
    reset();
    setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, skin[k] ?? EMPTY[k]])));
    if (!TAGS.includes(skin.rarity)) setForm((f) => ({ ...f, rarity: '' }));
    setEditing(skin.id);
    const saved = (skin.images || []).map((url) => ({ url }));
    if (skin.weapon_category === 'Pack') setSlots(PACK.map((_, i) => saved[i] || null));
    else setItems(saved);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const failed = (e) => { if (e.status === 401) session(null); setMessage(e.message); };

  const save = async (e) => {
    e.preventDefault();
    const pack = form.weapon_category === 'Pack';
    const shots = pack ? slots : items;
    if (pack && !slots.every(Boolean)) { setMessage('Add a screenshot for all 5 weapons.'); return; }
    setBusy(true); setMessage('');
    let uploaded = [];
    try {
      for (const item of shots.filter((i) => i.file)) {
        const data = new FormData();
        data.append('images', item.file);
        uploaded.push(...(await api('/uploads', { method: 'POST', body: data, token })).images);
      }
      let next = 0;
      const images = shots.map((i) => (i.file ? uploaded[next++].url : i.url));
      await api(editing ? `/skins/${editing}` : '/skins', { method: editing ? 'PUT' : 'POST', body: { ...form, images }, token });
      reset(); setMessage('Skin saved.'); await reload();
    } catch (err) {
      await Promise.allSettled(uploaded.map(({ publicId }) => api('/uploads', { method: 'DELETE', body: { publicId }, token })));
      failed(err);
    } finally { setBusy(false); }
  };
  const remove = async (skin) => {
    if (!window.confirm(`Delete “${skin.title}”? This can’t be undone.`)) return;
    try {
      await api(`/skins/${skin.id}`, { method: 'DELETE', token });
      if (editing === skin.id) reset();
      setMessage('Skin deleted.'); await reload();
    } catch (err) { failed(err); }
  };

  const bind = (name) => ({ value: form[name], 'aria-label': name.replace('_', ' '), className: 'field', onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 pb-10 pt-28 md:pt-20">
      <div className="flex items-center justify-between">
        <h1 className="text-gradient text-3xl font-semibold">Admin console</h1>
        <button onClick={() => session(null)} className="text-sm text-soft">Lock</button>
      </div>
      <div className="flex gap-6 border-b border-pink/30">
        {['skins', 'servers'].map((name) => (
          <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)} className={`border-b-2 pb-2 text-sm capitalize ${tab === name ? 'border-pink font-semibold text-berry' : 'border-transparent text-soft'}`}>{name}</button>
        ))}
      </div>
      {tab === 'servers' ? <ServerManager token={token} onError={failed} /> : (
      <>
      <LoadState data={data} error={error} onRetry={reload} label="skins" />
      <div className="grid grid-cols-2 gap-4">
        {[['Total skins', skins.length], ['Total downloads', skins.reduce((n, s) => n + s.downloads_count, 0)]].map(([label, value]) => (
          <div key={label} className="glass p-5"><p className="text-sm text-soft">{label}</p><p className="text-3xl font-semibold">{data ? value : '…'}</p></div>
        ))}
      </div>
      <form onSubmit={save} className="glass grid gap-3 p-5 sm:grid-cols-2">
        <h2 className="text-xl font-semibold sm:col-span-2">{editing ? 'Edit skin' : 'Add skin'}</h2>
        <input {...bind('title')} required placeholder="AK-47 | Velvet Rose" />
        {form.weapon_category === 'Pack'
          ? <input readOnly value={PACK.map((n) => `${n}.mdl`).join(', ')} aria-label="Models in pack" className="field font-mono" />
          : <input {...bind('model_name')} required placeholder="v_ak47.mdl" />}
        <select {...bind('weapon_category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select {...bind('rarity')} aria-label="tag"><option value="">No tag (optional)</option>{TAGS.map((t) => <option key={t}>{t}</option>)}</select>
        <input {...bind('download_url')} required type="url" placeholder="https://mediafire.com/…" />
        <textarea {...bind('description')} rows={3} placeholder="Description" className="field sm:col-span-2" />
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured (shows on the Home page)</label>
        <div className="sm:col-span-2">{form.weapon_category === 'Pack'
          ? <PackUploader slots={slots} setSlots={setSlots} onError={setMessage} />
          : <ImageUploader items={items} setItems={setItems} onError={setMessage} />}</div>
        <div className="flex gap-3 sm:col-span-2">
          <button disabled={busy} className="btn-pink">{busy ? 'Saving…' : 'Save skin'}</button>
          {editing && <button type="button" disabled={busy} onClick={reset} className="text-sm text-soft">Cancel edit</button>}
        </div>
      </form>
      {message && <p role="status" className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl bg-blush p-4 text-center text-sm">{message}</p>}
      <ul className="glass divide-y divide-pink/10 px-5">
        {skins.map((skin) => (
          <li key={skin.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1"><p className="truncate">{skin.title}</p><p className="font-mono text-xs text-soft">{skin.weapon_category === 'Pack' ? 'Pack' : skin.model_name}, {skin.downloads_count} downloads{skin.is_featured && ', featured'}</p></div>
            <button disabled={busy} onClick={() => edit(skin)} className="text-sm text-berry">Edit</button>
            <button disabled={busy} onClick={() => remove(skin)} className="text-sm text-soft">Delete</button>
          </li>
        ))}
        {data && !skins.length && <li className="py-4 text-sm text-soft">No skins yet. Add the first one with the form.</li>}
      </ul>
      </>
      )}
    </div>
  );
}
