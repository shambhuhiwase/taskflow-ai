import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFieldErrors({});
    try {
      if (isLogin) await login({ email: form.email, password: form.password });
      else await register(form);
    } catch (err) {
      setError(err.message);
      setFieldErrors(Object.fromEntries((err.errors || []).map((x) => [x.field, x.message])));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h1>TaskFlow AI</h1>
        <p className="muted">{isLogin ? 'Welcome back. Log in to your tasks.' : 'Create your account.'}</p>
        {error && <div className="alert">{error}</div>}

        {!isLogin && (
          <label>
            Name
            <input value={form.name} onChange={set('name')} required />
            {fieldErrors.name && <small className="err">{fieldErrors.name}</small>}
          </label>
        )}
        <label>
          Email
          <input type="email" value={form.email} onChange={set('email')} required />
          {fieldErrors.email && <small className="err">{fieldErrors.email}</small>}
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={set('password')} required minLength={isLogin ? 1 : 8} />
          {fieldErrors.password && <small className="err">{fieldErrors.password}</small>}
        </label>

        <button className="btn primary" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}</button>
        <p className="muted center-text">
          {isLogin ? (
            <>No account? <Link to="/register">Sign up</Link></>
          ) : (
            <>Already registered? <Link to="/login">Log in</Link></>
          )}
        </p>
      </form>
    </div>
  );
}
