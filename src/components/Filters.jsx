import { useShop } from '../ShopContext';
import s from './Filters.module.css';

export default function Filters({ cat, fin, brands, brand, stock, fav, set, reset }) {
  const { products, categories, finishes } = useShop();
  const count = (id) => (id === 'toate' ? products.length : products.filter((p) => p.cat === id).length);
  const toggle = (key, list, id) => set(key, (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]).join(','));

  return (
    <aside aria-label="Filtre" className={s.panel}>
      <div className={s.head}>
        <h2>Filtre</h2>
        <button type="button" className={s.reset} onClick={reset}>Resetează</button>
      </div>
      <div className={`${s.group} ${s.cats}`}>
        <div className={s.label}>Categorie</div>
        {categories.map((c) => (
          <button key={c.id} type="button" className={s.cat} aria-pressed={cat === c.id} onClick={() => set('cat', c.id === 'toate' ? '' : c.id)}>
            <span>{c.label}</span>
            <span className={s.count}>{count(c.id)}</span>
          </button>
        ))}
      </div>
      <div className={s.group}>
        <div className={s.label}>Finisaj</div>
        <div className={s.chips}>
          {finishes.map((f) => (
            <button key={f.id} type="button" className={s.chip} aria-pressed={fin.includes(f.id)} onClick={() => toggle('fin', fin, f.id)}>
              <span className={`sw ${f.cls} ${s.dot}`} />
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {brands.length > 0 && (
        <div className={s.group}>
          <div className={s.label}>Brand</div>
          <div className={s.chips}>
            {brands.map((b) => (
              <button key={b.slug} type="button" className={s.chip} aria-pressed={brand.includes(b.slug)} onClick={() => toggle('brand', brand, b.slug)}>
                {b.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={s.group}>
        <div className={s.label}>Disponibilitate</div>
        <label className={s.check}>
          <input type="checkbox" checked={stock} onChange={() => set('stoc', stock ? '' : '1')} />
          Doar produse în stoc
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={fav} onChange={() => set('fav', fav ? '' : '1')} />
          Doar favorite
        </label>
      </div>
      <div className={s.promo}>
        <div className={s.promoTitle}>Nu știi cât îți trebuie?</div>
        <div className={s.promoText}>Pe pagina fiecărui riflaj vezi câți m² acoperă o bucată.</div>
      </div>
    </aside>
  );
}
