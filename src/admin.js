import { send } from './auth';

// 409: the server's text is in English
const MESSAGES = {
  400: 'Verifică datele produsului.',
  403: 'Doar administratorii pot modifica produsele.',
  404: 'Produsul sau categoria nu mai există.',
  409: 'Există deja un produs cu acest cod.',
};

// below this, stock counts as low (dashboard + product filters)
export const LOW_STOCK = 5;

export const getProducts = () => send('GET', '/api/products', undefined, MESSAGES);

// ShopContext keeps only slugs; the form needs numeric ids
export const getCategories = () => send('GET', '/api/categories', undefined, MESSAGES);

export const getFinishes = () => send('GET', '/api/finishes', undefined, MESSAGES);

export const getProduct = (id) => send('GET', `/api/products/${id}`, undefined, MESSAGES);

export const createProduct = (data) => send('POST', '/api/products', data, MESSAGES);

export const updateProduct = (id, data) => send('PUT', `/api/products/${id}`, data, MESSAGES);

export const deleteProduct = (id) => send('DELETE', `/api/products/${id}`, undefined, MESSAGES);
