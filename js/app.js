/* =============================================
   Personal Dashboard — app.js
   Vanilla JS | LocalStorage | No frameworks
   ============================================= */

'use strict';

/* =============================================
   LocalStorage helpers
   ============================================= */
function lsGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}


/* =============================================
   Theme — Light / Dark
   ============================================= */
const THEME_KEY      = 'dashboard_theme';
const htmlEl         = document.documentElement;
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon      = document.getElementById('theme-icon');
const themeLabel     = document.getElementById('theme-label');

function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  if (theme === 'light') {
    themeIcon.textContent  = '🌙';
    themeLabel.textContent = 'Dark mode';
  } else {
    themeIcon.textContent  = '☀️';
    themeLabel.textContent = 'Light mode';
  }
}

function initTheme() {
  // Respect saved preference, then OS preference, then default dark
  const saved = lsGet(THEME_KEY);
  if (saved) {
    applyTheme(saved);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    applyTheme('light');
  } else {
    applyTheme('dark');
  }
}

themeToggleBtn.addEventListener('click', () => {
  const current = htmlEl.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  lsSet(THEME_KEY, next);
});

initTheme();


/* =============================================
   Custom Name in Greeting
   ============================================= */
const NAME_KEY      = 'dashboard_name';
const nameDisplay   = document.getElementById('name-display');
const nameEditBtn   = document.getElementById('name-edit-btn');
const nameModal     = document.getElementById('name-modal');
const nameInput     = document.getElementById('name-input');
const nameSaveBtn   = document.getElementById('name-save');
const nameCancelBtn = document.getElementById('name-cancel');

function renderName() {
  const name = lsGet(NAME_KEY, '');
  if (name) {
    nameDisplay.textContent = `👋 Hey, ${name}!`;
    nameEditBtn.textContent = '✏️ Edit name';
  } else {
    nameDisplay.textContent = '';
    nameEditBtn.textContent = '✏️ Set name';
  }
}

function openNameModal() {
  nameInput.value = lsGet(NAME_KEY, '');
  nameModal.classList.add('open');
  nameInput.focus();
}

function closeNameModal() {
  nameModal.classList.remove('open');
}

function saveName() {
  const name = nameInput.value.trim();
  lsSet(NAME_KEY, name);
  closeNameModal();
  renderName();
}

nameEditBtn.addEventListener('click', openNameModal);
nameSaveBtn.addEventListener('click', saveName);
nameCancelBtn.addEventListener('click', closeNameModal);
nameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter')  saveName();
  if (e.key === 'Escape') closeNameModal();
});
nameModal.addEventListener('click', e => {
  if (e.target === nameModal) closeNameModal();
});

renderName();


/* =============================================
   Greeting & Clock
   ============================================= */
const timeEl  = document.getElementById('current-time');
const dateEl  = document.getElementById('current-date');
const greetEl = document.getElementById('greeting-message');

function getGreeting(hour) {
  if (hour >= 5  && hour < 12) return 'Good morning! ☀️';
  if (hour >= 12 && hour < 17) return 'Good afternoon! 🌤️';
  if (hour >= 17 && hour < 21) return 'Good evening! 🌇';
  return 'Good night! 🌙';
}

function updateClock() {
  const now  = new Date();
  const h    = now.getHours();
  const m    = now.getMinutes().toString().padStart(2, '0');
  const s    = now.getSeconds().toString().padStart(2, '0');
  const h12  = (h % 12 || 12).toString().padStart(2, '0');
  const ampm = h < 12 ? 'AM' : 'PM';

  timeEl.textContent = `${h12}:${m}:${s} ${ampm}`;

  dateEl.textContent = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  });

  greetEl.textContent = getGreeting(h);
}

updateClock();
setInterval(updateClock, 1000);


/* =============================================
   Focus Timer — with custom duration
   ============================================= */
const TIMER_DURATION_KEY  = 'dashboard_timer_duration';
const DEFAULT_MINUTES     = 25;

const timerDisplay        = document.getElementById('timer-display');
const btnStart            = document.getElementById('timer-start');
const btnStop             = document.getElementById('timer-stop');
const btnReset            = document.getElementById('timer-reset');
const timerDurationBtn    = document.getElementById('timer-duration-btn');
const timerDurationLabel  = document.getElementById('timer-duration-label');

// Duration modal
const durationModal       = document.getElementById('duration-modal');
const durationCustomInput = document.getElementById('duration-custom-input');
const durationSaveBtn     = document.getElementById('duration-save');
const durationCancelBtn   = document.getElementById('duration-cancel');
const presetBtns          = document.querySelectorAll('.preset-btn');

let timerMinutes  = lsGet(TIMER_DURATION_KEY, DEFAULT_MINUTES);
let timerSeconds  = timerMinutes * 60;
let timerInterval = null;
let timerRunning  = false;
// Track the selected minutes inside the duration modal
let pendingMinutes = timerMinutes;

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function renderTimer() {
  timerDisplay.textContent = formatTime(timerSeconds);
  timerDisplay.classList.toggle('running',  timerRunning && timerSeconds > 0);
  timerDisplay.classList.toggle('finished', timerSeconds === 0);
  timerDurationLabel.textContent = `${timerMinutes} min`;
}

