import { Link } from 'react-router-dom';
import { Play, Heart, MessageCircle } from 'lucide-react';

export default function PostGrid({ posts }) {
  return (
    <div className="grid">
      {posts.map((p) => (
        <Link key={p._id} to={`/post/${p._id}`} className="tile">
          {p.mediaType === 'video' && <video src={`${p.mediaUrl}#t=0.1`} preload="metadata" muted playsInline />}
          {p.mediaType === 'image' && <img src={p.mediaUrl} alt={p.caption || 'Post'} loading="lazy" />}
          {p.mediaType === 'none' && <p className="tile-text">{p.caption}</p>}
          {p.mediaType === 'video' && <Play className="tile-badge" size={18} fill="currentColor" />}
          <span className="tile-stats">
            <span><Heart size={15} fill="currentColor" /> {p.likesCount}</span>
            <span><MessageCircle size={15} fill="currentColor" /> {p.commentsCount}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
