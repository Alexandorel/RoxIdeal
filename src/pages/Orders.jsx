import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { getOrders } from '../orders';
import { money } from '../format';
import c from './Cart.module.css';
import s from './Orders.module.css';

const STATUS = { PLACED: 'Plasată', CONFIRMED: 'Confirmată', DELIVERED: 'Livrată', CANCELLED: 'Anulată' };

const date = (iso) =>
  new Date(iso).toLocaleString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const products = (n) => (n === 1 ? '1 produs' : n >= 20 ? `${n} de produse` : `${n} produse`);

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

export default function Orders() {
  const { user, logout } = useAuth();
  const { hash } = useLocation();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    getOrders().then(
      (list) => !ignore && setOrders(list),
      (err) => {
        if (ignore) return;
        if (err.status === 401) logout();
        else setError(err.message);
      },
    );
    return () => { ignore = true; };
  }, [user]);

  // the list arrives after load, so the browser can't jump to #comanda-N by itself
  useEffect(() => {
    if (orders && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [orders, hash]);

  if (user === undefined) return <Message title="Se încarcă…" />;
  if (user === null) return <Navigate to="/login?next=%2Fcomenzi" replace />;
  if (error) return <Message title={error} />;
  if (orders === null) return <Message title="Se încarcă comenzile…" />;
  if (orders.length === 0) {
    return (
      <Message title="Nu ai nicio comandă încă">
        <Link to="/" className={c.back}>← Înapoi la catalog</Link>
      </Message>
    );
  }

  return (
    <main className={`container ${c.page}`}>
      <h1 className={c.title}>Comenzile mele</h1>

      <ul className={s.list}>
        {orders.map((o) => {
          const d = o.delivery;
          return (
            <li key={o.id}>
              <details id={`comanda-${o.id}`} className={s.order} open={hash === `#comanda-${o.id}`}>
                <summary className={s.summary}>
                  <span className={s.number}>Comanda nr. {o.id}</span>
                  <span className={s.muted}>{date(o.createdAt)}</span>
                  <span className={`${s.status} ${s[o.status]}`}>{STATUS[o.status]}</span>
                  <span className={s.muted}>{products(o.items.length)}</span>
                  <span className={s.total}>{money(o.total)}</span>
                </summary>

                <div className={s.body}>
                  <ul className={s.items}>
                    {o.items.map((i, idx) => (
                      <li key={idx} className={s.item}>
                        <div className={s.info}>
                          {i.productId
                            ? <Link to={`/produs/${i.productId}`} className={s.name}>{i.productName}</Link>
                            : <span className={s.name}>{i.productName}</span>}
                          {i.sku && <span className={s.muted}>Cod {i.sku}</span>}
                        </div>
                        <span className={`${s.muted} ${s.qty}`}>{i.quantity} × {money(i.price)}</span>
                        <span className={s.subtotal}>{money(i.subtotal)}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={s.delivery}>
                    <h2 className={s.heading}>Livrare</h2>
                    <p>{d.fullName} · {d.phone}</p>
                    <p>{d.address}, {d.city}, {d.county}{d.postalCode && `, ${d.postalCode}`}</p>
                    {d.notes && <p className={s.muted}>{d.notes}</p>}
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
