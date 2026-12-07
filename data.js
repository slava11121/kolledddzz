// Исходные данные каталога из library.html.
const books = [
    {id: 1, title: 'Война и мир', author: 'Л. Н. Толстой', year: 1869, genre: 'Роман', rating: 4.6, available: true},
    {id: 2, title: 'Мастер и Маргарита', author: 'М. А. Булгаков', year: 1967, genre: 'Роман', rating: 4.8, available: true},
    {id: 3, title: 'Солярис', author: 'С. Лем', year: 1961, genre: 'Фантастика', rating: 4.3, available: false},
    {id: 4, title: 'Понедельник начинается в субботу', author: 'А. и Б. Стругацкие', year: 1965, genre: 'Фантастика', rating: 4.5, available: true},
    {id: 5, title: 'Собачье сердце', author: 'М. А. Булгаков', year: 1925, genre: 'Повесть', rating: 4.4, available: true},
    {id: 6, title: 'Гиперион', author: 'Д. Симмонс', year: 1989, genre: 'Фантастика', rating: 4.2, available: false}
];
// Учебные аккаунты и выдачи: в методичках полный массив не предоставлен.
const users = [
    {id: 1, name: 'Анна', login: 'anna', password: '1234'},
    {id: 2, name: 'Иван', login: 'ivan', password: '1234'}
];
const loans = [
    {id: 1, userId: 1, bookId: 3, takenAt: '2026-11-02', returnedAt: null, rating: null},
    {id: 2, userId: 2, bookId: 6, takenAt: '2026-11-10', returnedAt: null, rating: null},
    {id: 3, userId: 1, bookId: 1, takenAt: '2026-10-01', returnedAt: '2026-10-15', rating: 5},
    {id: 4, userId: 1, bookId: 5, takenAt: '2026-10-16', returnedAt: '2026-10-25', rating: 4}
];
