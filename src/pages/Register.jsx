import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { safeNext } from './Login';
import s from '../components/AuthLayout.module.css';

const EMPTY = { firstName: '', lastName: '', email: '', phone: '', password: '' };

const HINTS = {
  phone: 'Mobil sau fix, ex. 0722 123 456 sau +40 21 123 4567',
  password: 'Minim 8 caractere.',
};

function Field({ id, label, error, children }) {
  const help = error || HINTS[id];
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      {children}
      {help && <span id={`${id}-help`} className={error ? s.error : s.hint}>{help}</span>}
    </div>
  );
}

export default function Register() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const { user, register } = useAuth();
  const [params] = useSearchParams();

  const bind = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    required: true,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] || HINTS[name] ? `${name}-help` : undefined,
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setMessage('');
    try {
      await register(form);
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setSending(false);
    }
  };

  // logged in (now or before) => redirect
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;

  const search = params.toString();

  return (
    <AuthLayout
      title="Ridică standardul fiecărui proiect."
      subtitle="Riflaje, vopsele și profile, într-un singur loc."
    >
      <div className={s.intro}>
        <h1 className={s.title}>Cont nou</h1>
        <p className={s.lead}>Completează datele de mai jos. După creare ești conectat automat.</p>
      </div>

      {message && <p className={s.alert} role="alert">{message}</p>}

      <form className={s.form} onSubmit={onSubmit} noValidate>
        <div className={s.row}>
          <Field id="firstName" label="Prenume" error={errors.firstName}>
            <input type="text" className={s.input} autoComplete="given-name" {...bind('firstName')} />
          </Field>
          <Field id="lastName" label="Nume" error={errors.lastName}>
            <input type="text" className={s.input} autoComplete="family-name" {...bind('lastName')} />
          </Field>
        </div>

        <Field id="email" label="Email" error={errors.email}>
          <input type="email" className={s.input} autoComplete="email" placeholder="nume@exemplu.ro" {...bind('email')} />
        </Field>

        <Field id="phone" label="Telefon" error={errors.phone}>
          <input type="tel" className={s.input} autoComplete="tel" inputMode="tel" placeholder="07xx xxx xxx" {...bind('phone')} />
        </Field>

        <Field id="password" label="Parolă" error={errors.password}>
          <PasswordInput autoComplete="new-password" {...bind('password')} />
        </Field>

        <button type="submit" className={s.submit} disabled={sending}>
          {sending ? 'Se creează contul…' : 'Creează contul'}
        </button>
      </form>

      <p className={s.switch}>
        Ai deja cont? <Link to={search ? `/login?${search}` : '/login'}>Intră în cont</Link>
      </p>
    </AuthLayout>
  );
}
