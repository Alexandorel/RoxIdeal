const MESSAGES = {
  400: 'Verifică datele introduse.',
  401: 'Email sau parolă greșite.',
};

const readCookie = (name) =>
  document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

const fail = (status, errors = {}) =>
  Object.assign(new Error(MESSAGES[status] || 'A apărut o eroare. Încearcă din nou.'), { status, errors });

export async function login(email, password) {
  let res;
  try {
    await fetch('/api/auth/csrf');
    res = await fetch('/api/auth/web/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': readCookie('XSRF-TOKEN') ?? '' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw fail(0);
  }
  if (res.ok) return res.json();
  const problem = await res.json().catch(() => ({}));
  throw fail(res.status, problem.errors);
}
