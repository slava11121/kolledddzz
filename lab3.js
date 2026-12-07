// 3.1 — консоль на stand.html
{
    let tbody = document.querySelector('#books tbody');
    tbody.prepend(tbody.lastElementChild);
    let rows = Array.from(tbody.rows).sort((a,b) => a.cells[0].textContent.localeCompare(b.cells[0].textContent, 'ru'));
    tbody.append(...rows);
    let template = document.createElement('template'); template.innerHTML = '<li></li>';
    for (let title of ['Гиперион', 'Война и мир']) {
        let copy = template.content.cloneNode(true); copy.querySelector('li').textContent = title; document.getElementById('my-list').append(copy);
    }
}
// 3.2 — консоль на stand.html
{
    let button = document.getElementById('login-btn'); let login = document.getElementById('login');
    button.addEventListener('click', () => { login.classList.toggle('hidden'); button.textContent = login.classList.contains('hidden') ? 'Войти' : 'Закрыть'; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { login.classList.add('hidden'); button.textContent = 'Войти'; } });
    let heading = document.querySelector('h1');
    function first() { console.log('Первый обработчик'); }
    function second() { console.log('Второй обработчик'); }
    heading.addEventListener('click', first); heading.addEventListener('click', second); heading.removeEventListener('click', first);
    document.addEventListener('click', e => console.log(e.type, e.target.tagName, e.clientX, e.clientY));
}
// 3.3–3.5 выполнены в library.js и app.js.
// Проверки 3.3 запускать на library.html:
// console.log(library.find().length);
// console.log(library.find({query: 'БУЛ'}).map(b => b.title));
// console.log(library.find({genre: 'Повесть'}).length);
// console.log(library.find({query: 'гипер', genre: 'Роман'}).length);
// console.log(library.find({sortKey: 'title'}).map(b => b.title));
// console.log(library.find({sortKey: 'year', sortDir: -1})[0].title);
// console.log(library.books[0].title);
