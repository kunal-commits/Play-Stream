import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/api.js';
import PostCard from '../components/PostCard.jsx';

export default function PostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setPost(null);
    api.get(`/posts/${id}`).then((r) => setPost(r.data.post)).catch((e) => setError(errMsg(e)));
  }, [id]);

  return (
    <div className="column">
      {error && <div className="empty"><h2>{error}</h2></div>}
      {!post && !error && <p className="muted center">Loading post…</p>}
      {post && <PostCard post={post} openComments onDelete={() => navigate(-1)} />}
    </div>
  );
}
