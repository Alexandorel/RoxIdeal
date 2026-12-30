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

const IMAGE = {
  403: 'Doar administratorii pot modifica produsele.',
  404: 'Produsul nu mai există.',
  413: 'Poza e prea mare (maxim 5 MB).',
};

export const MAX_IMAGE_MB = 5;

export const uploadImage = (id, file) => {
  const body = new FormData();
  body.append('file', file);
  return send('PUT', `/api/products/${id}/image`, body, IMAGE);
};

export const removeImage = (id) => send('DELETE', `/api/products/${id}/image`, undefined, IMAGE);

const CATEGORY_SAVE = {
  400: 'Verifică datele categoriei.',
  403: 'Doar administratorii pot modifica categoriile.',
  404: 'Categoria nu mai există.',
  409: 'Există deja o categorie cu acest slug.',
};

// same 409 status, different cause
const CATEGORY_DELETE = { ...CATEGORY_SAVE, 409: 'Categoria are produse. Mută-le întâi în altă categorie.' };

export const createCategory = (data) => send('POST', '/api/categories', data, CATEGORY_SAVE);

export const updateCategory = (id, data) => send('PUT', `/api/categories/${id}`, data, CATEGORY_SAVE);

export const deleteCategory = (id) => send('DELETE', `/api/categories/${id}`, undefined, CATEGORY_DELETE);

const BRAND_SAVE = {
  400: 'Verifică datele brandului.',
  403: 'Doar administratorii pot modifica brandurile.',
  404: 'Brandul nu mai există.',
  409: 'Există deja un brand cu acest nume sau slug.',
};

// same 409 status, different cause
const BRAND_DELETE = { ...BRAND_SAVE, 409: 'Brandul are produse. Schimbă-le întâi brandul.' };

export const getBrands = () => send('GET', '/api/brands', undefined, BRAND_SAVE);

export const createBrand = (data) => send('POST', '/api/brands', data, BRAND_SAVE);

export const updateBrand = (id, data) => send('PUT', `/api/brands/${id}`, data, BRAND_SAVE);

export const deleteBrand = (id) => send('DELETE', `/api/brands/${id}`, undefined, BRAND_DELETE);
