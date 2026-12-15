import { useState } from 'react';
import api from '../api/api.js';

export default function FollowButton({ userId, initial = false, onChange, small = false }) {
  const [following, setFollowing] = useState(initial);
  const [busy, setBusy] = useState(false);

  const click = async () => {
    setBusy(true);
    try {
      const { data } = await api.post(`/users/${userId}/follow`);
      setFollowing(data.following);
      onChange?.(data);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      className={`btn ${following ? 'btn-ghost' : 'btn-primary'} ${small ? 'btn-sm' : ''}`}
      onClick={click}
      disabled={busy}
    >
      {following ? 'Following' : 'Follow'}
    </button>
  );
}
