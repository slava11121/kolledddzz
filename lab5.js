// Практическая №5, пункт 5.2 — три опыта для консоли браузера.
// Откройте library.html через Live Server и вызовите по одному:
// await lab5Seed(); await lab5Missing(); await lab5NetworkError();
async function lab5Seed() {
  const res = await fetch('seed.json');
  console.log('seed.json:', 'status =', res.status, 'ok =', res.ok);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const json = await res.json();
  console.log('Книг:', json.books.length);
  console.log('Логины:', json.users.map(user => user.login));
}
async function lab5Missing() {
  const res = await fetch('nothing.json');
  console.log('nothing.json:', 'status =', res.status, 'ok =', res.ok);
}
async function lab5NetworkError() {
  try {
    await fetch('http://localhost:9/x.json');
  } catch (e) {
    console.log('Ошибка подключения:', e.name);
  }
}
