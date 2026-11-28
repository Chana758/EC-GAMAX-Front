import { useCallback, useEffect, useState } from 'react';

// Loads a paged admin list again whenever the filters change.
// fetcher(params) -> { data, meta }. Returns rows (editable), meta, loading, error, reload.
export default function useAdminList(fetcher, params) {
  const [state, setState] = useState({ key: null, rows: [], meta: null, error: null });
  const [reload, setReload] = useState(0);
  const key = JSON.stringify(params) + ':' + reload;

  useEffect(() => {
    let alive = true;
    fetcher(params)
      .then((res) => alive && setState({ key, rows: res.data, meta: res.meta, error: null }))
      .catch((err) => alive && setState({ key, rows: [], meta: null, error: err }));
    return () => { alive = false; };
    // params is compared through `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, fetcher]);

  const setRows = useCallback((update) => setState((s) => ({ ...s, rows: typeof update === 'function' ? update(s.rows) : update })), []);

  return {
    rows: state.rows,
    meta: state.meta,
    error: state.error,
    loading: state.key !== key,
    setRows,
    reload: () => setReload((n) => n + 1),
  };
}
