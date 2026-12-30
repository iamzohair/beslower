import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export default function ServerSettings({ token, onError }) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  useEffect(() => { api('/settings').then((d) => setName(d.server_address)).catch(onError); }, []);

  const save = async (e) => {
    e.preventDefault();
    setNote('Saving…');
    try {
      const data = await api('/settings', { method: 'PUT', body: { server_address: name }, token });
      setName(data.server_address);
      setNote('Server name saved.');
    } catch (err) {
      setNote('');
      onError(err);
    }
  };
  return (
    <form onSubmit={save} className="glass flex flex-wrap items-end gap-3 p-5">
      <label className="min-w-0 flex-1 text-sm text-soft">
        Server Settings: server name
        <input required value={name} onChange={(e) => { setName(e.target.value); setNote(''); }} className="field mt-1 font-mono" />
      </label>
      <button className="btn-pink">Save name</button>
      <p role="status" className="w-full text-sm text-berry">{note}</p>
    </form>
  );
}
