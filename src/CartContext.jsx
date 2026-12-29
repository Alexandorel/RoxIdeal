import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import * as api from './cart';

const CartContext = createContext(null);

const EMPTY = { items: [], count: 0, total: 0 };

export function CartProvider({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [cart, setCart] = useState(null);

  useEffect(() => {
    if (user === undefined) return;
    if (user === null) {
      setCart(null);
      return;
    }
    let ignore = false;
    api.getCart().then((c) => !ignore && setCart(c), () => {});
    return () => { ignore = true; };
  }, [user]);

  const toLogin = () => navigate(`/login?next=${encodeURIComponent(pathname + search)}`);

  const run = async (call) => {
    if (!user) return toLogin();
    try {
      const next = (await call()) ?? EMPTY;
      setCart(next);
      return next;
    } catch (err) {
      // tokenul a expirat: fără logout(), Login.jsx ar vedea user-ul vechi și ne-ar trimite înapoi
      if (err.status !== 401) throw err;
      await logout();
      toLogin();
    }
  };

  const quantityOf = (productId) => cart?.items.find((i) => i.productId === productId)?.quantity ?? 0;

  const add = (productId) => run(() => api.setQuantity(productId, quantityOf(productId) + 1));
  const setQuantity = (productId, quantity) => run(() => api.setQuantity(productId, quantity));
  const remove = (productId) => run(() => api.removeItem(productId));
  const clear = () => run(api.clearCart);
  const refresh = () => run(api.getCart);

  // added: opened by "Adaugă în coș"
  const [drawer, setDrawer] = useState({ open: false, added: false });
  const openDrawer = (added = false) => setDrawer({ open: true, added });
  const closeDrawer = () => setDrawer({ open: false, added: false });

  return (
    <CartContext.Provider
      value={{ cart, add, setQuantity, remove, clear, refresh, drawer, openDrawer, closeDrawer }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

export function useAddToCart(productId) {
  const { add, openDrawer } = useCart();
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState(null);

  const addToCart = async () => {
    setAdding(true);
    setNote(null);
    try {
      // no cart back = redirected to login
      if (await add(productId)) openDrawer(true);
    } catch (err) {
      setNote({ productId, error: true, text: err.message });
    } finally {
      setAdding(false);
    }
  };

  // pe ProductDetail, mesajul produsului anterior nu rămâne afișat după navigare la alt produs
  return { addToCart, adding, note: note?.productId === productId ? note : null };
}
