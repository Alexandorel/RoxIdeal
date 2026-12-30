import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useShop } from '../ShopContext';
import { createBrand, deleteBrand, getBrands, getProducts, updateBrand } from '../admin';
import { slugify } from '../format';
import f from '../components/AuthLayout.module.css';
import a from './Account.module.css';
import c from './Cart.module.css';
import p from './AdminProducts.module.css';
import form from './AdminProductForm.module.css';

const byName = (x, y) => x.name.localeCompare(y.name, 'ro');

function Field({ name, label, error, children }) {
  return (
    <div className={f.field}>
      <label htmlFor={`brand-${name}`}>{label}</label>
      {children}
      {error && <span id={`brand-${name}-error`} className={f.error}>{error}</span>}
    </div>
  );
}

export default function AdminBrands() {
  const { logout } = useAuth();
  const { reload } = useShop();
  const [brands, setBrands] = useState(null);
  const [counts, setCounts] = useState({});
  const [editing, setEditing] = useState(null); // form values, null = form closed
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(null); // 'save' or the id being deleted

  const fail = (err) => (err.status === 401 ? logout() : setError(err.message));

  useEffect(() => {
    let ignore = false;
    Promise.all([getBrands(), getProducts()]).then(([bs, ps]) => {
      if (ignore) return;
      setBrands(bs);
      setCounts(ps.reduce((acc, x) => (x.brand ? { ...acc, [x.brand.id]: (acc[x.brand.id] ?? 0) + 1 } : acc), {}));
    }, (err) => !ignore && fail(err));
    return () => { ignore = true; };
  }, []);

  const open = (brand) => {
    // auto: the slug follows the name until edited by hand (new brands only)
    setEditing(brand ? { ...brand, original: brand.slug } : { name: '', slug: '', auto: true });
    setErrors({});
    setMessage('');
    setNotice('');
  };

  const setName = (e) => {
    const name = e.target.value;
    setEditing((v) => ({ ...v, name, ...(v.auto && { slug: slugify(name) }) }));
  };
  const setSlug = (e) => setEditing((v) => ({ ...v, slug: e.target.value, auto: false }));

  const bind = (name) => ({
    id: `brand-${name}`,
    value: editing[name],
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `brand-${name}-error` : undefined,
  });

  const onSave = async (e) => {
    e.preventDefault();
    if (busy) return;
    const body = { name: editing.name.trim(), slug: editing.slug.trim() };
    setBusy('save');
    setErrors({});
    setMessage('');
    try {
      const saved = editing.id ? await updateBrand(editing.id, body) : await createBrand(body);
      setBrands((list) => (editing.id ? list.map((x) => (x.id === saved.id ? saved : x)) : [...list, saved]).sort(byName));
      setEditing(null);
      setNotice(`Brand salvat: ${saved.name}`);
      reload();
    } catch (err) {
      if (err.status === 401) return logout();
      setErrors(err.status === 409 ? { name: err.message } : err.errors || {});
      setMessage(err.message);
    } finally {
      setBusy(null);
    }
  };

  const onDelete = async (brand) => {
    if (busy || !window.confirm(`Ștergi brandul „${brand.name}”?`)) return;
    setBusy(brand.id);
    setError('');
    setNotice('');
    try {
      await deleteBrand(brand.id);
      setBrands((list) => list.filter((x) => x.id !== brand.id));
      if (editing?.id === brand.id) setEditing(null);
      reload();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className={`container ${c.page}`}>
      <div className={p.head}>
        <h1 className={c.title}>Branduri</h1>
        <button type="button" className={p.add} onClick={() => open(null)}>+ Brand nou</button>
      </div>

      {notice && <p className={f.notice} role="status">{notice}</p>}
      {error && <p className={f.alert} role="alert">{error}</p>}

      {editing && (
        <section className={a.card} aria-labelledby="brand-form-title">
          <h2 id="brand-form-title" className={a.heading}>{editing.id ? `Modifică: ${editing.original}` : 'Brand nou'}</h2>
          <form className={f.form} onSubmit={onSave} noValidate>
            {message && <p className={f.alert} role="alert">{message}</p>}
            <div className={form.grid}>
              <Field name="name" label="Nume *" error={errors.name}>
                <input className={f.input} maxLength={255} placeholder="San Marco" {...bind('name')} onChange={setName} />
              </Field>
              <Field name="slug" label="Slug (pentru filtrare) *" error={errors.slug}>
                <input className={f.input} maxLength={255} placeholder="san-marco" {...bind('slug')} onChange={setSlug} />
              </Field>
            </div>
            {editing.id && editing.slug !== editing.original && (
              <p className={f.hint}>Atenție: linkurile vechi către acest brand (?brand={editing.original}) nu vor mai funcționa.</p>
            )}
            <div className={form.actions}>
              <button type="submit" className={f.submit} disabled={busy === 'save'}>
                {busy === 'save' ? 'Se salvează…' : 'Salvează'}
              </button>
              <button type="button" className={p.clear} onClick={() => setEditing(null)}>Renunță</button>
            </div>
          </form>
        </section>
      )}

      {brands === null ? (
        !error && <p role="status">Se încarcă brandurile…</p>
      ) : (
        <div className={p.scroll}>
          <table className={p.table}>
            <thead>
              <tr>
                <th scope="col">Nume</th>
                <th scope="col">Slug</th>
                <th scope="col" className={p.num}>Produse</th>
                <th scope="col"><span className="sr">Acțiuni</span></th>
              </tr>
            </thead>
            <tbody>
              {brands.map((x) => {
                const used = counts[x.id] ?? 0;
                return (
                  <tr key={x.id}>
                    <td className={p.name}>{x.name}</td>
                    <td className={p.sku}>{x.slug}</td>
                    <td className={p.num}>{used}</td>
                    <td>
                      <div className={p.actions}>
                        <button type="button" className={p.edit} onClick={() => open(x)} aria-label={`Modifică ${x.name}`}>Modifică</button>
                        {used > 0 ? (
                          <span className={f.hint}>Schimbă întâi brandul produselor</span>
                        ) : (
                          <button type="button" onClick={() => onDelete(x)} disabled={busy === x.id}
                                  aria-label={`Șterge ${x.name}`}>{busy === x.id ? 'Se șterge…' : 'Șterge'}</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {brands.length === 0 && <p className={p.none}>Nu există branduri.</p>}
        </div>
      )}
    </main>
  );
}
