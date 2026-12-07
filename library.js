class Library {
    constructor({books, users, loans}) {
        this.books = books;
        this.users = users;
        this.loans = loans;
        this.currentUser = null;
    }
    // 3.3
    find({query = '', genre = '', sortKey = '', sortDir = 1} = {}) {
        let text = query.trim().toLowerCase();
        let result = this.books.filter(b =>
            (b.title.toLowerCase().includes(text) || b.author.toLowerCase().includes(text)) &&
            (!genre || b.genre === genre));
        if (sortKey) result.sort((a, b) => sortDir * (typeof a[sortKey] === 'string'
            ? a[sortKey].localeCompare(b[sortKey], 'ru') : a[sortKey] - b[sortKey]));
        return result;
    }
    // 3.5
    takeBook(bookId) {
        if (!this.currentUser) throw new Error('Войдите, чтобы взять книгу');
        let book = this.books.find(b => b.id === Number(bookId));
        if (!book) throw new Error('Книга не найдена');
        if (!book.available) throw new Error('Книга уже выдана');
        let loan = {id: Math.max(0, ...this.loans.map(l => l.id)) + 1,
            userId: this.currentUser.id, bookId: book.id,
            takenAt: new Date().toISOString().slice(0, 10), returnedAt: null, rating: null};
        this.loans.push(loan);
        book.available = false;
        return loan;
    }
    getActiveLoans(userId) {
        return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
    }
    // 4.3
    login(login, password) {
        let user = this.users.find(u => u.login === login && u.password === password);
        if (!user) throw new Error('Неверный логин или пароль');
        this.currentUser = user;
        return user;
    }
    logout() { this.currentUser = null; }
    // 4.4
    addBook(data) {
        let title = String(data.title || '').trim();
        let author = String(data.author || '').trim();
        let year = Number(data.year);
        if (title.length < 2) throw new Error('Название должно содержать не менее 2 символов');
        if (!author) throw new Error('Укажите автора');
        if (!Number.isInteger(year) || year < 1450 || year > 2026) throw new Error('Год должен быть целым числом от 1450 до 2026');
        if (!['Роман', 'Фантастика', 'Повесть'].includes(data.genre)) throw new Error('Выберите жанр');
        let book = {id: Math.max(0, ...this.books.map(b => b.id)) + 1,
            title, author, year, genre: data.genre, rating: 0,
            condition: data.condition, available: data.available === true || data.available === 'on'};
        this.books.push(book);
        return book;
    }
    // 4.5
    getHistory(userId) {
        return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
    }
    returnBook(loanId) {
        if (!this.currentUser) throw new Error('Войдите в систему');
        let loan = this.getActiveLoans(this.currentUser.id).find(l => l.id === Number(loanId));
        if (!loan) throw new Error('Выдача не найдена');
        loan.returnedAt = new Date().toISOString().slice(0, 10);
        this.books.find(b => b.id === loan.bookId).available = true;
        return loan;
    }
    rateLoan(loanId, rating) {
        if (!this.currentUser) throw new Error('Войдите в систему');
        let loan = this.getHistory(this.currentUser.id).find(l => l.id === Number(loanId));
        if (!loan) throw new Error('Сначала верните книгу');
        rating = Number(rating);
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('Оценка должна быть от 1 до 5');
        loan.rating = rating;
        return loan;
    }
}
