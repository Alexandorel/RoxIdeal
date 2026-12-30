import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AdminOnly from './AdminOnly';
import s from './AdminLayout.module.css';

const SECTIONS = [
  { to: '/admin', label: 'Panou', end: true },
  { to: '/admin/produse', label: 'Produse' },
  { to: '/admin/categorii', label: 'Categorii' },
  { to: '/admin/branduri', label: 'Branduri' },
];

// guarded once here, so every /admin/* page is covered
export default function AdminLayout() {
  return (
    <AdminOnly>
      <AdminShell />
    </AdminOnly>
  );
}

function AdminShell() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className={s.layout}>
      <aside className={s.side}>
        <Link to="/admin" className={s.brand}>
          RoxIdeal <span>Administrare</span>
        </Link>
        <nav aria-label="Administrare" className={s.nav}>
          {SECTIONS.map((x) => (
            <NavLink key={x.to} to={x.to} end={x.end} className={({ isActive }) => `${s.link} ${isActive ? s.active : ''}`}>
              {x.label}
            </NavLink>
          ))}
        </nav>
        <div className={s.footer}>
          <Link to="/" className={s.link}>← Înapoi la magazin</Link>
          <button type="button" className={s.link} onClick={async () => { await logout(); navigate('/login'); }}>
            Ieșire
          </button>
        </div>
      </aside>
      <div className={s.content}>
        <Outlet />
      </div>
    </div>
  );
}
