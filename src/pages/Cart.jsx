import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import { money } from '../format';
import s from './Cart.module.css';

function Empty({ title, children }) {
  return (
    <main className={`container ${s.page}`}>
      <div className={s.empty} role="status">
        <div className={s.emptyTitle}>{title}</div>
        {children}
      </div>
    </main>
  );
}

export default function Cart() {
  const { user } = useAuth();
  const { cart, setQuantity, remove, clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (user === undefined) return <Empty title="Se încarcă…" />;
  if (user === null) return <Navigate to="/login?next=%2Fcos" replace />;
  if (cart === null) return <Empty title="Se încarcă coșul…" />;
  if (cart.items.length === 0) {
    return (
      <Empty title="Coșul tău e gol">
        <Link to="/" className={s.back}>← Înapoi la catalog</Link>
      </Empty>
    );
  }

  // one request at a time
  const act = async (call) => {
    setBusy(true);
    setError(null);
    try {
      await call();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const onClear = () => {
    if (window.confirm('Golești coșul? Toate produsele vor fi scoase.')) act(clear);
  };

  return (
    <main className={`container ${s.page}`}>
      <h1 className={s.title}>Coșul tău</h1>
      {error && <p role="alert" className={s.error}>{error}</p>}

      <div className={s.layout}>
        <ul className={s.list}>
          {cart.items.map((i) => (
            <li key={i.productId} className={s.item}>
              <Link to={`/produs/${i.productId}`} className={`sw ${i.swatch} ${s.swatch}`} aria-label={`Vezi ${i.name}`} />
              <div className={s.info}>
                <Link to={`/produs/${i.productId}`} className={s.name}>{i.name}</Link>
                {i.sku && <div className={s.meta}>Cod {i.sku}</div>}
                <div className={s.meta}>{money(i.price)} / {i.unit?.toLowerCase()}</div>
                {i.quantity > i.stock && <div className={s.warn}>Doar {i.stock} în stoc</div>}
              </div>
              <div className={s.qty}>
                <button type="button" onClick={() => act(() => setQuantity(i.productId, i.quantity - 1))}
                        disabled={busy || i.quantity <= 1} aria-label={`Scade cantitatea pentru ${i.name}`}>−</button>
                <span>{i.quantity}</span>
                <button type="button" onClick={() => act(() => setQuantity(i.productId, i.quantity + 1))}
                        disabled={busy || i.quantity >= i.stock} aria-label={`Crește cantitatea pentru ${i.name}`}>+</button>
              </div>
              <div className={s.subtotal}>{money(i.subtotal)}</div>
              <button type="button" className={s.remove} onClick={() => act(() => remove(i.productId))} disabled={busy}>
                Șterge
              </button>
            </li>
          ))}
        </ul>

        <aside className={s.summary}>
          <div className={s.row}><span>Produse</span><span>{cart.count}</span></div>
          <div className={`${s.row} ${s.total}`}><span>Total</span><span>{money(cart.total)}</span></div>
          <Link to="/finalizare" className={s.checkout}>Finalizează comanda</Link>
          <button type="button" className={s.clear} onClick={onClear} disabled={busy}>Golește coșul</button>
        </aside>
      </div>
    </main>
  );
}
