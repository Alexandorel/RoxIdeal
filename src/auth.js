const MESSAGES = {
  400: 'Verifică datele introduse.',
  401: 'Email sau parolă greșite.',
  409: 'Există deja un cont cu acest email.',
};

const readCookie = (name) =>
  document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

const fail = (status, errors = {}, message = MESSAGES[status]) =>
  Object.assign(new Error(message || 'A apărut o eroare. Încearcă din nou.'), { status, errors });

export async function send(method, url, body, messages = MESSAGES) {
  let res;
  try {
    if (method !== 'GET' && !readCookie('XSRF-TOKEN')) await fetch('/api/auth/csrf');
    const form = body instanceof FormData;
    res = await fetch(url, {
      method,
      // FormData: the browser sets the multipart Content-Type itself
      headers: { ...(!form && { 'Content-Type': 'application/json' }), 'X-XSRF-TOKEN': readCookie('XSRF-TOKEN') ?? '' },
      body: form ? body : body && JSON.stringify(body),
    });
  } catch {
    throw fail(0);
  }
  if (res.ok) return res.status === 204 ? null : res.json();
  if (res.status === 429) {
    const minutes = Math.ceil(Number(res.headers.get('Retry-After')) / 60) || 15;
    throw fail(429, {}, `Prea multe încercări. Încearcă din nou peste ${minutes} min.`);
  }
  const problem = await res.json().catch(() => ({}));
  throw fail(res.status, problem.errors, messages[res.status] ?? problem.detail);
}

export const login = (email, password) => send('POST', '/api/auth/web/login', { email, password });

export const register = (data) => send('POST', '/api/auth/web/register', data);

export async function me() {
  try {
    return await send('GET', '/api/auth/me');
  } catch (err) {
    if (err.status === 401) return null;
    throw err;
  }
}

export async function logout() {
  try {
    await send('POST', '/api/auth/logout');
  } catch (err) {
    // cookie deja expirat → serverul dă 401, dar tot l-a șters: suntem delogați oricum
    if (err.status !== 401) throw err;
  }
}
