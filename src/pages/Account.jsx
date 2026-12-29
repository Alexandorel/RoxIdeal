import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import c from './Cart.module.css';
import s from './Account.module.css';

// 0722123456 → 0722 123 456, +40722123456 → +40 722 123 456
const phone = (p) =>
  p?.startsWith('+40')
    ? `+40 ${p.slice(3, 6)} ${p.slice(6, 9)} ${p.slice(9)}`
    : `${p?.slice(0, 4)} ${p?.slice(4, 7)} ${p?.slice(7)}`;

export default function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (user === undefined) {
    return (
      <main className={`container ${c.page}`}>
        <div className={c.empty} role="status"><div className={c.emptyTitle}>Se încarcă…</div></div>
      </main>
    );
  }
  if (user === null) return <Navigate to="/login?next=%2Fcont" replace />;

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <main className={`container ${c.page}`}>
      <h1 className={c.title}>Contul meu</h1>

      <section className={s.card} aria-labelledby="account-data">
        <h2 id="account-data" className={s.heading}>Datele contului</h2>
        <dl className={s.data}>
          <dt>Nume</dt>
          <dd>{user.firstName} {user.lastName}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Telefon</dt>
          <dd>{user.phone ? phone(user.phone) : '—'}</dd>
        </dl>
      </section>

      <nav className={s.links} aria-label="Contul meu">
        <Link to="/comenzi" className={s.link}>
          <span className={s.linkTitle}>Comenzile mele</span>
          <span className={s.linkText}>Istoricul și detaliile comenzilor</span>
        </Link>
        <Link to="/cont/siguranta" className={s.link}>
          <span className={s.linkTitle}>Setări siguranță</span>
          <span className={s.linkText}>Emailul, parola și telefonul</span>
        </Link>
      </nav>

      <button type="button" className={s.logout} onClick={onLogout}>Ieșire</button>
    </main>
  );
}
