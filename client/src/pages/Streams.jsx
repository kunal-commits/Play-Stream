import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle } from 'lucide-react';
import api from '../api/api.js';
import usePaged from '../utils/usePaged.js';
import VideoPlayer from '../components/VideoPlayer.jsx';
import Avatar from '../components/Avatar.jsx';
import Sentinel from '../components/Sentinel.jsx';

function StreamItem({ post }) {
  const [liked, setLiked] = useState(post.likedByMe);
  const [likes, setLikes] = useState(post.likesCount);

  const like = async () => {
    setLiked(!liked);
    setLikes((n) => n + (liked ? -1 : 1));
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      setLiked(data.liked);
      setLikes(data.likesCount);
    } catch {
      setLiked(liked);
      setLikes((n) => n + (liked ? 1 : -1));
    }
  };

  return (
    <section className="stream">
      <VideoPlayer src={post.mediaUrl} className="video-fill" />
      <div className="stream-info">
        <Link to={`/u/${post.user.username}`} className="post-user">
          <Avatar user={post.user} size={36} />
          <span className="strong">{post.user.username}</span>
        </Link>
        {post.caption && <p>{post.caption}</p>}
      </div>
      <div className="stream-actions">
        <button className={`action stack ${liked ? 'liked' : ''}`} onClick={like} aria-label="Like" aria-pressed={liked}>
          <Heart size={30} fill={liked ? 'currentColor' : 'none'} />
          <span>{likes}</span>
        </button>
        <Link to={`/post/${post._id}`} className="action stack" aria-label="Comments">
          <MessageCircle size={30} />
          <span>{post.commentsCount}</span>
        </Link>
      </div>
    </section>
  );
}

export default function Streams() {
  const { items, hasMore, loading, error, loadMore } = usePaged('/posts/streams');

  return (
    <div className="streams">
      {error && <p className="form-error">{error}</p>}
      {items.map((p) => <StreamItem key={p._id} post={p} />)}
      {loading && <div className="stream stream-empty"><p className="muted">Loading streams…</p></div>}
      {!loading && items.length === 0 && !error && (
        <div className="stream stream-empty">
          <h2>No streams yet</h2>
          <p className="muted">Be the first to post a short video.</p>
          <Link to="/create" className="btn btn-primary">Post a video</Link>
        </div>
      )}
      {hasMore && <Sentinel onVisible={loadMore} />}
    </div>
  );
}
