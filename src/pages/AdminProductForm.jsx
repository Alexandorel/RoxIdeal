import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useShop } from '../ShopContext';
import { createProduct, getBrands, getCategories, getFinishes, getProduct, updateProduct } from '../admin';
import f from '../components/AuthLayout.module.css';
import a from './Account.module.css';
import c from './Cart.module.css';
import s from './AdminProductForm.module.css';

const UNITS = [['BUC', 'bucată'], ['KG', 'kg'], ['M', 'metru'], ['MP', 'm²'], ['L', 'litru']];

// classes from global.css
const SWATCHES = [
  ['sw-oak', 'Stejar'], ['sw-walnut', 'Nuc'], ['sw-black', 'Negru'], ['sw-white', 'Alb'], ['sw-grey', 'Gri'],
  ['sw-oakfelt', 'Stejar pe pâslă'], ['sw-marmo', 'Marmorino'], ['sw-cadoro', 'Cadoro'], ['sw-paint', 'Vopsea'],
  ['sw-primer', 'Grund'], ['sw-profile', 'Profil'], ['sw-glue', 'Adeziv'], ['sw-clips', 'Cleme'],
];

const EMPTY = {
  name: '', sku: '', price: '', stock: '0', unit: 'BUC', categoryId: '', finishId: '', brandId: '', spec: '',
  tag: '', coverage: '', swatch: '', description: '', care: '', specs: [], imageUrl: null,
};

const toForm = (p) => ({
  name: p.name, sku: p.sku, price: String(p.price), stock: String(p.stock), unit: p.unit,
  categoryId: String(p.category?.id ?? ''), finishId: String(p.finish?.id ?? ''),
  brandId: String(p.brand?.id ?? ''), spec: p.spec ?? '', tag: p.tag ?? '', coverage: p.coverage == null ? '' : String(p.coverage),
  swatch: p.swatch ?? '', description: p.description ?? '', care: p.care ?? '', specs: p.specs ?? [], imageUrl: p.imageUrl,
});

// Romanian decimal comma; '' → null, garbage → NaN
const num = (v) => (v.trim() === '' ? null : Number(v.trim().replace(',', '.')));
const text = (v) => v.trim() || null;

// module level: defined inside the form, inputs would remount and lose focus on each keystroke
function Field({ name, label, error, children }) {
  return (
    <div className={f.field}>
      <label htmlFor={`p-${name}`}>{label}</label>
      {children}
      {error && <span id={`p-${name}-error`} className={f.error}>{error}</span>}
    </div>
  );
}

export default function AdminProductForm() {
  return <ProductForm />;
}

