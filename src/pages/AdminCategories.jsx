import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useShop } from '../ShopContext';
import { createCategory, deleteCategory, getCategories, getProducts, updateCategory } from '../admin';
import f from '../components/AuthLayout.module.css';
import a from './Account.module.css';
import c from './Cart.module.css';
import p from './AdminProducts.module.css';
import form from './AdminProductForm.module.css';

const slugify = (text) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function Field({ name, label, error, children }) {
  return (
    <div className={f.field}>
      <label htmlFor={`cat-${name}`}>{label}</label>
      {children}
      {error && <span id={`cat-${name}-error`} className={f.error}>{error}</span>}
    </div>
  );
}

export default function AdminCategories() {
  const { logout } = useAuth();
  const { reload } = useShop();
  const [categories, setCategories] = useState(null);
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
    Promise.all([getCategories(), getProducts()]).then(([cs, ps]) => {
      if (ignore) return;
      setCategories(cs.sort((x, y) => x.id - y.id));
      setCounts(ps.reduce((acc, x) => ({ ...acc, [x.category?.id]: (acc[x.category?.id] ?? 0) + 1 }), {}));
    }, (err) => !ignore && fail(err));
    return () => { ignore = true; };
  }, []);

  const open = (cat) => {
    // auto: the slug follows the name until edited by hand (new categories only)
    setEditing(cat ? { ...cat, original: cat.slug } : { name: '', slug: '', title: '', auto: true });
    setErrors({});
    setMessage('');
    setNotice('');
  };

  const setName = (e) => {
    const name = e.target.value;
    setEditing((v) => ({ ...v, name, ...(v.auto && { slug: slugify(name) }) }));
  };
  const setField = (key) => (e) => setEditing((v) => ({ ...v, [key]: e.target.value, ...(key === 'slug' && { auto: false }) }));

  const bind = (name) => ({
    id: `cat-${name}`,
    value: editing[name],
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `cat-${name}-error` : undefined,
  });

  const onSave = async (e) => {
    e.preventDefault();
    if (busy) return;
    const body = { name: editing.name.trim(), slug: editing.slug.trim(), title: editing.title.trim() };
    setBusy('save');
    setErrors({});
    setMessage('');
    try {
      const saved = editing.id ? await updateCategory(editing.id, body) : await createCategory(body);
      setCategories((list) => (editing.id ? list.map((x) => (x.id === saved.id ? saved : x)) : [...list, saved]));
      setEditing(null);
      setNotice(`Categorie salvată: ${saved.name}`);
      reload();
    } catch (err) {
      if (err.status === 401) return logout();
      setErrors(err.status === 409 ? { slug: err.message } : err.errors || {});
      setMessage(err.message);
    } finally {
      setBusy(null);
    }
  };

  const onDelete = async (cat) => {
    if (busy || !window.confirm(`Ștergi categoria „${cat.name}”?`)) return;
    setBusy(cat.id);
    setError('');
    setNotice('');
    try {
      await deleteCategory(cat.id);
      setCategories((list) => list.filter((x) => x.id !== cat.id));
      if (editing?.id === cat.id) setEditing(null);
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
        <h1 className={c.title}>Categorii</h1>
        <button type="button" className={p.add} onClick={() => open(null)}>+ Categorie nouă</button>
      </div>

      {notice && <p className={f.notice} role="status">{notice}</p>}
      {error && <p className={f.alert} role="alert">{error}</p>}

      {editing && (
        <section className={a.card} aria-labelledby="cat-form-title">
          <h2 id="cat-form-title" className={a.heading}>{editing.id ? `Modifică: ${editing.original}` : 'Categorie nouă'}</h2>
          <form className={f.form} onSubmit={onSave} noValidate>
            {message && <p className={f.alert} role="alert">{message}</p>}
            <div className={form.grid}>
              <Field name="name" label="Nume *" error={errors.name}>
                <input className={f.input} maxLength={255} placeholder="Plăci decorative" {...bind('name')} onChange={setName} />
              </Field>
              <Field name="slug" label="Slug (pentru filtrare) *" error={errors.slug}>
                <input className={f.input} maxLength={255} placeholder="placi-decorative" {...bind('slug')} onChange={setField('slug')} />
              </Field>
              <Field name="title" label="Titlu în catalog *" error={errors.title}>
                <input className={f.input} maxLength={255} placeholder="Plăci decorative pentru pereți" {...bind('title')} onChange={setField('title')} />
              </Field>
            </div>
            {editing.id && editing.slug !== editing.original && (
              <p className={f.hint}>Atenție: linkurile vechi către această categorie (?cat={editing.original}) nu vor mai funcționa.</p>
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

      {categories === null ? (
        !error && <p role="status">Se încarcă categoriile…</p>
      ) : (
        <div className={p.scroll}>
          <table className={p.table}>
            <thead>
              <tr>
                <th scope="col">Nume</th>
                <th scope="col">Slug</th>
                <th scope="col">Titlu</th>
                <th scope="col" className={p.num}>Produse</th>
                <th scope="col"><span className="sr">Acțiuni</span></th>
              </tr>
            </thead>
            <tbody>
              {categories.map((x) => {
                const used = counts[x.id] ?? 0;
                return (
                  <tr key={x.id}>
                    <td className={p.name}>{x.name}</td>
                    <td className={p.sku}>{x.slug}</td>
                    <td>{x.title}</td>
                    <td className={p.num}>{used}</td>
                    <td>
                      <div className={p.actions}>
                        <button type="button" className={p.edit} onClick={() => open(x)} aria-label={`Modifică ${x.name}`}>Modifică</button>
                        {used > 0 ? (
                          <span className={f.hint}>Mută întâi produsele</span>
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
          {categories.length === 0 && <p className={p.none}>Nu există categorii.</p>}
        </div>
      )}
    </main>
  );
}
