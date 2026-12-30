import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useShop } from '../ShopContext';
import { LOW_STOCK, deleteProduct, getProducts } from '../admin';
import { money } from '../format';
import f from '../components/AuthLayout.module.css';
import c from './Cart.module.css';
import s from './AdminProducts.module.css';

const NONE = 'fara';

const STOCK = {
  in: { label: `În stoc (${LOW_STOCK}+)`, test: (n) => n >= LOW_STOCK },
  mic: { label: `Stoc mic (1–${LOW_STOCK - 1})`, test: (n) => n > 0 && n < LOW_STOCK },
  0: { label: 'Fără stoc', test: (n) => n === 0 },
};

const COLUMNS = [
  { key: 'cod', label: 'Cod', value: (p) => p.sku },
  { key: 'nume', label: 'Nume', value: (p) => p.name },
  { key: 'categorie', label: 'Categorie', value: (p) => p.category?.name },
  { key: 'pret', label: 'Preț', value: (p) => p.price, num: true },
  { key: 'stoc', label: 'Stoc', value: (p) => p.stock, num: true },
];

const FILTER_KEYS = ['q', 'categorie', 'stoc', 'finisaj', 'brand'];

// numeric: true → RX-R12 before RX-R102
const compare = (a, b) => (typeof a === 'number' ? a - b : String(a).localeCompare(String(b), 'ro', { numeric: true }));

const uniqueBy = (items, key) => [...new Map(items.map((x) => [x[key], x])).values()];

// '' = any, NONE = field is empty
const matches = (value, wanted) => !wanted || (wanted === NONE ? value == null : value === wanted);

export default function AdminProducts() {
  const { logout } = useAuth();
  const { reload } = useShop();
  const { state, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const fail = (err) => (err.status === 401 ? logout() : setError(err.message));

  useEffect(() => {
    let ignore = false;
    getProducts().then((list) => !ignore && setProducts(list), (err) => !ignore && fail(err));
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

  // replace: typing in search shouldn't fill the browser history
  const update = (change) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    change(next);
    return next;
  }, { replace: true });

  const setFilter = (key) => (e) => update((next) => (e.target.value ? next.set(key, e.target.value) : next.delete(key)));
  const clearFilters = () => update((next) => FILTER_KEYS.forEach((k) => next.delete(k)));

  const column = COLUMNS.find((x) => x.key === params.get('sort')) ?? COLUMNS[1];
  const desc = params.get('dir') === 'desc';
  const sortBy = (key) => update((next) => {
    const flip = key === column.key && !desc;
    if (key === 'nume') next.delete('sort'); else next.set('sort', key);
    if (flip) next.set('dir', 'desc'); else next.delete('dir');
  });

  const q = (params.get('q') ?? '').trim().toLowerCase();
  const stock = STOCK[params.get('stoc')];
  const shown = products
    ?.filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q))
    .filter((p) => matches(p.category?.slug, params.get('categorie')))
    .filter((p) => !stock || stock.test(p.stock))
    .filter((p) => matches(p.finish?.slug ?? null, params.get('finisaj')))
    .filter((p) => matches(p.brand?.slug ?? null, params.get('brand')))
    .sort((a, b) => {
      const va = column.value(a);
      const vb = column.value(b);
      // empty values last, whatever the direction
      if (va == null || vb == null) return (va == null) - (vb == null);
      return compare(va, vb) * (desc ? -1 : 1) || a.name.localeCompare(b.name, 'ro');
    });

  const categories = uniqueBy(products?.map((p) => p.category).filter(Boolean) ?? [], 'slug');
  const finishes = uniqueBy(products?.map((p) => p.finish).filter(Boolean) ?? [], 'slug');
  const brands = uniqueBy(products?.map((p) => p.brand).filter(Boolean) ?? [], 'slug').sort((a, b) => a.name.localeCompare(b.name, 'ro'));
  const filtered = FILTER_KEYS.some((k) => params.get(k));

  const select = (key, label, options) => (
    <div className={f.field}>
      <label htmlFor={`admin-${key}`}>{label}</label>
      <select id={`admin-${key}`} className={f.input} value={params.get(key) ?? ''} onChange={setFilter(key)}>
        <option value="">Toate</option>
        {options}
      </select>
    </div>
  );

  return (
    <main className={`container ${c.page}`}>
      <div className={s.head}>
        <h1 className={c.title}>Produse</h1>
        <Link to="/admin/produse/nou" state={{ search }} className={s.add}>+ Produs nou</Link>
      </div>

      {state?.notice && !error && <p className={f.notice} role="status">{state.notice}</p>}
      {error && <p className={f.alert} role="alert">{error}</p>}

      <div className={s.filters}>
        <div className={`${f.field} ${s.searchField}`}>
          <label htmlFor="admin-q">Caută</label>
          <input id="admin-q" type="search" className={f.input} value={params.get('q') ?? ''}
                 onChange={setFilter('q')} placeholder="Nume sau cod…" />
        </div>
        {select('categorie', 'Categorie', categories.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>))}
        {select('stoc', 'Stoc', Object.entries(STOCK).map(([k, x]) => <option key={k} value={k}>{x.label}</option>))}
        {select('finisaj', 'Finisaj', <>
          {finishes.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          <option value={NONE}>Fără finisaj</option>
        </>)}
        {select('brand', 'Brand', <>
          {brands.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          <option value={NONE}>Fără brand</option>
        </>)}
      </div>

      {products === null ? (
        !error && <p role="status">Se încarcă produsele…</p>
      ) : (
        <>
          <div className={s.summary}>
            <span aria-live="polite">Afișate {shown.length} din {products.length}</span>
            {filtered && <button type="button" className={s.clear} onClick={clearFilters}>Șterge filtrele</button>}
          </div>

          <div className={s.scroll}>
            <table className={s.table}>
              <thead>
                <tr>
                  {COLUMNS.map((x) => {
                    const active = x.key === column.key;
                    return (
                      <th key={x.key} scope="col" className={x.num ? s.num : undefined}
                          aria-sort={active ? (desc ? 'descending' : 'ascending') : undefined}>
                        <button type="button" className={s.sortBtn} onClick={() => sortBy(x.key)}>
                          {x.label}
                          <span aria-hidden="true" className={s.arrow}>{active ? (desc ? '▼' : '▲') : ''}</span>
                        </button>
                      </th>
                    );
                  })}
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
                        <Link to={`/admin/produse/${p.id}`} state={{ search }} aria-label={`Modifică ${p.name}`}>Modifică</Link>
                        <button type="button" onClick={() => onDelete(p)} disabled={busyId === p.id}
                                aria-label={`Șterge ${p.name}`}>{busyId === p.id ? 'Se șterge…' : 'Șterge'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className={s.none}>Niciun produs nu se potrivește filtrelor.</p>}
          </div>
        </>
      )}
    </main>
  );
}
