import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { LOW_STOCK, getProducts } from '../admin';
import f from '../components/AuthLayout.module.css';
import c from './Cart.module.css';
import p from './AdminProducts.module.css';
import s from './AdminDashboard.module.css';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    getProducts().then(
      (list) => !ignore && setProducts(list),
      (err) => !ignore && (err.status === 401 ? logout() : setError(err.message)),
    );
    return () => { ignore = true; };
  }, []);

  const low = products
    ?.filter((x) => x.stock < LOW_STOCK)
    .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name, 'ro'));
  const empty = low?.filter((x) => x.stock === 0).length;

  return (
    <main className={`container ${c.page}`}>
      <h1 className={c.title}>Panou</h1>

      {error && <p className={f.alert} role="alert">{error}</p>}
      {!products ? (
        !error && <p role="status">Se încarcă…</p>
      ) : (
        <>
          <div className={s.stats}>
            <Link to="/admin/produse" className={s.stat}><strong>{products.length}</strong> produse</Link>
            <Link to="/admin/produse?stoc=0" className={`${s.stat} ${empty ? s.bad : ''}`}>
              <strong>{empty}</strong> fără stoc
            </Link>
            <Link to="/admin/produse?stoc=mic" className={`${s.stat} ${low.length - empty ? s.warn : ''}`}>
              <strong>{low.length - empty}</strong> stoc mic (sub {LOW_STOCK})
            </Link>
          </div>

          <div className={s.shortcuts}>
            <Link to="/admin/produse/nou" className={p.add}>+ Produs nou</Link>
            <Link to="/admin/produse" className={c.back}>Toate produsele →</Link>
          </div>

          <h2 className={s.heading}>Necesită atenție</h2>
          {low.length === 0 ? (
            <p className={f.notice} role="status">✓ Toate produsele au stoc suficient.</p>
          ) : (
            <div className={p.scroll}>
              <table className={p.table}>
                <thead>
                  <tr>
                    <th scope="col">Nume</th>
                    <th scope="col">Cod</th>
                    <th scope="col" className={p.num}>Stoc</th>
                    <th scope="col"><span className="sr">Acțiuni</span></th>
                  </tr>
                </thead>
                <tbody>
                  {low.map((x) => (
                    <tr key={x.id}>
                      <td className={p.name}>{x.name}</td>
                      <td className={p.sku}>{x.sku}</td>
                      <td className={`${p.num} ${x.stock === 0 ? p.out : ''}`}>
                        {x.stock === 0 ? '0 · La comandă' : x.stock}
                      </td>
                      <td>
                        <div className={p.actions}>
                          <Link to={`/admin/produse/${x.id}`} aria-label={`Modifică ${x.name}`}>Modifică →</Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}
