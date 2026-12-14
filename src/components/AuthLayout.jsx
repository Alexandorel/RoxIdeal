import { Link } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import s from './AuthLayout.module.css';

const BENEFITS = [
  {
    text: 'Partener oficial San Marco',
    icon: <><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>,
  },
  {
    text: 'Livrare gratuită peste [PRAG] lei',
    icon: <><path d="M3 6h11v10H3z" /><path d="M14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  },
  {
    text: 'Montaj prin Roxid Montaje',
    icon: <path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z" />,
  },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className={s.layout}>
      <section className={s.panel} aria-label="Despre Roxideal">
        <Link to="/" className={s.brand} aria-label="Roxideal — pagina principală">
          <img src={logo} alt="" />
          <span>Roxideal</span>
        </Link>

        <div className={s.message}>
          <p className={s.headline}>{title}</p>
          <p className={s.subtitle}>{subtitle}</p>
        </div>

        <ul className={s.benefits}>
          {BENEFITS.map((b) => (
            <li key={b.text}>
              <span className={s.icon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{b.icon}</svg>
              </span>
              {b.text}
            </li>
          ))}
        </ul>
      </section>

      <main className={s.main}>
        <div className={s.column}>
          <Link to="/" className={s.back}>← Înapoi la magazin</Link>
          {children}
        </div>
      </main>
    </div>
  );
}