function startTimer() {
  if (timerRunning || timerSeconds === 0) return;
  timerRunning = true;
  renderTimer();
  timerInterval = setInterval(() => {
    timerSeconds--;
    renderTimer();
    if (timerSeconds === 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      notifyTimerDone();
    }
  }, 1000);
}

function stopTimer() {
  if (!timerRunning) return;
  clearInterval(timerInterval);
  timerRunning = false;
  renderTimer();
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerSeconds = timerMinutes * 60;
  renderTimer();
}

function notifyTimerDone() {
  timerDisplay.textContent = 'Done! 🎉';
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Focus session complete!', {
      body: 'Great work — take a short break.',
    });
  } else {
    setTimeout(() => {
      timerDisplay.textContent = '00:00';
    }, 3000);
  }
}

// Duration modal helpers
function syncPresetHighlight(minutes) {
  presetBtns.forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.minutes) === minutes);
  });
}

function openDurationModal() {
  if (timerRunning) return; // don't allow change while running
  pendingMinutes = timerMinutes;
  durationCustomInput.value = '';
  syncPresetHighlight(pendingMinutes);
  durationModal.classList.add('open');
}

function closeDurationModal() {
  durationModal.classList.remove('open');
}

function saveDuration() {
  const customVal = parseInt(durationCustomInput.value, 10);
  const minutes   = !isNaN(customVal) && customVal >= 1 && customVal <= 180
    ? customVal
    : pendingMinutes;

  timerMinutes = minutes;
  lsSet(TIMER_DURATION_KEY, timerMinutes);
  resetTimer(); // apply new duration immediately
  closeDurationModal();
}

presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    pendingMinutes = Number(btn.dataset.minutes);
    durationCustomInput.value = '';
    syncPresetHighlight(pendingMinutes);
  });
});

timerDurationBtn.addEventListener('click', openDurationModal);
durationSaveBtn.addEventListener('click', saveDuration);
durationCancelBtn.addEventListener('click', closeDurationModal);
durationModal.addEventListener('click', e => {
  if (e.target === durationModal) closeDurationModal();
});
durationCustomInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') saveDuration();
});

btnStart.addEventListener('click', startTimer);
btnStop.addEventListener('click', stopTimer);
btnReset.addEventListener('click', resetTimer);

// Request notification permission on first start
btnStart.addEventListener('click', () => {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}, { once: true });

renderTimer();


/* =============================================
   To-Do List
   ============================================= */
const TODO_KEY      = 'dashboard_todos';
const SORT_KEY      = 'dashboard_todo_sort';

const todoInput     = document.getElementById('todo-input');
const todoAddBtn    = document.getElementById('todo-add');
const todoListEl    = document.getElementById('todo-list');
const todoSortSel   = document.getElementById('todo-sort');

// Edit modal
const editModal     = document.getElementById('edit-modal');
const editInput     = document.getElementById('edit-input');
const editSaveBtn   = document.getElementById('edit-save');
const editCancelBtn = document.getElementById('edit-cancel');
let editingId       = null;

function loadTodos() {
  return lsGet(TODO_KEY, []);
}

function saveTodos(todos) {
  lsSet(TODO_KEY, todos);
}

function getSortOrder() {
  return todoSortSel.value;
}

function sortedTodos(todos) {
  const order = getSortOrder();
  const copy  = [...todos];
  if (order === 'alpha') {
    copy.sort((a, b) => a.text.localeCompare(b.text));
  } else if (order === 'done') {
    copy.sort((a, b) => Number(a.done) - Number(b.done));
  }
  // 'added' keeps insertion order (no sort needed)
  return copy;
}

function renderTodos() {
  const todos = sortedTodos(loadTodos());
  todoListEl.innerHTML = '';

  if (todos.length === 0) {
    todoListEl.innerHTML = '<li class="todo-empty">No tasks yet. Add one above!</li>';
    return;
  }

  todos.forEach(todo => {
    const li = document.createElement('li');
    li.className  = `todo-item${todo.done ? ' done' : ''}`;
    li.dataset.id = todo.id;

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type      = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked   = todo.done;
    checkbox.setAttribute('aria-label', `Mark "${todo.text}" as done`);
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // Text
    const span = document.createElement('span');
    span.className   = 'todo-text';
    span.textContent = todo.text;

    // Actions
    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className   = 'btn-icon';
    editBtn.textContent = '✏️';
    editBtn.setAttribute('aria-label', `Edit task: ${todo.text}`);
    editBtn.addEventListener('click', () => openEditModal(todo.id, todo.text));

    const deleteBtn = document.createElement('button');
    deleteBtn.className   = 'btn-icon';
    deleteBtn.textContent = '🗑️';
    deleteBtn.setAttribute('aria-label', `Delete task: ${todo.text}`);
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(actions);
    todoListEl.appendChild(li);
  });
}

