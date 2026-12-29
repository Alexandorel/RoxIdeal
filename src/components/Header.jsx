import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { catUrl } from '../format';
import { useShop } from '../ShopContext';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import CartDrawer from './CartDrawer';
import logo from '../assets/logo.jpg';
import s from './Header.module.css';

export default function Header() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { favs, categories } = useShop();
  const { user, logout } = useAuth();
  const cat = params.get('cat') || 'toate';
  const favCount = Object.keys(favs).length;
  const { cart, drawer, openDrawer, closeDrawer } = useCart();
  const cartCount = cart?.count ?? 0;
  const [open, setOpen] = useState(false);
  const accountRef = useRef(null);
  const closeTimer = useRef(null);

  const openMenu = () => { clearTimeout(closeTimer.current); setOpen(true); };
  const closeMenu = () => { clearTimeout(closeTimer.current); setOpen(false); };
  // delay: the mouse crosses a small gap between the link and the menu
  const closeSoon = () => { clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setOpen(false), 150); };

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.key === 'Escape' || (e.type === 'mousedown' && !accountRef.current.contains(e.target))) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const toShop = (p, replace) => navigate({ pathname: '/', search: p.toString() }, { replace });
  const onSearch = (e) => {
    const p = new URLSearchParams(params);
    if (e.target.value) p.set('q', e.target.value);
    else p.delete('q');
    toShop(p, pathname === '/');
  };

  return (
    <>
      <div className={s.topbar}>Partener oficial San Marco · Livrare gratuită peste [PRAG] lei · Montaj prin Roxid Montaje</div>
      <header className={s.header}>
        <div className={`container ${s.bar}`}>
          <Link to="/" className={s.brand} aria-label="Roxideal — pagina principală">
            <img src={logo} alt="" />
            <span>Roxideal</span>
          </Link>
          <form role="search" className={s.search} onSubmit={(e) => { e.preventDefault(); toShop(params, false); }}>
            <label htmlFor="cauta" className="sr">Caută produse</label>
            <input id="cauta" type="search" value={params.get('q') || ''} onChange={onSearch} placeholder="Caută riflaje, vopsele, profile…" />
            <button type="submit" aria-label="Caută">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            </button>
          </form>
          <div className={s.actions}>
            <div className={s.accountWrap} ref={accountRef}
                 onMouseEnter={openMenu} onMouseLeave={closeSoon} onFocus={openMenu}
                 onBlur={(e) => !accountRef.current.contains(e.relatedTarget) && closeMenu()}>
              <Link to={user ? '/cont' : '/login'} className={s.account} aria-expanded={open} aria-controls="account-menu"
                    aria-label={user ? `Contul meu, ${user.firstName}` : undefined} onClick={closeMenu}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
                Contul meu
              </Link>
              {open && (
                <div id="account-menu" className={s.accountMenu}>
                  {user ? (
                    <p className={s.hello}>Salut, {user.firstName}</p>
                  ) : (
                    <div className={s.menuIntro}>
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="10" r="3.2" /><path d="M6.2 18.6c1.3-2.3 3.4-3.6 5.8-3.6s4.5 1.3 5.8 3.6" /></svg>
                      <p>Intră în contul tău Roxideal pentru a comanda mai rapid și a-ți urmări comenzile.</p>
                    </div>
                  )}
                  {user ? (
                    <ul className={s.menuList}>
                      <li><Link to="/cont" className={s.menuItem} onClick={closeMenu}>Contul meu</Link></li>
                      <li><Link to="/comenzi" className={s.menuItem} onClick={closeMenu}>Comenzile mele</Link></li>
                      {user.role === 'ADMIN' && (
                        <li><Link to="/admin" className={s.menuItem} onClick={closeMenu}>Administrare</Link></li>
                      )}
                      <li className={s.menuSep}>
                        <button type="button" className={`${s.menuItem} ${s.menuLogout}`}
                                onClick={async () => { closeMenu(); await logout(); navigate('/login'); }}>Ieșire</button>
                      </li>
                    </ul>
                  ) : (
                    <div className={s.menuActions}>
                      <Link to="/login" className={s.menuLogin} onClick={closeMenu}>Intră în cont</Link>
                      <Link to="/register" className={s.menuRegister} onClick={closeMenu}>Cont nou</Link>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Link to="/?fav=1" className={s.favs} aria-label={`Favorite, ${favCount} produse`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
              Favorite ({favCount})
            </Link>
            <button type="button" className={s.cart} aria-haspopup="dialog" onClick={() => openDrawer()}
                    aria-label={`Coșul de cumpărături, ${cartCount} produse`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" /><circle cx="9.5" cy="20" r="1.3" /><circle cx="17.5" cy="20" r="1.3" /></svg>
              Coș
              <span className={s.badge}>{cartCount}</span>
            </button>
            <CartDrawer open={drawer.open} added={drawer.added} onClose={closeDrawer} />
          </div>
        </div>
        <nav aria-label="Categorii" className={s.nav}>
          <div className={`container ${s.navRow}`}>
            {categories.map((c) => (
              <Link key={c.id} to={catUrl(c.id)} className={s.navLink} aria-current={pathname === '/' && cat === c.id ? 'page' : undefined}>
                {c.label}
              </Link>
            ))}
            <a href="#proiecte" className={`${s.navLink} ${s.extra} ${s.push}`}>Proiecte realizate</a>
            <a href="#contact" className={`${s.navLink} ${s.extra}`}>Contact</a>
          </div>
        </nav>
      </header>
    </>
  );
}
