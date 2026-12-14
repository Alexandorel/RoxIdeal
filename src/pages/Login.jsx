import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import logo from '../assets/logo.jpg';
import s from './Login.module.css';

// only "/..", not "//.."
export const safeNext = (path) => (/^\/(?![/\\])/.test(path ?? '') ? path : '/');

function Page({ children }) {
  return (
    <main className={s.page}>
      <Link to="/" className={s.brand} aria-label="Roxideal — pagina principală">
        <img src={logo} alt="" />
        <span>Roxideal</span>
      </Link>
      {children}
    </main>
  );
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const { user, login } = useAuth();
  const [params] = useSearchParams();

  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setMessage('');
    try {
      await login(email, password);
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setSending(false);
    }
  };

  // already logged in => redirect
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;

  return (
    <Page>
      <form className={s.card} onSubmit={onSubmit} noValidate>
        <h1 className={s.title}>Autentificare</h1>

        {message && <p className={s.alert} role="alert">{message}</p>}

        <div className={s.field}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-err' : undefined}
          />
          {errors.email && <span id="email-err" className={s.error}>{errors.email}</span>}
        </div>

        <div className={s.field}>
          <label htmlFor="password">Parolă</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-err' : undefined}
          />
          {errors.password && <span id="password-err" className={s.error}>{errors.password}</span>}
        </div>

        <button type="submit" className={s.submit} disabled={sending}>
          {sending ? 'Se trimite…' : 'Intră în cont'}
        </button>
      </form>
    </Page>
  );
}