function isDuplicate(text, excludeId = null) {
  return loadTodos().some(t =>
    t.id !== excludeId &&
    t.text.trim().toLowerCase() === text.trim().toLowerCase()
  );
}

function shakeInput(inputEl) {
  inputEl.classList.remove('input-shake');
  // Force reflow so the animation restarts if triggered twice quickly
  void inputEl.offsetWidth;
  inputEl.classList.add('input-shake');
  inputEl.addEventListener('animationend', () => {
    inputEl.classList.remove('input-shake');
  }, { once: true });
}

function addTodo() {
  const text = todoInput.value.trim();
  if (!text) return;

  if (isDuplicate(text)) {
    shakeInput(todoInput);
    return;
  }

  const todos = loadTodos();
  todos.push({ id: Date.now(), text, done: false });
  saveTodos(todos);
  todoInput.value = '';
  renderTodos();
}

function toggleTodo(id) {
  const todos = loadTodos().map(t =>
    t.id === id ? { ...t, done: !t.done } : t
  );
  saveTodos(todos);
  renderTodos();
}

function deleteTodo(id) {
  saveTodos(loadTodos().filter(t => t.id !== id));
  renderTodos();
}

function openEditModal(id, currentText) {
  editingId       = id;
  editInput.value = currentText;
  editModal.classList.add('open');
  editInput.focus();
}

function closeEditModal() {
  editingId = null;
  editModal.classList.remove('open');
}

function saveEdit() {
  const text = editInput.value.trim();
  if (!text || editingId === null) return;

  if (isDuplicate(text, editingId)) {
    shakeInput(editInput);
    return;
  }

  saveTodos(loadTodos().map(t =>
    t.id === editingId ? { ...t, text } : t
  ));
  closeEditModal();
  renderTodos();
}

// Restore saved sort preference
const savedSort = lsGet(SORT_KEY, 'added');
todoSortSel.value = savedSort;

todoSortSel.addEventListener('change', () => {
  lsSet(SORT_KEY, todoSortSel.value);
  renderTodos();
});

todoAddBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });
editSaveBtn.addEventListener('click', saveEdit);
editCancelBtn.addEventListener('click', closeEditModal);
editInput.addEventListener('keydown', e => {
  if (e.key === 'Enter')  saveEdit();
  if (e.key === 'Escape') closeEditModal();
});
editModal.addEventListener('click', e => {
  if (e.target === editModal) closeEditModal();
});

renderTodos();


/* =============================================
   Quick Links
   ============================================= */
const LINKS_KEY     = 'dashboard_links';
const linkNameInput = document.getElementById('link-name-input');
const linkUrlInput  = document.getElementById('link-url-input');
const linkAddBtn    = document.getElementById('link-add');
const linksGrid     = document.getElementById('links-grid');

function loadLinks() {
  return lsGet(LINKS_KEY, []);
}

function saveLinks(links) {
  lsSet(LINKS_KEY, links);
}

function normalizeUrl(url) {
  url = url.trim();
  if (url && !/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  return url;
}

function renderLinks() {
  const links = loadLinks();
  linksGrid.innerHTML = '';

  if (links.length === 0) {
    linksGrid.innerHTML = '<p class="links-empty">No links yet. Add your favourites above!</p>';
    return;
  }

  links.forEach(link => {
    const chip = document.createElement('a');
    chip.className = 'link-chip';
    chip.href      = link.url;
    chip.target    = '_blank';
    chip.rel       = 'noopener noreferrer';

    const label = document.createElement('span');
    label.className   = 'link-chip-label';
    label.textContent = link.name || link.url;

    const delBtn = document.createElement('button');
    delBtn.className   = 'link-chip-delete';
    delBtn.textContent = '×';
    delBtn.setAttribute('aria-label', `Remove link: ${link.name}`);
    delBtn.addEventListener('click', e => {
      e.preventDefault();
      saveLinks(loadLinks().filter(l => l.id !== link.id));
      renderLinks();
    });

    chip.appendChild(label);
    chip.appendChild(delBtn);
    linksGrid.appendChild(chip);
  });
}

function addLink() {
  const name = linkNameInput.value.trim();
  const url  = normalizeUrl(linkUrlInput.value);
  if (!url) return;

  try {
    new URL(url);
  } catch {
    linkUrlInput.focus();
    linkUrlInput.style.borderColor = 'var(--danger)';
    setTimeout(() => { linkUrlInput.style.borderColor = ''; }, 1500);
    return;
  }

  const links = loadLinks();
  links.push({ id: Date.now(), name: name || url, url });
  saveLinks(links);
  linkNameInput.value = '';
  linkUrlInput.value  = '';
  renderLinks();
}

linkAddBtn.addEventListener('click', addLink);
linkUrlInput.addEventListener('keydown',  e => { if (e.key === 'Enter') addLink(); });
linkNameInput.addEventListener('keydown', e => { if (e.key === 'Enter') addLink(); });

renderLinks();
