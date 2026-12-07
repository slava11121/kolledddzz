// 4.1 — запускать на library.html, не входя в аккаунт.
// Первый опыт. Затем нажмите «Взять» у Мастера и Маргариты.
function propagationDemo() {
    document.body.addEventListener('click', () => console.log('BODY'));
    document.getElementById('books').addEventListener('click', () => console.log('books'));
    document.querySelector('#books tbody').addEventListener('click', () => console.log('TBODY'));
    document.getElementById('catalog').addEventListener('click', () => console.log('catalog'));
    document.getElementById('catalog').addEventListener('click', () => console.log('catalog capture'), true);
}
// Ожидается: catalog capture, TBODY, books, catalog, BODY.
// Второй опыт после F5: нажмите ту же кнопку.
function stopDemo() {
    document.body.addEventListener('click', () => console.log('BODY'));
    document.querySelector('#books tbody').addEventListener('click', e => { console.log('TBODY'); e.stopPropagation(); });
}
// BODY не срабатывает. Остальные обработчики на самом tbody не блокируются.
// 4.2–4.5 находятся в library.js и app.js.
