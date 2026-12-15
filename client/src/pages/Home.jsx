import { Link } from 'react-router-dom';
import usePaged from '../utils/usePaged.js';
import PostCard from '../components/PostCard.jsx';
import Sentinel from '../components/Sentinel.jsx';

export default function Home() {
  const { items, setItems, hasMore, loading, error, loadMore } = usePaged('/posts/feed');

  return (
    <div className="column">
      <h1 className="page-title">Home</h1>
      {error && <p className="form-error">{error}</p>}
      {items.map((p) => (
        <PostCard key={p._id} post={p} onDelete={(id) => setItems((l) => l.filter((x) => x._id !== id))} />
      ))}
      {loading && <p className="muted center">Loading posts…</p>}
      {!loading && items.length === 0 && !error && (
        <div className="empty">
          <h2>Nothing here yet</h2>
          <p className="muted">Follow people from Explore, or share your first post.</p>
          <Link to="/create" className="btn btn-primary">Create a post</Link>
        </div>
      )}
      {!loading && !hasMore && items.length > 0 && <p className="muted center small">You're all caught up.</p>}
      {hasMore && <Sentinel onVisible={loadMore} />}
    </div>
  );
}
