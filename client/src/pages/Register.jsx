import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/api.js';
import Logo from '../components/Logo.jsx';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-art" aria-hidden="true">
        <div className="reel r1" />
        <div className="reel r2" />
        <div className="reel r3" />
      </div>
      <form className="auth-card" onSubmit={submit}>
        <Logo size={44} />
        <h1>Create your account</h1>
        <p className="muted">Post short videos, follow friends, and see what's playing.</p>
        <label>
          Full name
          <input value={form.fullName} onChange={set('fullName')} autoComplete="name" />
        </label>
        <label>
          Username
          <input value={form.username} onChange={set('username')} autoComplete="username" required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
        </label>
        <label>
          Password (6+ characters)
          <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" minLength={6} required />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
        <p className="muted center">Already have an account? <Link to="/login" className="link">Log in</Link></p>
      </form>
    </div>
  );
}
