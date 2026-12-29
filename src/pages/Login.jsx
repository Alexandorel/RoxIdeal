import { useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import s from '../components/AuthLayout.module.css';

// only "/..", not "//.."
export const safeNext = (path) => (/^\/(?![/\\])/.test(path ?? '') ? path : '/');

export default function Login() {
  // set by Security.jsx after an email change
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email ?? '');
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

  const search = params.toString();

  return (
    <AuthLayout
      title="Excelența începe cu materialele potrivite."
      subtitle="Soluții moderne pentru amenajări cu personalitate și finisaje de excepție."
    >
      <div className={s.intro}>
        <h1 className={s.title}>Autentificare</h1>
        <p className={s.lead}>Intră în cont cu emailul și parola.</p>
      </div>

      {state?.notice && !message && <p className={s.notice} role="status">{state.notice}</p>}
      {message && <p className={s.alert} role="alert">{message}</p>}

      <form className={s.form} onSubmit={onSubmit} noValidate>
        <div className={s.field}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className={s.input}
            autoComplete="email"
            placeholder="nume@exemplu.ro"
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
          <PasswordInput
            id="password"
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

      <p className={s.divider}>Prima dată pe Roxideal?</p>
      <Link to={search ? `/register?${search}` : '/register'} className={s.secondary}>Creează un cont nou</Link>
    </AuthLayout>
  );
}
