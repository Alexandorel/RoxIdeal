import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import c from '../pages/Cart.module.css';

function Message({ title, children }) {
  return (
    <main className={`container ${c.page}`}>
      <div className={c.empty} role="status">
        <div className={c.emptyTitle}>{title}</div>
        {children}
      </div>
    </main>
  );
}

// the server enforces ADMIN; this only avoids showing a useless page
export default function AdminOnly({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  if (user === undefined) return <Message title="Se încarcă…" />;
  if (user === null) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  if (user.role !== 'ADMIN') {
    return (
      <Message title="Pagina e doar pentru administratori.">
        <Link to="/" className={c.back}>← Înapoi la catalog</Link>
      </Message>
    );
  }
  return children;
}
