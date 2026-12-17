import { send } from './auth';

const MESSAGES = {
  400: 'Cantitate invalidă.',
  401: 'Autentifică-te ca să folosești coșul.',
  404: 'Produsul nu mai există.',
};

export const getCart = () => send('GET', '/api/cart', undefined, MESSAGES);

export const setQuantity = (productId, quantity) =>
  send('PUT', `/api/cart/items/${productId}`, { quantity }, MESSAGES);

export const removeItem = (productId) => send('DELETE', `/api/cart/items/${productId}`, undefined, MESSAGES);

export const clearCart = () => send('DELETE', '/api/cart', undefined, MESSAGES);
