import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useShop } from '../ShopContext';
import { deleteProduct, getProducts } from '../admin';
import { money } from '../format';
import f from '../components/AuthLayout.module.css';
import c from './Cart.module.css';
import s from './AdminProducts.module.css';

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
export default function AdminProducts() {
  const { user } = useAuth();

  if (user === undefined) return <Message title="Se încarcă…" />;
  if (user === null) return <Navigate to="/login?next=%2Fadmin%2Fproduse" replace />;
  if (user.role !== 'ADMIN') {
    return (
      <Message title="Pagina e doar pentru administratori.">
        <Link to="/" className={c.back}>← Înapoi la catalog</Link>
      </Message>
    );
  }
  return <ProductTable />;
}

function ProductTable() {
  const { logout } = useAuth();
  const { reload } = useShop();
  const { state } = useLocation();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);

  const fail = (err) => (err.status === 401 ? logout() : setError(err.message));

  useEffect(() => {
    let ignore = false;
    getProducts().then(
      (list) => !ignore && setProducts(list.sort((a, b) => a.name.localeCompare(b.name, 'ro'))),
      (err) => !ignore && fail(err),
    );
    return () => { ignore = true; };
  }, []);

  const onDelete = async (p) => {
    if (busyId) return;
    const ok = window.confirm(
      `Ștergi definitiv „${p.name}”? Dispare din catalog și din coșurile clienților. Comenzile vechi îl păstrează.`,
    );
    if (!ok) return;
    setBusyId(p.id);
    setError('');
    try {
      await deleteProduct(p.id);
      setProducts((list) => list.filter((x) => x.id !== p.id));
      reload();
    } catch (err) {
      fail(err);
    } finally {
      setBusyId(null);
    }
  };

  const q = query.trim().toLowerCase();
  const shown = products?.filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q));

  return (
    <main className={`container ${c.page}`}>
      <div className={s.head}>
        <h1 className={c.title}>Administrare · Produse</h1>
        <Link to="/admin/produse/nou" className={s.add}>+ Produs nou</Link>
      </div>

      {state?.notice && !error && <p className={f.notice} role="status">{state.notice}</p>}
      {error && <p className={f.alert} role="alert">{error}</p>}

      <div>
        <label htmlFor="admin-search" className="sr">Caută produse</label>
        <input id="admin-search" type="search" className={`${f.input} ${s.search}`} value={query}
               onChange={(e) => setQuery(e.target.value)} placeholder="Caută după nume sau cod…" />
      </div>

      {products === null ? (
        !error && <p role="status">Se încarcă produsele…</p>
      ) : (
        <div className={s.scroll}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Cod</th>
                <th scope="col">Nume</th>
                <th scope="col">Categorie</th>
                <th scope="col" className={s.num}>Preț</th>
                <th scope="col" className={s.num}>Stoc</th>
                <th scope="col"><span className="sr">Acțiuni</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <td className={s.sku}>{p.sku}</td>
                  <td><Link to={`/produs/${p.id}`} className={s.name}>{p.name}</Link></td>
                  <td>{p.category?.name ?? '—'}</td>
                  <td className={s.num}>{money(p.price)}</td>
                  <td className={`${s.num} ${p.stock === 0 ? s.out : ''}`}>{p.stock === 0 ? '0 · La comandă' : p.stock}</td>
                  <td>
                    {/* flex on a div: display:flex on a <td> breaks the table row */}
                    <div className={s.actions}>
                      <Link to={`/admin/produse/${p.id}`} aria-label={`Modifică ${p.name}`}>Modifică</Link>
                      <button type="button" onClick={() => onDelete(p)} disabled={busyId === p.id}
                              aria-label={`Șterge ${p.name}`}>{busyId === p.id ? 'Se șterge…' : 'Șterge'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className={s.none}>Niciun produs nu se potrivește căutării.</p>}
        </div>
      )}
    </main>
  );
}