function ProductForm() {
  const { id } = useParams();
  const { logout } = useAuth();
  const { reload } = useShop();
  const navigate = useNavigate();
  // the list's filters and sort, so we return to the same view
  const back = `/admin/produse${useLocation().state?.search ?? ''}`;
  const [form, setForm] = useState(id ? null : EMPTY);
  const [categories, setCategories] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [brands, setBrands] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const fail = (err) => {
    if (err.status === 401) return logout();
    setErrors(err.status === 409 ? { sku: err.message } : err.errors || {});
    setMessage(err.message);
  };

  useEffect(() => {
    let ignore = false;
    Promise.all([getCategories(), getFinishes(), getBrands(), id ? getProduct(id) : null]).then(
      ([cs, fs, bs, p]) => {
        if (ignore) return;
        setCategories(cs);
        setFinishes(fs);
        setBrands(bs);
        if (p) setForm(toForm(p));
      },
      (err) => !ignore && fail(err),
    );
    return () => { ignore = true; };
  }, [id]);

  const set = (name) => (e) => setForm((v) => ({ ...v, [name]: e.target.value }));
  const setSpec = (i, key) => (e) =>
    setForm((v) => ({ ...v, specs: v.specs.map((x, j) => (j === i ? { ...x, [key]: e.target.value } : x)) }));

  const bind = (name) => ({
    id: `p-${name}`,
    value: form[name],
    onChange: set(name),
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `p-${name}-error` : undefined,
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const price = num(form.price);
    const stock = num(form.stock);
    const coverage = num(form.coverage);
    const local = {};
    if (Number.isNaN(price)) local.price = 'Introdu un număr, de ex. 89,50';
    if (!Number.isInteger(stock) || stock < 0) local.stock = 'Introdu un număr întreg, 0 sau mai mare';
    if (Number.isNaN(coverage)) local.coverage = 'Introdu un număr, de ex. 0,354';
    if (Object.keys(local).length) {
      setErrors(local);
      setMessage('Verifică datele produsului.');
      return;
    }

    const body = {
      name: form.name.trim(), sku: form.sku.trim(), price, stock, unit: form.unit,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      finishId: form.finishId ? Number(form.finishId) : null,
      brandId: form.brandId ? Number(form.brandId) : null, spec: text(form.spec), tag: text(form.tag), coverage, swatch: text(form.swatch),
      description: text(form.description), care: text(form.care),
      imageUrl: form.imageUrl, // not editable yet: keep what the product had
      specs: form.specs.map((x) => ({ label: x.label.trim(), value: x.value.trim() })),
    };

    setSending(true);
    setErrors({});
    setMessage('');
    try {
      const saved = id ? await updateProduct(id, body) : await createProduct(body);
      reload();
      navigate(back, { state: { notice: `Produs salvat: ${saved.name}` } });
    } catch (err) {
      fail(err);
      setSending(false);
    }
  };

  if (!form) {
    return (
      <main className={`container ${c.page}`}>
        {message ? <p className={f.alert} role="alert">{message}</p> : <p role="status">Se încarcă produsul…</p>}
        <Link to={back} className={c.back}>← Înapoi la produse</Link>
      </main>
    );
  }

  return (
    <main className={`container ${c.page}`}>
      <h1 className={c.title}>{id ? `Modifică: ${form.name}` : 'Produs nou'}</h1>
      <Link to={back} className={c.back}>← Înapoi la produse</Link>

      <form className={f.form} onSubmit={onSubmit} noValidate>
        {message && <p className={f.alert} role="alert">{message}</p>}

        <section className={a.card} aria-labelledby="basics-title">
          <h2 id="basics-title" className={a.heading}>Date de bază</h2>
          <div className={s.grid}>
            <Field name="name" error={errors.name} label="Nume *"><input className={f.input} maxLength={255} {...bind('name')} /></Field>
            <Field name="sku" error={errors.sku} label="Cod produs *"><input className={f.input} maxLength={255} {...bind('sku')} /></Field>
            <Field name="price" error={errors.price} label="Preț (lei) *">
              <input className={f.input} inputMode="decimal" placeholder="89,50" {...bind('price')} />
            </Field>
            <Field name="stock" error={errors.stock} label="Stoc *"><input className={f.input} inputMode="numeric" {...bind('stock')} /></Field>
            <Field name="unit" error={errors.unit} label="Unitate *">
              <select className={f.input} {...bind('unit')}>
                {UNITS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field name="categoryId" error={errors.categoryId} label="Categorie *">
              <select className={f.input} {...bind('categoryId')}>
                <option value="">Alege…</option>
                {categories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </Field>
          </div>
        </section>

        <section className={a.card} aria-labelledby="details-title">
          <h2 id="details-title" className={a.heading}>Detalii</h2>
          <div className={s.grid}>
            <Field name="finishId" error={errors.finishId} label="Finisaj">
              <select className={f.input} {...bind('finishId')}>
                <option value="">Fără</option>
                {finishes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </Field>
            <Field name="brandId" error={errors.brandId} label="Brand">
              <select className={f.input} {...bind('brandId')}>
                <option value="">Fără</option>
                {brands.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </Field>
            <Field name="spec" error={errors.spec} label="Specificație scurtă">
              <input className={f.input} maxLength={255} placeholder="2800 × 120 × 12 mm" {...bind('spec')} />
            </Field>
            <Field name="tag" error={errors.tag} label="Etichetă">
              <input className={f.input} maxLength={255} placeholder="Nou" {...bind('tag')} />
            </Field>
            <Field name="coverage" error={errors.coverage} label="Acoperire (m² pe bucată)">
              <input className={f.input} inputMode="decimal" placeholder="0,336" {...bind('coverage')} />
            </Field>
            <Field name="swatch" error={errors.swatch} label="Culoare afișaj">
              <div className={s.swatchRow}>
                <select className={f.input} {...bind('swatch')}>
                  <option value="">Fără</option>
                  {SWATCHES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <span className={`${s.swatch} ${form.swatch}`} aria-hidden="true" />
              </div>
            </Field>
          </div>
          <div className={f.form}>
            <Field name="description" error={errors.description} label="Descriere">
              <textarea className={`${f.input} ${s.textarea}`} maxLength={2000} {...bind('description')} />
            </Field>
            <Field name="care" error={errors.care} label="Montaj și întreținere">
              <textarea className={`${f.input} ${s.textarea}`} maxLength={2000} {...bind('care')} />
            </Field>
          </div>
        </section>

        <section className={a.card} aria-labelledby="specs-title">
          <h2 id="specs-title" className={a.heading}>Specificații</h2>
          {form.specs.length === 0 && <p className={f.hint}>Niciun rând. Exemplu: Grosime — 12 mm.</p>}
          {form.specs.map((x, i) => {
            const labelError = errors[`specs[${i}].label`];
            const valueError = errors[`specs[${i}].value`];
            return (
              <div key={i} className={s.specRow}>
                <input className={f.input} maxLength={255} value={x.label} onChange={setSpec(i, 'label')}
                       placeholder="Etichetă" aria-label={`Etichetă specificație ${i + 1}`} aria-invalid={!!labelError} />
                <input className={f.input} maxLength={255} value={x.value} onChange={setSpec(i, 'value')}
                       placeholder="Valoare" aria-label={`Valoare specificație ${i + 1}`} aria-invalid={!!valueError} />
                <button type="button" className={s.remove} aria-label={`Șterge specificația ${i + 1}`}
                        onClick={() => setForm((v) => ({ ...v, specs: v.specs.filter((_, j) => j !== i) }))}>✕</button>
                {(labelError || valueError) && <span className={`${f.error} ${s.specError}`}>{labelError || valueError}</span>}
              </div>
            );
          })}
          <button type="button" className={s.addSpec}
                  onClick={() => setForm((v) => ({ ...v, specs: [...v.specs, { label: '', value: '' }] }))}>
            + Adaugă specificație
          </button>
        </section>

        <div className={s.actions}>
          <button type="submit" className={f.submit} disabled={sending}>{sending ? 'Se salvează…' : 'Salvează produsul'}</button>
          <Link to={back} className={c.back}>Renunță</Link>
        </div>
      </form>
    </main>
  );
}
