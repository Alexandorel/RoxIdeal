export const money = (n) =>
  n ? n.toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' lei' : '[PREȚ]';

export const catUrl = (id) => (id === 'toate' ? '/' : `/?cat=${id}`);

// "Plăci decorative" → "placi-decorative"; NFD splits ă/ș/ț into letter + accent mark
export const slugify = (text) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
