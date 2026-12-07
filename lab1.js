// 1.1
{
    console.log(location.href, location.pathname.split('/').pop(), navigator.language, window.innerWidth, window.innerHeight, navigator.onLine);
    let name = prompt('Введите имя'); console.log(name === null ? 'Аноним' : name);
    setTimeout(() => { location.hash = 'my'; setTimeout(() => location.hash = 'catalog', 3000); }, 3000);
    // B
    let n = 0; let timer = setInterval(() => { console.log('Вы на странице ' + ++n + ' с'); if (n === 10) clearInterval(timer); }, 1000);
}
// 1.2
{
    for (let selector of ['nav', '#my-list', '#my', 'main']) {
        let el = document.querySelector(selector);
        // childNodes включает текст и переносы строк, children — только элементы.
        console.log(selector, el.childNodes.length, el.children.length);
    }
    let list = document.getElementById('my-list'); console.log(list.firstChild.nodeType, list.lastChild.nodeType);
}
function countNodes(node) {
    let result = {1: 0, 3: 0}; result[node.nodeType] = (result[node.nodeType] || 0) + 1;
    for (let child of node.childNodes) for (let [type, count] of Object.entries(countNodes(child))) result[type] = (result[type] || 0) + count;
    return result;
}
console.log(countNodes(document.querySelector('main')));
// 1.3
{
    const table = document.getElementById('books');
    const body = table.tBodies[0]; const rows = body.rows;
    console.log(Array.from(table.tHead.rows[0].cells).map(c => c.textContent));
    console.log(rows[2].cells[1].textContent);
    for (let row of rows) console.log(row.cells[0].textContent + ' — ' + row.cells[2].textContent);
    console.log(body.lastElementChild.cells[0].textContent);
    let row = body.firstElementChild;
    while (row) { console.log(row.dataset.id); row = row.nextElementSibling; }
    let min = rows[0]; for (let row of rows) if (Number(row.cells[2].textContent) < Number(min.cells[2].textContent)) min = row;
    console.log(min.cells[0].textContent + ' (' + min.cells[2].textContent + ')');
}
// 1.4
{
    console.log(Array.from(document.querySelectorAll('#books .title')).map(el => el.textContent));
    console.log(document.querySelectorAll('tr.book[data-available="true"]').length);
    console.log(Array.from(document.querySelectorAll('tr.book[data-available="false"] .title')).map(el => el.textContent));
    console.log(document.querySelectorAll('tr.book[data-genre="Фантастика"]'));
    console.log(Array.from(document.querySelectorAll('tr.book')).filter(row => row.querySelector('.author').textContent.toLowerCase().includes('булгаков')));
    console.log(document.querySelector('#books tbody tr:last-child'));
    console.log(document.querySelectorAll('#books tbody tr:nth-child(even)'));
    console.log(document.querySelectorAll('th[data-sort]'));
    console.log(document.querySelectorAll('a[href^="#"]'));
    console.log(document.querySelectorAll('#add-form [required]'));
}
function titlesByGenre(genre) { return Array.from(document.querySelectorAll('tr.book')).filter(row => row.dataset.genre === genre).map(row => row.querySelector('.title').textContent); }
for (let genre of ['Роман', 'Фантастика', 'Повесть']) console.log(titlesByGenre(genre));
// 1.5 — запускать отдельно, после F5
function clearBooks1() { document.querySelectorAll('tr.book').forEach(row => row.remove()); console.log(document.getElementsByClassName('book').length); }
function clearBooks2() { let rows = document.getElementsByClassName('book'); while (rows.length) rows[0].remove(); console.log(rows.length); }
// 1.6 — scout.js
