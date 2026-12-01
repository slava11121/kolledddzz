// 1.6
function getBookRows() {
    return Array.from(document.querySelectorAll('tr.book'));
}

function getRowByBookId(id) {
    return getBookRows().find(row => row.dataset.id === String(id)) || null;
}

function scoutColumn(name, text) {
    let headers = Array.from(document.querySelectorAll('#books thead th'));
    return headers.findIndex(th => th.dataset.sort === name || th.textContent.toLowerCase().includes(text));
}

function scoutText(row, name, text) {
    let i = scoutColumn(name, text);
    return i === -1 ? '' : row.cells[i].textContent.trim();
}

function scoutStatus(row) {
    if (row.dataset.status) return row.dataset.status.toLowerCase();
    if (row.dataset.available !== undefined) return row.dataset.available === 'true' || row.dataset.available === '1' ? 'available' : 'issued';
    if (row.classList.contains('available')) return 'available';
    if (row.classList.contains('issued') || row.classList.contains('borrowed')) return 'issued';
    return scoutText(row, 'status', 'статус').toLowerCase();
}

function getAvailableTitles() {
    return getBookRows()
        .filter(row => ['available', 'доступна', 'доступно', 'в наличии', 'свободна'].includes(scoutStatus(row)))
        .map(row => scoutText(row, 'title', 'название'));
}

function findByAuthor(text) {
    return getBookRows()
        .filter(row => scoutText(row, 'author', 'автор').toLowerCase().includes(text.toLowerCase()))
        .map(row => scoutText(row, 'title', 'название'));
}

function getRowFromButton(btn) {
    return btn.closest('tr.book');
}

function readBooks() {
    return getBookRows().map(row => ({
        id: Number(row.dataset.id),
        title: scoutText(row, 'title', 'название'),
        author: scoutText(row, 'author', 'автор'),
        year: Number(scoutText(row, 'year', 'год')),
        genre: row.dataset.genre,
        status: scoutStatus(row)
    }));
}

// B
function getMyBookIds() {
    return Array.from(document.querySelectorAll('#my-list [data-book-id]'))
        .map(el => Number(el.dataset.bookId));
}
