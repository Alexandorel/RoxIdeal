import { useState } from 'react';
import s from './QuantityInput.module.css';

// draft = what the user is typing; 
// null = show the server quantity
export default function QuantityInput({ quantity, stock, name, busy, onChange }) {
  const [draft, setDraft] = useState(null);
  const [limited, setLimited] = useState(false);

  // sent on Enter / blur
  const commit = async () => {
    if (draft === null) return;
    const n = Number(draft);
    const valid = Number.isInteger(n) && n >= 1;
    const next = Math.max(1, Math.min(n, stock));
    setLimited(valid && n > stock);
    if (valid && next !== quantity) {
      setDraft(String(next));
      await onChange(next);
    }
    setDraft(null);
  };

  const step = (delta) => {
    setLimited(false);
    onChange(quantity + delta);
  };

  return (
    <div className={s.wrap}>
      <div className={s.qty}>
        <button type="button" onClick={() => step(-1)} disabled={busy || quantity <= 1}
                aria-label={`Scade cantitatea pentru ${name}`}>−</button>
        <input type="number" inputMode="numeric" min={1} max={stock} value={draft ?? quantity}
               onChange={(e) => { setDraft(e.target.value); setLimited(false); }}
               onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()}
               aria-label={`Cantitate pentru ${name}`} />
        <button type="button" onClick={() => step(1)} disabled={busy || quantity >= stock}
                aria-label={`Crește cantitatea pentru ${name}`}>+</button>
      </div>
      {limited && <span role="status" className={s.note}>Maxim {stock} în stoc</span>}
    </div>
  );
}
