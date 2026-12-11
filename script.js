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
const searchInput = document.querySelector('#search');
const taskForm = document.querySelector('#task-form');
const formNote = document.querySelector('#form-note');

// ===== Отрисовка: state → страница =====
// ===== Поиск =====
function visibleTasks() {
  return state.tasks.filter((task) => {
    return task.title.toLowerCase().includes(state.query);
  });
}
function render() {
  tasksList.innerHTML = '';

const shown = visibleTasks();

shown.forEach((task) => {
  tasksList.append(createCard(task));
});
  const total = state.tasks.length;

  const done = state.tasks.filter((task) => task.done).length;

  statsEl.textContent = `Дел: ${total} · сделано: ${done}`;

  statsEl.classList.toggle(
    'is-all-done',
    total > 0 && done === total
  );

  emptyEl.hidden = shown.length > 0;
}

// ===== Карточка =====
function makeButton(className, action, text) {
  const button = document.createElement('button');
  button.className = className;
  button.dataset.action = action;
  button.textContent = text;
  return button;
}

function createCard(task) {
  const li = document.createElement('li');
  li.className = 'card';
  li.dataset.id = task.id;
  li.classList.toggle('is-done', task.done);

  const tag = document.createElement('p');
  tag.className = 'card-tag';
  tag.textContent = task.done ? 'Сделано' : 'Надо сделать';

  const title = document.createElement('h3');
  title.className = 'card-title';
  title.textContent = task.title;

  const day = document.createElement('p');
  day.className = 'card-day';
  day.textContent = task.day;

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const toggleButton = makeButton(
    'btn',
    'toggle',
    task.done ? 'Вернуть' : 'Готово ✓'
  );

  const deleteButton = makeButton(
    'btn btn-danger',
    'delete',
    'Удалить'
  );

  actions.append(toggleButton, deleteButton);
  li.append(tag, title, day, actions);

  return li;
}

searchInput.addEventListener('input', () => {
  state.query = searchInput.value.trim().toLowerCase();

  console.log('Поиск:', state.query);

  render();
});

// ===== Кнопки на карточке: делегирование =====
tasksList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');

  if (btn === null) return;

  const id = Number(btn.closest('.card').dataset.id);

  const task = state.tasks.find((item) => item.id === id);

  if (!task) return;

  if (btn.dataset.action === 'toggle') {
    task.done = !task.done;
  }

  if (btn.dataset.action === 'delete') {
    state.tasks = state.tasks.filter((item) => item.id !== id);
    showToast(`Удалено: ${task.title}`);
  }

  save();
  render();
});

// ===== Форма: чтение данных =====
function readForm() {
  const title = taskForm.elements.title.value.trim();
  const day = taskForm.elements.day.value;

  if (title === '') {
    formNote.textContent = 'Напишите, что нужно сделать';
    return null;
  }

  formNote.textContent = '';

  return {
    title: title,
    day: day,
    done: false
  };
}

// ===== Форма: добавление дела =====
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const task = readForm();

  if (task === null) {
    return;
  }

  task.id = state.nextId;
  state.nextId += 1;

  state.tasks.push(task);

  taskForm.reset();

  showToast(`Добавлено: ${task.title}`);

  save();
  render();
});

// ===== Память: localStorage =====
const KEY = 'zhospar-tasks';

function save() {
  const data = {
    tasks: state.tasks,
    nextId: state.nextId
  };

  localStorage.setItem(KEY, JSON.stringify(data));
}

function load() {
  const text = localStorage.getItem(KEY);

  if (text === null) {
    return;
  }

  const data = JSON.parse(text);

  state.tasks = data.tasks;
  state.nextId = data.nextId;

  console.log('Из памяти, дел:', state.tasks.length);
}

// ===== Сервер =====
const API = 'http://localhost:3000';

async function api(path, method, data) {
  const options = { method: method };

  if (data !== undefined) {
    options.headers = {
      'Content-Type': 'application/json'
    };
    options.body = JSON.stringify(data);
  }

  const response = await fetch(API + path, options);

  console.log(method, path, response.status);

  if (!response.ok) {
    throw new Error(`${method} ${path}: ошибка ${response.status}`);
  }

  return await response.json();
}

async function loadTasks() {
  showStatus('Загрузка…');

  try {
    state.tasks = await api('/tasks', 'GET');

    showStatus('');
    render();
  } catch (error) {
    showStatus('Не удалось загрузить дела');
    console.log('Ошибка загрузки:', error.message);
  }
}

// ===== Запуск =====
loadTasks();