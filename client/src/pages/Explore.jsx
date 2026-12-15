import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../api/api.js';
import usePaged from '../utils/usePaged.js';
import PostGrid from '../components/PostGrid.jsx';
import Avatar from '../components/Avatar.jsx';
import Sentinel from '../components/Sentinel.jsx';

export default function Explore() {
  const [q, setQ] = useState('');
  const [users, setUsers] = useState([]);
  const { items, hasMore, loading, error, loadMore } = usePaged('/posts/explore');

  useEffect(() => {
    if (!q.trim()) {
      setUsers([]);
      return;
    }
    const t = setTimeout(() => {
      api.get('/users/search', { params: { q } }).then((r) => setUsers(r.data.users)).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="column">
      <h1 className="page-title">Explore</h1>
      <div className="search">
        <Search size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people" aria-label="Search people" />
      </div>

      {q.trim() ? (
        <ul className="user-list">
          {users.map((u) => (
            <li key={u._id}>
              <Link to={`/u/${u.username}`} className="post-user">
                <Avatar user={u} size={44} />
                <span>
                  <span className="strong">{u.username}</span>
                  {u.fullName && <span className="muted small block">{u.fullName}</span>}
                </span>
              </Link>
            </li>
          ))}
          {users.length === 0 && <p className="muted">No people found for “{q}”.</p>}
        </ul>
      ) : (
        <>
          {error && <p className="form-error">{error}</p>}
          <PostGrid posts={items} />
          {loading && <p className="muted center">Loading…</p>}
          {!loading && items.length === 0 && !error && <p className="muted center">No photos or videos yet.</p>}
          {hasMore && <Sentinel onVisible={loadMore} />}
        </>
      )}
    </div>
  );
}
