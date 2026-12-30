import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';

// Loads a list once an admin token exists. data stays null until the first successful response.
export default function useAdminList(path, token) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const id = ++latest.current;
    setError('');
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const result = await api(path);
        if (id === latest.current) setData(result);
        return;
      } catch (e) {
        if (id !== latest.current) return;
        // Retry once if the API was unreachable or failed on its side
        if (attempt === 0 && (!e.status || e.status >= 500)) {
          await new Promise((resolve) => setTimeout(resolve, 800));
          if (id !== latest.current) return;
        } else {
          setError(e.status ? e.message : 'Can’t reach the API server.');
          return;
        }
      }
    }
  }, [path]);

  useEffect(() => {
    if (token) reload();
    else { setData(null); setError(''); }
    return () => { latest.current += 1; };
  }, [token, reload]);

  return { data, setData, error, reload };
}
