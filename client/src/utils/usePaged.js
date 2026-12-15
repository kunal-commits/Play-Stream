import { useCallback, useEffect, useRef, useState } from 'react';
import api, { errMsg } from '../api/api.js';

// Loads a paginated list of posts from `url` (?page=1,2,3...).
export default function usePaged(url) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reqRef = useRef(0);
  const loadingRef = useRef(false);

  const load = useCallback(
    async (p) => {
      const id = ++reqRef.current;
      loadingRef.current = true;
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(url, { params: { page: p } });
        if (id !== reqRef.current) return;
        setItems((prev) => (p === 1 ? data.posts : [...prev, ...data.posts]));
        setHasMore(data.hasMore);
        setPage(p);
      } catch (e) {
        if (id === reqRef.current) setError(errMsg(e));
      } finally {
        if (id === reqRef.current) {
          loadingRef.current = false;
          setLoading(false);
        }
      }
    },
    [url]
  );

  useEffect(() => {
    setItems([]);
    setHasMore(true);
    load(1);
  }, [load]);

  const loadMore = useCallback(() => {
    if (hasMore && !loadingRef.current) load(page + 1);
  }, [hasMore, page, load]);

  return { items, setItems, hasMore, loading, error, loadMore };
}
