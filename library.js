// Модель из исходного проекта: работа с данными отдельно от DOM.
class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books.map(book => ({ ...book }));
    this.users = users.map(user => ({ ...user }));
    this.loans = loans.map(loan => ({ ...loan }));
    this.currentUser = null;
  }
  // 5.3 и 5.4: локально сохранённое состояние или seed.json по HTTP.
  async load() {
    const stored = localStorage.getItem('library');
    let data;
    if (stored !== null) {
      data = JSON.parse(stored);
    } else {
      const response = await fetch('seed.json');
      if (!response.ok) throw new Error('HTTP ' + response.status);
      data = await response.json();
    }
    if (!data || !Array.isArray(data.books) || !Array.isArray(data.users) || !Array.isArray(data.loans)) {
      throw new Error('Неверный формат данных библиотеки');
    }
    this.books = data.books;
    this.users = data.users;
    this.loans = data.loans;
    this.currentUser = this.users.find(user => user.id === data.currentUserId) || null;
  }
  save() {
    localStorage.setItem('library', JSON.stringify({
      books: this.books, users: this.users, loans: this.loans,
      currentUserId: this.currentUser ? this.currentUser.id : null
    }));
  }
  find({ query = '', genre = '', sortKey = '', sortDir = 1 } = {}) {
    const text = query.trim().toLocaleLowerCase('ru');
    const result = this.books.filter(book =>
      (book.title.toLocaleLowerCase('ru').includes(text) || book.author.toLocaleLowerCase('ru').includes(text)) &&
      (!genre || book.genre === genre));
    if (sortKey) result.sort((a, b) => {
      const aVal = a[sortKey], bVal = b[sortKey];
      return sortDir * (typeof aVal === 'string'
        ? aVal.localeCompare(bVal, 'ru') : aVal - bVal);
    });
    return result;
  }
  login(login, password) {
    const user = this.users.find(u => u.login === login && u.password === password);
    if (!user) throw new Error('Неверный логин или пароль');
    this.currentUser = user;
    this.save();
    return user;
  }
  logout() { this.currentUser = null; this.save(); }
  addBook(data) {
    const title = String(data.title || '').trim();
    const author = String(data.author || '').trim();
    const year = Number(data.year);
    if (title.length < 2) throw new Error('Название должно содержать не менее 2 символов');
    if (!author) throw new Error('Укажите автора');
    if (!Number.isInteger(year) || year < 1450 || year > new Date().getFullYear())
      throw new Error('Год должен быть целым числом от 1450 до текущего года');
    if (!['Роман', 'Фантастика', 'Повесть'].includes(data.genre))
      throw new Error('Выберите жанр');
    const book = {
      id: Math.max(0, ...this.books.map(book => book.id)) + 1,
      title, author, year, genre: data.genre, rating: 0,
      condition: data.condition || 'new', available: !!data.available
    };
    this.books.push(book);
    this.save();
    return book;
  }
  takeBook(bookId) {
    if (!this.currentUser) throw new Error('Войдите, чтобы взять книгу');
    const book = this.books.find(b => b.id === Number(bookId));
    if (!book) throw new Error('Книга не найдена');
    if (!book.available) throw new Error('Книга уже выдана');
    const loan = {
      id: Math.max(0, ...this.loans.map(l => l.id)) + 1,
      userId: this.currentUser.id, bookId: book.id,
      takenAt: new Date().toISOString().slice(0, 10), returnedAt: null, rating: null
    };
    this.loans.push(loan);
    book.available = false;
    this.save();
    return loan;
  }
  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }
  getHistory(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
  }
  returnBook(loanId) {
    if (!this.currentUser) throw new Error('Войдите в систему');
    const loan = this.getActiveLoans(this.currentUser.id).find(l => l.id === Number(loanId));
    if (!loan) throw new Error('Выдача не найдена');
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(b => b.id === loan.bookId);
    if (book) book.available = true;
    this.save();
    return loan;
  }
  rateLoan(loanId, rating) {
    if (!this.currentUser) throw new Error('Войдите в систему');
    const loan = this.getHistory(this.currentUser.id).find(l => l.id === Number(loanId));
    if (!loan) throw new Error('Сначала верните книгу');
    rating = Number(rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      throw new Error('Оценка должна быть от 1 до 5');
    loan.rating = rating;
    this.save();
    return loan;
  }
}
