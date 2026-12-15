import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errMsg } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import usePaged from '../utils/usePaged.js';
import Avatar from '../components/Avatar.jsx';
import FollowButton from '../components/FollowButton.jsx';
import PostGrid from '../components/PostGrid.jsx';
import Sentinel from '../components/Sentinel.jsx';

function EditProfile({ profile, onClose, onSaved }) {
  const { setUser } = useAuth();
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('fullName', fullName);
    data.append('bio', bio);
    if (avatar) data.append('avatar', avatar);
    setBusy(true);
    try {
      const res = await api.put('/users/me', data);
      setUser(res.data.user);
      onSaved(res.data.user);
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h2>Edit profile</h2>
        <label>
          Profile photo
          <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files[0])} />
        </label>
        <label>
          Full name
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={50} />
        </label>
        <label>
          Bio
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} rows={3} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="row">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </div>
  );
}

export default function Profile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const { items, hasMore, loading, loadMore } = usePaged(`/posts/user/${username}`);

  useEffect(() => {
    setProfile(null);
    setError('');
    api.get(`/users/${username}`).then((r) => setProfile(r.data.user)).catch((e) => setError(errMsg(e)));
  }, [username]);

  if (error) return <div className="column"><div className="empty"><h2>{error}</h2></div></div>;
  if (!profile) return <div className="column"><p className="muted center">Loading profile…</p></div>;

  return (
    <div className="column">
      <header className="profile-head">
        <Avatar user={profile} size={96} />
        <div className="profile-info">
          <div className="row wrap">
            <h1>{profile.username}</h1>
            {profile.isMe ? (
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit profile</button>
            ) : (
              <FollowButton
                userId={profile._id}
                initial={profile.isFollowing}
                onChange={(d) => setProfile((p) => ({ ...p, followersCount: d.followersCount }))}
              />
            )}
          </div>
          <ul className="stats">
            <li><strong>{profile.postsCount}</strong> posts</li>
            <li><strong>{profile.followersCount}</strong> followers</li>
            <li><strong>{profile.followingCount}</strong> following</li>
          </ul>
          {profile.fullName && <p className="strong">{profile.fullName}</p>}
          {profile.bio && <p className="bio">{profile.bio}</p>}
        </div>
      </header>

      <PostGrid posts={items} />
      {!loading && items.length === 0 && (
        <p className="muted center">{profile.isMe ? 'You haven’t posted yet.' : 'No posts yet.'}</p>
      )}
      {hasMore && <Sentinel onVisible={loadMore} />}

      {editing && (
        <EditProfile
          profile={profile}
          onClose={() => setEditing(false)}
          onSaved={(u) => {
            setProfile((p) => ({ ...p, fullName: u.fullName, bio: u.bio, avatar: u.avatar }));
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}
