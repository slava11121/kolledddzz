const library = new Library({books, users, loans});
const state = {query: '', genre: '', sortKey: '', sortDir: 1};
const tbody = document.querySelector('#books tbody');
const auth = document.getElementById('auth');
const loginSection = document.getElementById('login');
const loginForm = document.getElementById('login-form');
const addForm = document.getElementById('add-form');
const searchForm = document.getElementById('search-form');
function stars(n) { return '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n)); }
// 2.5 / 3.4
function createRow(book) {
    let row = document.createElement('tr');
    row.className = 'book';
    row.dataset.id = book.id;
    row.dataset.genre = book.genre;
    row.dataset.available = book.available;
    row.classList.toggle('unavailable', !book.available);
    for (let key of ['title', 'author', 'year', 'genre', 'rating']) {
        let cell = document.createElement('td');
        cell.className = key;
        cell.textContent = book[key];
        if (key === 'rating') {
            cell.textContent = stars(book.rating);
            cell.dataset.value = book.rating;
            cell.title = String(book.rating);
            cell.classList.toggle('top', book.rating >= 4.7);
        }
        row.append(cell);
    }
    let cell = document.createElement('td');
    let button = document.createElement('button');
    button.className = 'take';
    button.type = 'button';
    button.disabled = !book.available;
    button.textContent = book.available ? 'Взять' : 'Выдана';
    button.title = book.available ? 'Взять книгу' : 'Книга выдана';
    cell.append(button);
    row.append(cell);
    return row;
}
function renderCatalog(list) { tbody.replaceChildren(...list.map(createRow)); }
function refresh() {
    renderCatalog(library.find(state));
    renderMyBooks();
    renderHistory();
    document.querySelectorAll('th[data-sort]').forEach(th => {
        th.setAttribute('aria-sort', th.dataset.sort !== state.sortKey ? 'none' : state.sortDir === 1 ? 'ascending' : 'descending');
    });
}
searchForm.elements.q.addEventListener('input', e => { state.query = e.target.value; refresh(); });
searchForm.elements.genre.addEventListener('change', e => { state.genre = e.target.value; refresh(); });
searchForm.addEventListener('submit', e => { e.preventDefault(); refresh(); });
// 4.2 — делегирование
 document.querySelector('#books thead').addEventListener('click', e => {
    let th = e.target.closest('th[data-sort]');
    if (!th) return;
    let key = th.dataset.sort;
    state.sortDir = state.sortKey === key ? -state.sortDir : 1;
    state.sortKey = key;
    refresh();
});
tbody.addEventListener('click', e => {
    let button = e.target.closest('.take');
    if (!button || button.disabled) return;
    take(Number(button.closest('tr.book').dataset.id));
});
function take(bookId) { act(() => library.takeBook(bookId), 'Книга выдана'); }
// 4.3
function showMessage(text, error = false) {
    let p = document.getElementById('message');
    p.textContent = text;
    p.classList.toggle('error', error);
}
function act(fn, message) {
    try { fn(); refresh(); showMessage(message); }
    catch (e) { showMessage(e.message, true); }
}
function renderAuth() {
    auth.replaceChildren(document.createTextNode(library.currentUser ? 'Здравствуйте, ' + library.currentUser.name + '! ' : 'Гость. '));
    let button = document.createElement('button');
    button.type = 'button';
    button.id = library.currentUser ? 'logout-btn' : 'login-btn';
    button.textContent = library.currentUser ? 'Выйти' : 'Войти';
    auth.append(button);
}
function closeLogin() {
    loginSection.classList.add('hidden');
    document.getElementById('login-error').textContent = '';
    let button = document.getElementById('login-btn');
    if (button) button.textContent = 'Войти';
}
auth.addEventListener('click', e => {
    if (e.target.closest('#logout-btn')) {
        library.logout(); closeLogin(); renderAuth(); refresh(); showMessage('Вы вышли');
    } else if (e.target.closest('#login-btn')) {
        loginSection.classList.toggle('hidden');
        e.target.textContent = loginSection.classList.contains('hidden') ? 'Войти' : 'Закрыть';
    }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLogin(); });
loginForm.addEventListener('submit', e => {
    e.preventDefault();
    let data = Object.fromEntries(new FormData(loginForm));
    try {
        library.login(data.login, data.password);
        loginForm.reset(); closeLogin(); renderAuth(); refresh(); showMessage('Вход выполнен');
    } catch (e) { document.getElementById('login-error').textContent = e.message; }
});
// 4.4
addForm.addEventListener('submit', e => {
    e.preventDefault();
    let error = document.getElementById('add-error');
    try {
        let data = Object.fromEntries(new FormData(addForm));
        data.available = addForm.elements.available.checked;
        library.addBook(data); addForm.reset(); error.textContent = ''; refresh(); showMessage('Книга добавлена');
    } catch (e) { error.textContent = e.message; }
});
// 4.5
function renderMyBooks() {
    let list = document.getElementById('my-list');
    list.replaceChildren();
    if (!library.currentUser) { list.textContent = 'Войдите, чтобы увидеть свои книги'; return; }
    let active = library.getActiveLoans(library.currentUser.id);
    if (!active.length) { list.textContent = 'Нет книг на руках'; return; }
    for (let loan of active) {
        let book = library.books.find(b => b.id === loan.bookId);
        let li = document.createElement('li');
        li.dataset.bookId = book.id;
        li.textContent = book.title + ' — взята ' + loan.takenAt + ' ';
        let btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'return'; btn.dataset.id = loan.id; btn.textContent = 'Вернуть';
        li.append(btn); list.append(li);
    }
}
function renderHistory() {
    let list = document.getElementById('history');
    list.replaceChildren();
    if (!library.currentUser) { list.textContent = 'Войдите, чтобы увидеть историю'; return; }
    let history = library.getHistory(library.currentUser.id);
    if (!history.length) { list.textContent = 'История пуста'; return; }
    for (let loan of history) {
        let li = document.createElement('li');
        let book = library.books.find(b => b.id === loan.bookId);
        li.textContent = book.title + ' — ' + (loan.rating === null ? 'без оценки' : stars(loan.rating)) + ' ';
        let select = document.createElement('select');
        select.className = 'rate'; select.dataset.id = loan.id;
        select.setAttribute('aria-label', 'Оценка: ' + book.title);
        select.append(new Option('Оценить', ''));
        select.firstElementChild.disabled = true;
        for (let n = 1; n <= 5; n++) select.append(new Option(stars(n), n));
        select.value = loan.rating === null ? '' : String(loan.rating);
        li.append(select); list.append(li);
    }
}
document.getElementById('my-list').addEventListener('click', e => {
    let button = e.target.closest('.return');
    if (button) act(() => library.returnBook(button.dataset.id), 'Книга возвращена');
});
document.getElementById('history').addEventListener('change', e => {
    if (e.target.matches('.rate')) act(() => library.rateLoan(e.target.dataset.id, e.target.value), 'Оценка сохранена');
});
document.getElementById('year').textContent = new Date().getFullYear();
renderAuth();
refresh();
