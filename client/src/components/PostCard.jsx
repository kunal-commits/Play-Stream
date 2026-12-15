import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import api, { errMsg } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import VideoPlayer from './VideoPlayer.jsx';
import CommentSection from './CommentSection.jsx';
import timeAgo from '../utils/timeAgo.js';

export default function PostCard({ post, onDelete, openComments = false }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likes, setLikes] = useState(post.likesCount);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount);
  const [showComments, setShowComments] = useState(openComments);
  const [error, setError] = useState('');
  const isOwner = post.user._id === user._id;

  const toggleLike = async () => {
    // Update the heart immediately, then reconcile with the server.
    setLiked(!liked);
    setLikes((n) => n + (liked ? -1 : 1));
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      setLiked(data.liked);
      setLikes(data.likesCount);
    } catch (e) {
      setLiked(liked);
      setLikes((n) => n + (liked ? 1 : -1));
      setError(errMsg(e));
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this post? This can’t be undone.')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <article className="post">
      <header className="post-head">
        <Link to={`/u/${post.user.username}`} className="post-user">
          <Avatar user={post.user} size={38} />
          <span>
            <span className="strong">{post.user.username}</span>
            <span className="muted small block">{timeAgo(post.createdAt)}</span>
          </span>
        </Link>
        {isOwner && (
          <button className="icon-btn" onClick={remove} aria-label="Delete post">
            <Trash2 size={18} />
          </button>
        )}
      </header>

      {post.mediaType === 'video' && <VideoPlayer src={post.mediaUrl} />}
      {post.mediaType === 'image' && <img className="post-img" src={post.mediaUrl} alt={post.caption || 'Post'} loading="lazy" />}

      <div className="post-actions">
        <button className={`action ${liked ? 'liked' : ''}`} onClick={toggleLike} aria-pressed={liked}>
          <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
          <span>{likes}</span>
        </button>
        <button className="action" onClick={() => setShowComments((s) => !s)}>
          <MessageCircle size={22} />
          <span>{commentsCount}</span>
        </button>
      </div>

      {post.caption && (
        <p className={`post-caption ${post.mediaType === 'none' ? 'post-text' : ''}`}>
          {post.mediaType !== 'none' && <Link to={`/u/${post.user.username}`} className="strong">{post.user.username} </Link>}
          {post.caption}
        </p>
      )}
      {error && <p className="form-error">{error}</p>}
      {showComments && (
        <CommentSection
          postId={post._id}
          postOwnerId={post.user._id}
          onCountChange={(d) => setCommentsCount((n) => Math.max(0, n + d))}
        />
      )}
    </article>
  );
}
