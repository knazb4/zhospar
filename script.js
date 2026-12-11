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

  const renameButton = makeButton(
  'btn-link',
  'rename',
  'Изменить'
);

  actions.append(toggleButton, deleteButton, renameButton);
  li.append(tag, title, day, actions);

  return li;
}

searchInput.addEventListener('input', () => {
  state.query = searchInput.value.trim().toLowerCase();

  console.log('Поиск:', state.query);

  render();
});

// ===== Кнопки на карточке: делегирование =====
tasksList.addEventListener('click', async (event) => {
  const btn = event.target.closest('[data-action]');

  if (btn === null) return;

  const id = Number(btn.closest('.card').dataset.id);
  const task = state.tasks.find((item) => item.id === id);

  if (!task) return;

  try {
    if (btn.dataset.action === 'toggle') {
      await api(`/tasks/${id}`, 'PATCH', {
        done: !task.done
      });
    }

    if (btn.dataset.action === 'delete') {
      await api(`/tasks/${id}`, 'DELETE');
      showToast(`Удалено: ${task.title}`);
    }

    if (btn.dataset.action === 'rename') {
      const newTitle = prompt('Новое название:', task.title);

      if (newTitle === null || newTitle.trim() === '') {
        return;
      }

      await api(`/tasks/${id}`, 'PATCH', {
        title: newTitle.trim()
      });

      showToast('Название изменено');
    }

    await loadTasks();

  } catch (error) {
    showToast('Не удалось изменить дело');
    console.log('Ошибка изменения:', error.message);
  }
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
taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const task = readForm();

  if (task === null) {
    return;
  }

  try {
    const saved = await api('/tasks', 'POST', task);

    taskForm.reset();
    showToast(`Добавлено дело №${saved.id}`);

    await loadTasks();

  } catch (error) {
    formNote.textContent = 'Не удалось добавить дело';
    console.log('Ошибка добавления:', error.message);
  }
});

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
    state.tasks = await api(tasksPath(), 'GET');

    showStatus('');
    render();
  } catch (error) {
    showStatus('Не удалось загрузить дела');
    console.log('Ошибка загрузки:', error.message);
  }
}

// ===== Фильтр по дню =====
const dayFilter = document.querySelector('#day-filter');
const DAY_KEY = 'zhospar-day';

function tasksPath() {
  if (state.day === '') {
    return '/tasks';
  }

  return `/tasks?day=${state.day}`;
}

dayFilter.addEventListener('change', () => {
  state.day = dayFilter.value;

  localStorage.setItem(DAY_KEY, state.day);

  loadTasks();
});

// ===== Шаг 9. Убрать сделанные дела =====
const clearBtn = document.querySelector('#clear-done');

clearBtn.addEventListener('click', async () => {
  clearBtn.disabled = true;

  try {
    const done = await api('/tasks?done=true', 'GET');

    for (const task of done) {
      await api(`/tasks/${task.id}`, 'DELETE');
    }

    showToast(`Убрано дел: ${done.length}`);

    await loadTasks();

  } catch (error) {
    showToast('Не удалось убрать дела');
    console.log('Ошибка:', error.message);

  } finally {
    clearBtn.disabled = false;
  }
});

// ===== Запуск =====
const savedDay = localStorage.getItem(DAY_KEY);

if (savedDay !== null) {
  state.day = savedDay;
  dayFilter.value = savedDay;
}

loadTasks();