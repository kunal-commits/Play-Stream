import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api.js';
import Avatar from './Avatar.jsx';
import FollowButton from './FollowButton.jsx';

export default function Suggestions() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/users/suggestions').then((r) => setUsers(r.data.users)).catch(() => {});
  }, []);

  if (!users.length) return null;
  return (
    <section className="suggest">
      <h3>People to follow</h3>
      <ul>
        {users.map((u) => (
          <li key={u._id}>
            <Link to={`/u/${u.username}`} className="post-user">
              <Avatar user={u} size={36} />
              <span>
                <span className="strong">{u.username}</span>
                {u.fullName && <span className="muted small block">{u.fullName}</span>}
              </span>
            </Link>
            <FollowButton userId={u._id} small />
          </li>
        ))}
      </ul>
    </section>
  );
}
