import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import { money } from '../format';
import QuantityInput from './QuantityInput';
import s from './CartDrawer.module.css';

export default function CartDrawer({ open, added, onClose }) {
  const ref = useRef(null);
  const { user } = useAuth();
  const { cart, setQuantity } = useCart();
  const { pathname, search } = useLocation();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) setError(null);
  }, [open]);

  // one request at a time; 
  // only the busy row looks disabled
  const change = async (productId, quantity) => {
    if (busyId) return;
    setBusyId(productId);
    setError(null);
    try {
      await setQuantity(productId, quantity);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  let body;
  if (user === null) {
    body = (
      <div className={s.empty}>
        <p>Intră în cont ca să vezi coșul.</p>
        <Link to={`/login?next=${encodeURIComponent(pathname + search)}`} className={s.primary} onClick={onClose}>
          Intră în cont
        </Link>
      </div>
    );
  } else if (!cart) {
    body = <p className={s.empty} role="status">Se încarcă…</p>;
  } else if (cart.items.length === 0) {
    body = <p className={s.empty}>Coșul tău e gol.</p>;
  } else {
    body = (
      <>
        {error && <p role="alert" className={s.error}>{error}</p>}
        <ul className={s.list}>
          {cart.items.map((i) => (
            <li key={i.productId} className={s.item}>
              <div className={`sw ${i.swatch} ${s.swatch}`} />
              <div className={s.info}>
                <Link to={`/produs/${i.productId}`} className={s.name} onClick={onClose}>{i.name}</Link>
                <div className={s.meta}>{i.quantity} × {money(i.price)}</div>
                {i.quantity > i.stock && <div className={s.warn}>Doar {i.stock} în stoc</div>}
                <QuantityInput quantity={i.quantity} stock={i.stock} name={i.name}
                               busy={busyId === i.productId} onChange={(q) => change(i.productId, q)} />
              </div>
              <div className={s.subtotal}>{money(i.subtotal)}</div>
            </li>
          ))}
        </ul>
        <div className={s.foot}>
          <div className={s.total}><span>Total</span><span>{money(cart.total)}</span></div>
          <Link to="/cos" className={s.primary} onClick={onClose}>Vezi coșul</Link>
          <button type="button" className={s.secondary} onClick={onClose}>Continuă cumpărăturile</button>
        </div>
      </>
    );
  }

  return (
    // click on dialog
    <dialog ref={ref} className={s.drawer} aria-labelledby="cart-drawer-title" onClose={onClose}
            onClick={(e) => e.target === ref.current && onClose()}>
      <div className={s.panel}>
        <div className={s.head}>
          <h2 id="cart-drawer-title" className={s.title}>Coșul tău</h2>
          <button type="button" className={s.close} onClick={onClose} aria-label="Închide coșul">×</button>
        </div>
        {added && <p role="status" className={s.added}>✓ Produs adăugat în coș</p>}
        {body}
      </div>
    </dialog>
  );
}
