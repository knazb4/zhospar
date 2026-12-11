console.log('script.js подключен');

// ===== Состояние: дела пока прямо в коде =====
const state = {
  tasks: [
    { id: 1, title: 'Сдать домашку', day: 'Понедельник', done: true },
    { id: 2, title: 'Купить продукты', day: 'Вторник', done: false },
    { id: 3, title: 'Тренировка в зале', day: 'Среда', done: false },
  ],
  nextId: 4,
  query: '',
  day: '',
};

// ===== Сообщения: готовы, разберем в теме 6 =====
const toast = document.querySelector('#toast');
const statusEl = document.querySelector('#status');
let toastTimer = 0;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');
  console.log('Сообщение:', text);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2500);
}

function showStatus(text) {
  statusEl.textContent = text;
  statusEl.hidden = text === '';
}

// ===== Элементы =====
const statsEl = document.querySelector('#stats');
const tasksList = document.querySelector('#tasks');
const emptyEl = document.querySelector('#empty');

// ===== Отрисовка: state → страница =====
function render() {
  const total = state.tasks.length;

  const done = state.tasks.filter((task) => task.done).length;

  statsEl.textContent = `Дел: ${total} · сделано: ${done}`;

  statsEl.classList.toggle(
    'is-all-done',
    total > 0 && done === total
  );

  emptyEl.hidden = total > 0;
}

// ===== Запуск =====
render();