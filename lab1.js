// 1.1
{
    console.log(location.href);
    console.log(location.pathname.split('/').pop());
    console.log(navigator.language);
    console.log(window.innerWidth, window.innerHeight);
    console.log(navigator.onLine);

    let name = prompt('Введите имя');
    console.log(name === null ? 'Аноним' : name);

    setTimeout(() => {
        location.hash = 'my';
        setTimeout(() => location.hash = 'catalog', 3000);
    }, 3000);

    // B
    let n = 0;
    let timer = setInterval(() => {
        n++;
        console.log('Вы на странице ' + n + ' с');
        if (n === 10) clearInterval(timer);
    }, 1000);
}

// 1.2
{
    let nav = document.querySelector('nav');
    console.log('nav', nav.childNodes.length, nav.children.length);

    // childNodes включает текст и переносы строк, children только элементы.
    for (let selector of ['#my-list', '#my', 'main']) {
        let el = document.querySelector(selector);
        console.log(selector, el.childNodes.length, el.children.length);
    }

    let list = document.getElementById('my-list');
    console.log(list.firstChild ? list.firstChild.nodeType : null);
    console.log(list.lastChild ? list.lastChild.nodeType : null);
}

// 1.2 B
function countNodes(node) {
    let result = {1: 0, 3: 0};
    result[node.nodeType] = (result[node.nodeType] || 0) + 1;
    for (let child of node.childNodes) {
        let counts = countNodes(child);
        for (let type in counts) {
            result[type] = (result[type] || 0) + counts[type];
        }
    }
    return result;
}
console.log(countNodes(document.querySelector('main')));

// 1.3
{
    const table = document.getElementById('books');
    let headers = Array.from(table.tHead.rows[0].cells);
    let names = headers.map(cell => cell.textContent.trim());
    console.log(names);

    let title = headers.findIndex(cell => cell.dataset.sort === 'title' || cell.textContent.toLowerCase().includes('название'));
    let author = headers.findIndex(cell => cell.dataset.sort === 'author' || cell.textContent.toLowerCase().includes('автор'));
    let year = headers.findIndex(cell => cell.dataset.sort === 'year' || cell.textContent.toLowerCase().includes('год'));
    let body = table.tBodies[0];
    let rows = body.rows;

    console.log(rows[2].cells[author].textContent.trim());

    for (let row of rows) {
        console.log(row.cells[title].textContent.trim() + ' — ' + row.cells[year].textContent.trim());
    }

    console.log(body.lastElementChild.cells[title].textContent.trim());

    let row = body.firstElementChild;
    while (row) {
        console.log(row.dataset.id);
        row = row.nextElementSibling;
    }

    // B
    let min = rows[0];
    for (let row of rows) {
        if (Number(row.cells[year].textContent) < Number(min.cells[year].textContent)) {
            min = row;
        }
    }
    console.log(min.cells[title].textContent.trim() + ' (' + min.cells[year].textContent.trim() + ')');
}

// 1.4
function bookColumn(name, text) {
    let headers = Array.from(document.querySelectorAll('#books thead th'));
    return headers.findIndex(th => th.dataset.sort === name || th.textContent.toLowerCase().includes(text));
}

function bookTitle(row) {
    return row.cells[bookColumn('title', 'название')].textContent.trim();
}

function bookStatus(row) {
    if (row.dataset.status) return row.dataset.status.toLowerCase();
    if (row.dataset.available !== undefined) return row.dataset.available === 'true' || row.dataset.available === '1' ? 'available' : 'issued';
    if (row.classList.contains('available')) return 'available';
    if (row.classList.contains('issued') || row.classList.contains('borrowed')) return 'issued';
    let i = bookColumn('status', 'статус');
    return i === -1 ? '' : row.cells[i].textContent.trim().toLowerCase();
}

{
    let rows = Array.from(document.querySelectorAll('#books tbody tr.book'));
    let available = rows.filter(row => ['available', 'доступна', 'доступно', 'в наличии', 'свободна'].includes(bookStatus(row)));
    let issued = rows.filter(row => ['issued', 'borrowed', 'выдана', 'выдано', 'на руках'].includes(bookStatus(row)));

    // 1
    console.log(rows.map(bookTitle));
    // 2
    console.log(available.length);
    // 3
    console.log(issued.map(bookTitle));
    // 4
    console.log(document.querySelectorAll('#books tr.book[data-genre="Фантастика"]'));
    // 5
    let author = bookColumn('author', 'автор');
    console.log(rows.filter(row => row.cells[author].textContent.toLowerCase().includes('булгаков')));
    // 6
    console.log(document.querySelector('#books tbody:last-child tr:last-child'));
    // 7
    console.log(document.querySelectorAll('#books tbody tr:nth-child(even)'));
    // 8
    console.log(document.querySelectorAll('th[data-sort]'));
    // 9
    console.log(document.querySelectorAll('a[href^="#"]'));
    // 10
    console.log(document.querySelectorAll('#add-form [required]'));
}

// 1.4 B
function titlesByGenre(genre) {
    let rows = Array.from(document.querySelectorAll('tr.book[data-genre]'));
    return rows.filter(row => row.dataset.genre === genre).map(bookTitle);
}
{
    let genres = new Set(Array.from(document.querySelectorAll('tr.book[data-genre]')).map(row => row.dataset.genre));
    for (let genre of genres) console.log(genre, titlesByGenre(genre));
}

// 1.5
// После F5 выполнить первый способ в консоли.
function clearBooks1() {
    document.querySelectorAll('tr.book').forEach(row => row.remove());
    console.log(document.getElementsByClassName('book').length);
}

// После следующего F5 выполнить второй способ.
function clearBooks2() {
    let books = document.getElementsByClassName('book');
    while (books.length > 0) {
        books[0].remove();
    }
    console.log(document.getElementsByClassName('book').length);
}

// clearBooks1();
// clearBooks2();
