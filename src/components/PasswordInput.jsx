import { useState } from 'react';
import s from './AuthLayout.module.css';

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={s.password}>
      <input {...props} type={visible ? 'text' : 'password'} className={s.input} />
      <button
        type="button"
        className={s.toggle}
        aria-label={visible ? 'Ascunde parola' : 'Arată parola'}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? 'Ascunde' : 'Arată'}
      </button>
    </div>
  );
}
