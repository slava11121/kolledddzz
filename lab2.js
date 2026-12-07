// Выполнять на чистом stand.html. Сначала вставить data.js в консоль.
// 2.1
{
    document.querySelector('h1').textContent = 'Библиотека колледжа';
    document.getElementById('year').textContent = new Date().getFullYear();
    let auth = document.getElementById('auth');
    auth.textContent = 'Здравствуйте, Анна! ';
    auth.insertAdjacentHTML('beforeend', '<a href="#">Выйти</a>');
    auth.textContent = 'Здравствуйте, <b>Анна</b>! ';
    auth.insertAdjacentHTML('beforeend', '<a href="#">Выйти</a>');
    console.log(auth.textContent);
    // textContent показывает теги как текст, innerHTML разбирает их как разметку.
    auth.innerHTML = 'Здравствуйте, <b>Анна</b>! ';
    auth.insertAdjacentHTML('beforeend', '<a href="#">Выйти</a>');
}
// 2.2
{
    console.log(Array.from(document.querySelectorAll('th[data-sort]')).map(th => th.dataset.sort));
    document.querySelectorAll('.take').forEach(btn => btn.setAttribute('title', btn.disabled ? 'Книга выдана' : 'Взять книгу'));
    let row = document.querySelector('tr[data-id="6"]'); row.dataset.available = 'true';
    let btn = row.querySelector('.take'); btn.disabled = false; btn.textContent = 'Взять'; btn.title = 'Взять книгу';
    // B
    function convertDataset(row) {
        let result = {...row.dataset};
        for (let key in result) {
            let val = result[key];
            if (val === 'true' || val === 'false') result[key] = val === 'true';
            else if (val.trim() !== '' && !Number.isNaN(Number(val))) result[key] = Number(val);
        }
        return result;
    }
    console.log({...row.dataset}, convertDataset(row));
}
// 2.3
{
    let rows = document.querySelectorAll('tr.book');
    rows.forEach(row => { if (Number(row.querySelector('.rating').textContent) >= 4.5) row.classList.add('highlight'); });
    let login = document.getElementById('login'); login.classList.remove('hidden'); login.classList.add('hidden');
    console.log(rows[0].classList.contains('highlight'), rows[0].className);
    let unavailable = document.querySelectorAll('tr.book[data-available="false"]');
    unavailable.forEach(row => row.style.opacity = '0.5');
    unavailable.forEach(row => row.style.removeProperty('opacity'));
    // B
    rows.forEach((row, i) => { if (i % 2 === 0) row.classList.add('odd'); });
    let style = document.createElement('style'); style.textContent = '.odd { background: #f4f4f4; }'; document.head.append(style);
}
// 2.4
{
    let list = document.getElementById('my-list');
    function li(title) { let el = document.createElement('li'); el.textContent = title; return el; }
    list.append(li('Гиперион')); list.prepend(li('Война и мир'));
    list.firstElementChild.after(li('Собачье сердце')); list.lastElementChild.remove();
    list.children[1].replaceWith(li('Солярис'));
    let tbody = document.querySelector('#books tbody'); let copy = tbody.firstElementChild.cloneNode(true);
    copy.dataset.id = '7'; copy.querySelector('.title').textContent = 'Копия'; tbody.append(copy);
}
// 2.4 B — отдельный опыт, запускать после F5
function adjacentDemo() {
    let list = document.getElementById('my-list');
    list.insertAdjacentHTML('beforebegin', '<p>Перед списком</p>');
    list.insertAdjacentHTML('afterbegin', '<li>Война и мир</li>');
    list.insertAdjacentHTML('beforeend', '<li>Гиперион</li>');
    list.insertAdjacentHTML('afterend', '<p>После списка</p>');
    list.firstElementChild.insertAdjacentHTML('afterend', '<li>Собачье сердце</li>');
    list.lastElementChild.remove(); list.children[1].insertAdjacentHTML('beforebegin', '<li>Солярис</li>'); list.children[2].remove();
    let tbody = document.querySelector('#books tbody');
    let clone = tbody.firstElementChild.cloneNode(true); clone.dataset.id = '7'; clone.querySelector('.title').textContent = 'Копия';
    tbody.insertAdjacentHTML('beforeend', clone.outerHTML);
}
// 2.5
function createRow(book) {
    let row = document.createElement('tr'); row.className = 'book';
    Object.assign(row.dataset, {id: book.id, genre: book.genre, available: book.available});
    for (let key of ['title', 'author', 'year', 'genre', 'rating']) {
        let cell = document.createElement('td'); cell.className = key; cell.textContent = book[key];
        // B
        if (key === 'rating') { cell.dataset.value = book.rating; let n = Math.round(book.rating); cell.textContent = '★'.repeat(n) + '☆'.repeat(5-n); if (book.rating >= 4.7) cell.classList.add('top'); }
        row.append(cell);
    }
    let td = document.createElement('td'); let btn = document.createElement('button'); btn.type = 'button'; btn.className = 'take'; btn.disabled = !book.available; btn.textContent = book.available ? 'Взять' : 'Выдана'; td.append(btn); row.append(td); return row;
}
function renderCatalog(list) { document.querySelector('#books tbody').replaceChildren(...list.map(createRow)); }
renderCatalog(books);
renderCatalog(books.filter(b => b.available));
renderCatalog(books.filter(b => b.genre === 'Роман'));
renderCatalog([...books].sort((a,b) => b.year-a.year));
renderCatalog([]);
renderCatalog([{...books[0], title: '<i>Тест</i>'}]); // теги отображаются буквально
console.log(document.querySelector('#books .title').textContent);
renderCatalog(books);
// 2.6
function renderMyBooks(userId) {
    let list = document.getElementById('my-list'); list.replaceChildren();
    for (let loan of loans.filter(l => l.userId === userId && l.returnedAt === null)) {
        let li = document.createElement('li'); li.dataset.bookId = loan.bookId;
        li.textContent = books.find(b => b.id === loan.bookId).title + ' — взята ' + loan.takenAt; list.append(li);
    }
    // B
    let history = document.getElementById('history');
    if (!history) { let h = document.createElement('h3'); h.textContent = 'История'; history = document.createElement('ul'); history.id = 'history'; list.after(h, history); }
    history.replaceChildren();
    for (let loan of loans.filter(l => l.userId === userId && l.returnedAt !== null)) {
        let li = document.createElement('li'); li.textContent = books.find(b => b.id === loan.bookId).title + ' — ' + '★'.repeat(loan.rating || 0) + '☆'.repeat(5 - (loan.rating || 0)); history.append(li);
    }
}
renderMyBooks(1); console.log(document.getElementById('my-list').textContent);
renderMyBooks(2); console.log(document.getElementById('my-list').textContent);
renderMyBooks(99); console.log(document.getElementById('my-list').textContent);
renderMyBooks(1);
