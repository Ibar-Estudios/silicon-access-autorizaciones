import { useEffect, useState } from 'react';
import { api } from './api.js';

let cache = null;

/** Metadatos de la demo (residente, ventanas de ejemplo, token de la invitación demo). */
export function useMeta() {
  const [meta, setMeta] = useState(cache);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (cache) return;
    let alive = true;
    api
      .meta()
      .then((m) => {
        cache = m;
        if (alive) setMeta(m);
      })
      .catch((e) => alive && setError(e));
    return () => {
      alive = false;
    };
  }, []);
  return { meta, error };
}
