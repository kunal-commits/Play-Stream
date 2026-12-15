import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import api, { errMsg } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import timeAgo from '../utils/timeAgo.js';

export default function CommentSection({ postId, postOwnerId, onCountChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/posts/${postId}/comments`)
      .then((r) => setComments(r.data.comments))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [postId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const { data } = await api.post(`/posts/${postId}/comments`, { text });
      setComments((c) => [data.comment, ...c]);
      setText('');
      setError('');
      onCountChange?.(1);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/comments/${id}`);
      setComments((c) => c.filter((x) => x._id !== id));
      onCountChange?.(-1);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="comments">
      <form className="comment-form" onSubmit={submit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment"
          maxLength={500}
          aria-label="Add a comment"
        />
        <button className="btn-text" disabled={!text.trim()}>Post comment</button>
      </form>
      {error && <p className="form-error">{error}</p>}
      {loading && <p className="muted small">Loading comments…</p>}
      {!loading && comments.length === 0 && <p className="muted small">No comments yet. Start the conversation.</p>}
      <ul>
        {comments.map((c) => {
          const canDelete = c.user._id === user._id || postOwnerId === user._id;
          return (
            <li key={c._id}>
              <Avatar user={c.user} size={30} />
              <div className="comment-body">
                <p>
                  <Link to={`/u/${c.user.username}`} className="strong">{c.user.username}</Link> {c.text}
                </p>
                <span className="muted small">{timeAgo(c.createdAt)}</span>
              </div>
              {canDelete && (
                <button className="icon-btn" onClick={() => remove(c._id)} aria-label="Delete comment">
                  <Trash2 size={15} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
