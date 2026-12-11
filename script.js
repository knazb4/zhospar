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

// ===== Запуск =====
