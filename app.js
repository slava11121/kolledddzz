// Практическая работа №6. Доступ к DOM и обработчики событий переписаны на jQuery.
// Данные/бизнес-логика остаются в library.js; localStorage — из работы №5.
$(function () {
  let library;
  const state = { query: '', genre: '', sortKey: '', sortDir: 1 };
  const stars = rating => {
    const n = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  };

  function showMessage(message, isError = false) {
    $('#message').text(message).toggleClass('error', isError);
  }
  function act(action, successMessage) {
    try {
      action();
        refresh();
      showMessage(successMessage);
    } catch (error) {
      showMessage(error.message, true);
    }
  }
  // 6.2: createElement/classList/append/replaceChildren/textContent -> jQuery.
  function createRow(book) {
    const $row = $('<tr>', { class: 'book' })
      .attr('data-id', book.id)
      .attr('data-genre', book.genre)
      .attr('data-available', book.available)
      .toggleClass('unavailable', !book.available);

    $.each(['title', 'author', 'year', 'genre', 'rating'], function (_, key) {
      const $cell = $('<td>', { class: key })
        .text(key === 'rating' ? stars(book.rating) : book[key]);
      if (key === 'rating') {
        $cell.attr('data-value', book.rating)
          .attr('title', String(book.rating))
          .toggleClass('top', book.rating >= 4.7);
      }
      $row.append($cell);
    });
    const $button = $('<button>', { class: 'take', type: 'button' })
      .prop('disabled', !book.available)
      .text(book.available ? 'Взять' : 'Выдана')
      .attr('title', book.available ? 'Взять книгу' : 'Книга выдана');
    $row.append($('<td>').append($button));
    return $row;
  }
  function renderCatalog(list) {
    const $tbody = $('#books tbody').empty();
    $.each(list, function (_, book) { $tbody.append(createRow(book)); });
    $('#catalog-empty').toggleClass('hidden', list.length !== 0);
  }
  function renderAuth() {
    $('#auth').empty()
      .text(library.currentUser ? `Здравствуйте, ${library.currentUser.name}! ` : 'Гость. ')
      .append($('<button>', {
        type: 'button',
        id: library.currentUser ? 'logout-btn' : 'login-btn',
        text: library.currentUser ? 'Выйти' : 'Войти'
      }));
  }
  function closeLogin() {
    $('#login').addClass('hidden');
    $('#login-error').text('');
    $('#login-btn').text('Войти');
  }
  function renderMyBooks() {
    const $list = $('#my-list').empty();
    if (!library.currentUser) {
      $list.text('Войдите, чтобы увидеть свои книги');
      return;
    }
    const active = library.getActiveLoans(library.currentUser.id);
    if (!active.length) {
      $list.text('Нет книг на руках');
      return;
    }
    $.each(active, function (_, loan) {
      const book = library.books.find(b => b.id === loan.bookId);
      if (!book) return;
      const $li = $('<li>').attr('data-book-id', book.id)
        .text(`${book.title} — взята ${loan.takenAt} `);
      $li.append($('<button>', { class: 'return', type: 'button', text: 'Вернуть' })
        .attr('data-id', loan.id));
      $list.append($li);
    });
  }
  function renderHistory() {
    const $list = $('#history').empty();
    if (!library.currentUser) {
      $list.text('Войдите, чтобы увидеть историю');
      return;
    }
    const history = library.getHistory(library.currentUser.id);
    if (!history.length) {
      $list.text('История пуста');
      return;
    }
    $.each(history, function (_, loan) {
      const book = library.books.find(b => b.id === loan.bookId);
      if (!book) return;
      const $li = $('<li>').text(`${book.title} — ${loan.rating === null ? 'без оценки' : stars(loan.rating)} `);
      const $select = $('<select>', { class: 'rate' })
        .attr('data-id', loan.id)
        .attr('aria-label', `Оценка: ${book.title}`);
      $select.append($('<option>', { text: 'Оценить', value: '' }).prop('disabled', true));
      for (let n = 1; n <= 5; n++) {
        $select.append($('<option>', { text: stars(n), value: n }));
      }
      $select.val(loan.rating === null ? '' : String(loan.rating));
      $li.append($select);
      $list.append($li);
    });
  }
  function refresh() {
    renderCatalog(library.find(state));
    renderMyBooks();
    renderHistory();
    $('th[data-sort]').each(function () {
      const key = $(this).data('sort');
      $(this).attr('aria-sort', key !== state.sortKey ? 'none'
        : state.sortDir === 1 ? 'ascending' : 'descending');
    });
  }

  // 6.1: все события — $.on(); клики на динамических элементах — делегированные.
  $('#search-form [name=q]').on('input', function () {
    state.query = $(this).val();
    refresh();
  });
  $('#search-form [name=genre]').on('change', function () {
    state.genre = $(this).val();
    refresh();
  });
  $('#search-form').on('submit', function (event) {
    event.preventDefault();
    refresh();
  });
  $('#books thead').on('click', 'th[data-sort]', function () {
    const key = $(this).data('sort');
    state.sortDir = state.sortKey === key ? -state.sortDir : 1;
    state.sortKey = key;
    refresh();
  });
  $('#books tbody').on('click', 'button.take', function () {
    if ($(this).prop('disabled')) return;
    const id = Number($(this).closest('tr.book').data('id'));
    act(() => library.takeBook(id), 'Книга выдана');
  });
  $('#auth').on('click', '#logout-btn', function () {
    library.logout();
    closeLogin();
    renderAuth();
    refresh();
    showMessage('Вы вышли');
  });
  $('#auth').on('click', '#login-btn', function () {
    $('#login').toggleClass('hidden');
    $(this).text($('#login').hasClass('hidden') ? 'Войти' : 'Закрыть');
  });
  $(document).on('keydown', function (event) {
    if (event.key === 'Escape') closeLogin();
  });
  $('#login-form').on('submit', function (event) {
    event.preventDefault();
    const $form = $(this);
    try {
      library.login($form.find('[name=login]').val().trim(), $form.find('[name=password]').val());
        $form.trigger('reset');
      closeLogin();
      renderAuth();
      refresh();
      showMessage('Вход выполнен');
    } catch (error) {
      $('#login-error').text(error.message);
    }
  });
  $('#add-form').on('submit', function (event) {
    event.preventDefault();
    const $form = $(this);
    try {
      const data = Object.fromEntries($form.serializeArray().map(item => [item.name, item.value]));
      data.available = $form.find('[name=available]').prop('checked');
      library.addBook(data);
        $form.trigger('reset');
      $('#add-error').text('');
      refresh();
      showMessage('Книга добавлена');
    } catch (error) {
      $('#add-error').text(error.message);
    }
  });
  $('#my-list').on('click', 'button.return', function () {
    act(() => library.returnBook($(this).data('id')), 'Книга возвращена');
  });
  $('#history').on('change', 'select.rate', function () {
    act(() => library.rateLoan($(this).data('id'), $(this).val()), 'Оценка сохранена');
  });
  $('#reset-demo').on('click', async function () {
    localStorage.removeItem('library');
    library = new Library();
    Object.assign(state, { query: '', genre: '', sortKey: '', sortDir: 1 });
    $('#search-form').trigger('reset');
    closeLogin();
    try {
      await library.load();
      renderAuth();
      refresh();
      showMessage('Учебные данные восстановлены');
    } catch (error) {
      showMessage('Не удалось загрузить данные: ' + error.message, true);
    }
  });

  // 5.1 и 6.1: обработчики событий окна/документа — на jQuery.
  const previousTitle = document.title;
  $(window).on('resize', function () { console.log(window.innerWidth); });
  $(document).on('visibilitychange', function () {
    document.title = document.hidden ? 'Вернись' : previousTitle;
  });

  // 5.3: асинхронная загрузка через Library.load(), данные из seed.json.
  async function init() {
    $('#year').text(new Date().getFullYear());
    library = new Library();
    try {
      await library.load();
      renderAuth();
      refresh();
    } catch (error) {
      showMessage('Не удалось загрузить данные: ' + error.message, true);
    }
  }
  init();

});
