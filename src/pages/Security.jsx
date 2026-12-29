import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { changePassword } from '../account';
import PasswordInput from '../components/PasswordInput';
import f from '../components/AuthLayout.module.css';
import a from './Account.module.css';
import c from './Cart.module.css';

const HINTS = {
  newPassword: 'Minim 8 caractere.',
  phone: 'Mobil sau fix, ex. 0722 123 456',
};

// one form's state; submit returns { done, form } on success or throws { errors } / an API error
function useSettingsForm(prefix, initial, submit) {
  const { logout } = useAuth();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [done, setDone] = useState('');
  const [sending, setSending] = useState(false);

  const bind = (name) => {
    const id = `${prefix}-${name}`;
    return {
      id,
      name,
      value: form[name],
      onChange: (e) => { setForm({ ...form, [name]: e.target.value }); setDone(''); },
      required: true,
      'aria-invalid': !!errors[name],
      'aria-describedby': errors[name] || HINTS[name] ? `${id}-help` : undefined,
    };
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setMessage('');
    setDone('');
    try {
      const result = await submit(form);
      if (result) {
        setDone(result.done);
        setForm(result.form);
      }
    } catch (err) {
      if (err.status === 401) return logout();
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setSending(false);
    }
  };

  return { prefix, errors, message, done, sending, bind, onSubmit };
}

function Field({ form, name, label, children }) {
  const error = form.errors[name];
  const help = error || HINTS[name];
  return (
    <div className={f.field}>
      <label htmlFor={`${form.prefix}-${name}`}>{label}</label>
      {children}
      {help && <span id={`${form.prefix}-${name}-help`} className={error ? f.error : f.hint}>{help}</span>}
    </div>
  );
}

function Status({ form }) {
  return (
    <>
      {form.message && <p className={f.alert} role="alert">{form.message}</p>}
      {form.done && <p className={f.notice} role="status">✓ {form.done}</p>}
    </>
  );
}

export default function Security() {
  const { user } = useAuth();

  if (user === undefined) {
    return (
      <main className={`container ${c.page}`}>
        <div className={c.empty} role="status"><div className={c.emptyTitle}>Se încarcă…</div></div>
      </main>
    );
  }
  if (user === null) return <Navigate to="/login?next=%2Fcont%2Fsiguranta" replace />;
  return <SecurityForms user={user} />;
}

// rendered only once the user is loaded, so the phone field starts filled in
function SecurityForms({ user }) {
  const { changeEmail, changePhone } = useAuth();
  const navigate = useNavigate();

  const emailForm = useSettingsForm('email', { email: '', currentPassword: '' }, async ({ email, currentPassword }) => {
    await changeEmail(currentPassword, email);
    navigate('/login', {
      replace: true,
      state: { notice: 'Emailul a fost schimbat. Intră în cont cu noul email.', email: email.trim().toLowerCase() },
    });
  });

  const passwordForm = useSettingsForm(
    'password',
    { currentPassword: '', newPassword: '', confirmPassword: '' },
    async ({ currentPassword, newPassword, confirmPassword }) => {
      if (newPassword !== confirmPassword) {
        throw Object.assign(new Error(''), { errors: { confirmPassword: 'Parolele nu coincid' } });
      }
      await changePassword(currentPassword, newPassword);
      return { done: 'Parola a fost schimbată.', form: { currentPassword: '', newPassword: '', confirmPassword: '' } };
    },
  );

  const phoneForm = useSettingsForm('phone', { phone: user.phone ?? '' }, async ({ phone }) => {
    const updated = await changePhone(phone);
    return { done: 'Telefonul a fost actualizat.', form: { phone: updated.phone } };
  });

  return (
    <main className={`container ${c.page}`}>
      <h1 className={c.title}>Setări siguranță</h1>
      <Link to="/cont" className={c.back}>← Înapoi la contul meu</Link>

      <section className={a.card} aria-labelledby="email-title">
        <h2 id="email-title" className={a.heading}>Emailul</h2>
        <form className={f.form} onSubmit={emailForm.onSubmit} noValidate>
          <p className={f.lead}>Acum: <strong>{user.email}</strong></p>
          <Status form={emailForm} />
          <Field form={emailForm} name="email" label="Email nou">
            <input type="email" className={f.input} autoComplete="email" placeholder="nume@exemplu.ro"
                   maxLength={254} {...emailForm.bind('email')} />
          </Field>
          <Field form={emailForm} name="currentPassword" label="Parola actuală">
            <PasswordInput autoComplete="current-password" {...emailForm.bind('currentPassword')} />
          </Field>
          <button type="submit" className={f.submit} disabled={emailForm.sending}>
            {emailForm.sending ? 'Se salvează…' : 'Schimbă emailul'}
          </button>
          <p className={f.hint}>După schimbare vei intra din nou în cont, cu noul email.</p>
        </form>
      </section>

      <section className={a.card} aria-labelledby="password-title">
        <h2 id="password-title" className={a.heading}>Parola</h2>
        <form className={f.form} onSubmit={passwordForm.onSubmit} noValidate>
          <Status form={passwordForm} />
          <Field form={passwordForm} name="currentPassword" label="Parola actuală">
            <PasswordInput autoComplete="current-password" {...passwordForm.bind('currentPassword')} />
          </Field>
          <Field form={passwordForm} name="newPassword" label="Parola nouă">
            <PasswordInput autoComplete="new-password" {...passwordForm.bind('newPassword')} />
          </Field>
          <Field form={passwordForm} name="confirmPassword" label="Confirmă parola nouă">
            <PasswordInput autoComplete="new-password" {...passwordForm.bind('confirmPassword')} />
          </Field>
          <button type="submit" className={f.submit} disabled={passwordForm.sending}>
            {passwordForm.sending ? 'Se salvează…' : 'Schimbă parola'}
          </button>
        </form>
      </section>

      <section className={a.card} aria-labelledby="phone-title">
        <h2 id="phone-title" className={a.heading}>Telefonul</h2>
        <form className={f.form} onSubmit={phoneForm.onSubmit} noValidate>
          <Status form={phoneForm} />
          <Field form={phoneForm} name="phone" label="Telefon">
            <input type="tel" className={f.input} autoComplete="tel" inputMode="tel" placeholder="07xx xxx xxx"
                   maxLength={20} {...phoneForm.bind('phone')} />
          </Field>
          <button type="submit" className={f.submit} disabled={phoneForm.sending}>
            {phoneForm.sending ? 'Se salvează…' : 'Salvează telefonul'}
          </button>
        </form>
      </section>
    </main>
  );
}
