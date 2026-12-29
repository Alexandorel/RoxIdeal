import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import { placeOrder } from '../orders';
import { money } from '../format';
import f from '../components/AuthLayout.module.css';
import c from './Cart.module.css';
import s from './Checkout.module.css';

const COUNTIES = [
  'Alba', 'Arad', 'Argeș', 'Bacău', 'Bihor', 'Bistrița-Năsăud', 'Botoșani', 'Brașov', 'Brăila', 'București',
  'Buzău', 'Caraș-Severin', 'Călărași', 'Cluj', 'Constanța', 'Covasna', 'Dâmbovița', 'Dolj', 'Galați',
  'Giurgiu', 'Gorj', 'Harghita', 'Hunedoara', 'Ialomița', 'Iași', 'Ilfov', 'Maramureș', 'Mehedinți', 'Mureș',
  'Neamț', 'Olt', 'Prahova', 'Satu Mare', 'Sălaj', 'Sibiu', 'Suceava', 'Teleorman', 'Timiș', 'Tulcea',
  'Vaslui', 'Vâlcea', 'Vrancea',
];

const HINTS = {
  phone: 'Mobil sau fix, ex. 0722 123 456',
  postalCode: '6 cifre',
};

function Field({ id, label, error, children }) {
  const help = error || HINTS[id];
  return (
    <div className={f.field}>
      <label htmlFor={id}>{label}</label>
      {children}
      {help && <span id={`${id}-help`} className={error ? f.error : f.hint}>{help}</span>}
    </div>
  );
}

function Status({ title, children }) {
  return (
    <main className={`container ${c.page}`}>
      <div className={c.empty} role="status">
        <div className={c.emptyTitle}>{title}</div>
        {children}
      </div>
    </main>
  );
}

export default function Checkout() {
  const { user } = useAuth();
  const { cart } = useCart();
  const [order, setOrder] = useState(null);

  if (user === undefined) return <Status title="Se încarcă…" />;
  if (user === null) return <Navigate to="/login?next=%2Ffinalizare" replace />;
  // before the empty-cart check: the server empties the cart once the order is placed
  if (order) {
    const d = order.delivery;
    return (
      <Status title={`Comanda nr. ${order.id} a fost plasată`}>
        <p className={s.text}>Total: <strong>{money(order.total)}</strong></p>
        <p className={s.text}>Livrare: {d.fullName}, {d.address}, {d.city}, {d.county}</p>
        <Link to={`/comenzi#comanda-${order.id}`} className={c.checkout}>Vezi comanda</Link>
        <Link to="/" className={c.back}>← Înapoi la catalog</Link>
      </Status>
    );
  }
  if (cart === null) return <Status title="Se încarcă coșul…" />;
  if (cart.items.length === 0) {
    return (
      <Status title="Coșul tău e gol">
        <Link to="/" className={c.back}>← Înapoi la catalog</Link>
      </Status>
    );
  }
  return <CheckoutForm user={user} cart={cart} onPlaced={setOrder} />;
}

function CheckoutForm({ user, cart, onPlaced }) {
  const { logout } = useAuth();
  const { refresh } = useCart();
  const [form, setForm] = useState({
    fullName: `${user.firstName} ${user.lastName}`,
    phone: '', county: '', city: '', address: '', postalCode: '', notes: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const bind = (name, required = true) => ({
    id: name,
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    required,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] || HINTS[name] ? `${name}-help` : undefined,
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setErrors({});
    setMessage('');
    try {
      onPlaced(await placeOrder(form));
      refresh().catch(() => {});
    } catch (err) {
      if (err.status === 401) return logout();
      setErrors(err.errors || {});
      setMessage(err.message);
      if (err.status === 409) refresh().catch(() => {});
    } finally {
      setSending(false);
    }
  };

  return (
    <main className={`container ${c.page}`}>
      <h1 className={c.title}>Finalizează comanda</h1>

      <div className={c.layout}>
        <form id="checkout" className={`${f.form} ${s.form}`} onSubmit={onSubmit} noValidate>
          <h2 className={s.heading}>Date de livrare</h2>

          <div className={f.row}>
            <Field id="fullName" label="Nume complet" error={errors.fullName}>
              <input type="text" className={f.input} autoComplete="name" maxLength={100} {...bind('fullName')} />
            </Field>
            <Field id="phone" label="Telefon" error={errors.phone}>
              <input type="tel" className={f.input} autoComplete="tel" inputMode="tel" maxLength={20}
                     placeholder="07xx xxx xxx" {...bind('phone')} />
            </Field>
          </div>

          <div className={f.row}>
            <Field id="county" label="Județ" error={errors.county}>
              <select className={f.input} autoComplete="address-level1" {...bind('county')}>
                <option value="">Alege județul</option>
                {COUNTIES.map((name) => <option key={name}>{name}</option>)}
              </select>
            </Field>
            <Field id="city" label="Localitate" error={errors.city}>
              <input type="text" className={f.input} autoComplete="address-level2" maxLength={100} {...bind('city')} />
            </Field>
          </div>

          <Field id="address" label="Adresă" error={errors.address}>
            <input type="text" className={f.input} autoComplete="street-address" maxLength={255}
                   placeholder="Strada, număr, bloc, scară, apartament" {...bind('address')} />
          </Field>

          <Field id="postalCode" label="Cod poștal (opțional)" error={errors.postalCode}>
            <input type="text" className={`${f.input} ${s.short}`} autoComplete="postal-code" inputMode="numeric"
                   maxLength={6} {...bind('postalCode', false)} />
          </Field>

          <Field id="notes" label="Observații (opțional)" error={errors.notes}>
            <textarea className={`${f.input} ${s.notes}`} rows={3} maxLength={500} {...bind('notes', false)} />
          </Field>
        </form>

        <aside className={c.summary} aria-label="Sumarul comenzii">
          <h2 className={s.heading}>Comanda ta</h2>
          <ul className={s.items}>
            {cart.items.map((i) => (
              <li key={i.productId} className={s.line}>
                <span>
                  {i.name} × {i.quantity}
                  {i.quantity > i.stock && <span className={c.warn}> · doar {i.stock} în stoc</span>}
                </span>
                <span>{money(i.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className={`${c.row} ${c.total}`}><span>Total</span><span>{money(cart.total)}</span></div>
          {message && <p role="alert" className={f.alert}>{message}</p>}
          <button type="submit" form="checkout" className={f.submit} disabled={sending}>
            {sending ? 'Se trimite comanda…' : 'Plasează comanda'}
          </button>
          <Link to="/cos" className={s.back}>← Înapoi la coș</Link>
        </aside>
      </div>
    </main>
  );
}
