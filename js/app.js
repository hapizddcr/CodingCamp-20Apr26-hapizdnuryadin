// =============================================================================
// StorageModule — persists tasks and links to localStorage
// =============================================================================
const StorageModule = {
  TASKS_KEY: 'todo_dashboard_tasks',
  LINKS_KEY: 'todo_dashboard_links',
  USER_NAME_KEY: 'todo_dashboard_user_name',
  TIMER_DURATION_KEY: 'todo_dashboard_timer_duration',

  /**
   * Serialize and save the tasks array to localStorage.
   * Wraps the write in try/catch to handle quota-exceeded errors gracefully.
   * @param {Array} tasks
   */
  saveTasks(tasks) {
    try {
      localStorage.setItem(this.TASKS_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('StorageModule.saveTasks: failed to write to localStorage.', err);
    }
  },

  /**
   * Load and deserialize the tasks array from localStorage.
   * Returns an empty array if the key is absent, the value is null, or JSON
   * parsing fails for any reason.
   * @returns {Array}
   */
  loadTasks() {
    try {
      const raw = localStorage.getItem(this.TASKS_KEY);
      if (raw === null) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        console.warn('StorageModule.loadTasks: stored value is not an array; resetting to [].');
        return [];
      }
      return parsed;
    } catch (err) {
      console.warn('StorageModule.loadTasks: failed to parse localStorage data; resetting to [].', err);
      return [];
    }
  },

  /**
   * Serialize and save the links array to localStorage.
   * Wraps the write in try/catch to handle quota-exceeded errors gracefully.
   * @param {Array} links
   */
  saveLinks(links) {
    try {
      localStorage.setItem(this.LINKS_KEY, JSON.stringify(links));
    } catch (err) {
      console.error('StorageModule.saveLinks: failed to write to localStorage.', err);
    }
  },

  /**
   * Load and deserialize the links array from localStorage.
   * Returns an empty array if the key is absent, the value is null, or JSON
   * parsing fails for any reason.
   * @returns {Array}
   */
  loadLinks() {
    try {
      const raw = localStorage.getItem(this.LINKS_KEY);
      if (raw === null) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        console.warn('StorageModule.loadLinks: stored value is not an array; resetting to [].');
        return [];
      }
      return parsed;
    } catch (err) {
      console.warn('StorageModule.loadLinks: failed to parse localStorage data; resetting to [].', err);
      return [];
    }
  },

  /**
   * Save the user's custom name to localStorage.
   * The name is trimmed before saving.
   * Wraps the write in try/catch to handle quota-exceeded errors gracefully.
   * @param {string} name
   */
  saveUserName(name) {
    try {
      localStorage.setItem(this.USER_NAME_KEY, name.trim());
    } catch (err) {
      console.error('StorageModule.saveUserName: failed to write to localStorage.', err);
    }
  },

  /**
   * Load the user's custom name from localStorage.
   * Returns the name string if present, or null if absent.
   * @returns {string | null}
   */
  loadUserName() {
    try {
      const name = localStorage.getItem(this.USER_NAME_KEY);
      return name;
    } catch (err) {
      console.warn('StorageModule.loadUserName: failed to read from localStorage.', err);
      return null;
    }
  },

  /**
   * Remove the user's custom name from localStorage.
   */
  clearUserName() {
    try {
      localStorage.removeItem(this.USER_NAME_KEY);
    } catch (err) {
      console.error('StorageModule.clearUserName: failed to remove from localStorage.', err);
    }
  },

  /**
   * Save the timer duration (in minutes) to localStorage.
   * The duration is stored as a string.
   * Wraps the write in try/catch to handle quota-exceeded errors gracefully.
   * @param {number} minutes
   */
  saveTimerDuration(minutes) {
    try {
      localStorage.setItem(this.TIMER_DURATION_KEY, String(minutes));
    } catch (err) {
      console.error('StorageModule.saveTimerDuration: failed to write to localStorage.', err);
    }
  },

  /**
   * Load the timer duration (in minutes) from localStorage.
   * Returns the parsed integer if present and valid, or null if absent/invalid.
   * @returns {number | null}
   */
  loadTimerDuration() {
    try {
      const raw = localStorage.getItem(this.TIMER_DURATION_KEY);
      if (raw === null) {
        return null;
      }
      const parsed = parseInt(raw, 10);
      if (isNaN(parsed)) {
        console.warn('StorageModule.loadTimerDuration: stored value is not a valid number; returning null.');
        return null;
      }
      return parsed;
    } catch (err) {
      console.warn('StorageModule.loadTimerDuration: failed to read from localStorage.', err);
      return null;
    }
  },
};

// =============================================================================
// GreetingModule — displays current time, date, and a time-based greeting
// =============================================================================
const GreetingModule = {
  /**
   * Pure function: maps an hour (0–23) to the appropriate greeting string.
   * @param {number} hour — integer in range [0, 23]
   * @returns {string}
   */
  getGreeting(hour) {
    if (hour >= 5 && hour <= 11) return 'Good Morning';
    if (hour >= 12 && hour <= 17) return 'Good Afternoon';
    if (hour >= 18 && hour <= 21) return 'Good Evening';
    return 'Good Night'; // 22–04
  },

  /**
   * Pure function: formats a Date as a zero-padded HH:MM string.
   * @param {Date} date
   * @returns {string} e.g. "08:05"
   */
  formatTime(date) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  },

  /**
   * Pure function: formats a Date as a human-readable string.
   * @param {Date} date
   * @returns {string} e.g. "Monday, July 14, 2025"
   */
  formatDate(date) {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  /**
   * Pure function: formats a greeting with an optional custom name.
   * If name is non-null and non-empty, appends ", {name}" to the greeting.
   * @param {string} greeting — the base greeting string
   * @param {string | null} name — the custom name or null
   * @returns {string} e.g. "Good Morning, John" or "Good Morning"
   */
  formatGreetingWithName(greeting, name) {
    if (name && name.trim().length > 0) {
      return `${greeting}, ${name.trim()}`;
    }
    return greeting;
  },

  /**
   * Load the user's custom name from localStorage.
   * @returns {string | null}
   */
  loadUserName() {
    return StorageModule.loadUserName();
  },

  /**
   * Reads the current Date and updates the greeting panel DOM elements.
   * Includes custom name in greeting if one is saved.
   */
  update() {
    const now = new Date();
    const greetingEl = document.getElementById('greeting-text');
    const timeEl = document.getElementById('current-time');
    const dateEl = document.getElementById('current-date');

    const baseGreeting = this.getGreeting(now.getHours());
    const userName = this.loadUserName();
    const fullGreeting = this.formatGreetingWithName(baseGreeting, userName);

    if (greetingEl) greetingEl.textContent = fullGreeting;
    if (timeEl) timeEl.textContent = this.formatTime(now);
    if (dateEl) dateEl.textContent = this.formatDate(now);
  },

  /**
   * Save the user's custom name to localStorage and update the display.
   * Shows the clear button if name is non-empty.
   * @param {string} name
   */
  saveName(name) {
    if (name && name.trim().length > 0) {
      StorageModule.saveUserName(name);
      const clearBtn = document.getElementById('greeting-name-clear');
      if (clearBtn) clearBtn.hidden = false;
    } else {
      // Treat empty name as a clear action
      this.clearName();
      return;
    }
    this.update();
  },

  /**
   * Clear the user's custom name from localStorage and update the display.
   * Hides the clear button.
   */
  clearName() {
    StorageModule.clearUserName();
    const clearBtn = document.getElementById('greeting-name-clear');
    if (clearBtn) clearBtn.hidden = true;
    this.update();
  },

  /**
   * Calls update() immediately, then schedules it to run every 60 seconds.
   * Attaches listeners to name save and clear buttons.
   * Loads saved name and shows/hides clear button accordingly.
   */
  init() {
    this.update();
    setInterval(() => this.update(), 60000);

    // Attach listener to save button
    const saveBtn = document.getElementById('greeting-name-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const inputEl = document.getElementById('greeting-name-input');
        if (inputEl) {
          this.saveName(inputEl.value);
          inputEl.value = ''; // Clear input after saving
        }
      });
    }

    // Attach listener to clear button
    const clearBtn = document.getElementById('greeting-name-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.clearName();
        const inputEl = document.getElementById('greeting-name-input');
        if (inputEl) inputEl.value = ''; // Clear input field as well
      });
    }

    // Load saved name and show/hide clear button accordingly
    const savedName = this.loadUserName();
    if (savedName && savedName.trim().length > 0) {
      if (clearBtn) clearBtn.hidden = false;
    } else {
      if (clearBtn) clearBtn.hidden = true;
    }
  },
};

// =============================================================================
// TimerModule — 25-minute Pomodoro countdown timer
// =============================================================================
const TimerModule = {
  state: {
    remainingSeconds: 1500,
    configuredDuration: 25, // duration in minutes
    intervalId: null,
    isRunning: false,
  },

  /**
   * Pure function: converts a total number of seconds into a zero-padded MM:SS
   * string.
   * @param {number} totalSeconds — integer in range [0, 1500]
   * @returns {string} e.g. "25:00", "04:59", "00:00"
   */
  formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  },

  /**
   * Load the timer duration (in minutes) from localStorage.
   * Returns the stored value or defaults to 25 if not found.
   * @returns {number}
   */
  loadDuration() {
    const stored = StorageModule.loadTimerDuration();
    return stored !== null ? stored : 25;
  },

  /**
   * Save the timer duration (in minutes) to localStorage.
   * Validates the range (1-120), updates state.configuredDuration, and resets the timer.
   * @param {number} minutes
   */
  saveDuration(minutes) {
    const errorEl = document.getElementById('timer-duration-error');
    
    // Validate range
    if (minutes < 1 || minutes > 120) {
      if (errorEl) {
        errorEl.textContent = 'Duration must be between 1 and 120 minutes.';
        errorEl.hidden = false;
      }
      return;
    }

    // Clear any previous error
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    // Save to storage and update state
    StorageModule.saveTimerDuration(minutes);
    this.state.configuredDuration = minutes;
    
    // Reset timer to apply new duration
    this.reset();
  },

  /**
   * Called every second by setInterval. Decrements remainingSeconds, updates
   * the display, and handles the 00:00 completion case.
   */
  tick() {
    this.state.remainingSeconds -= 1;

    const display = document.getElementById('timer-display');
    if (display) {
      display.textContent = this.formatTime(this.state.remainingSeconds);
    }

    if (this.state.remainingSeconds <= 0) {
      this.stop();

      const notification = document.getElementById('timer-notification');
      if (notification) {
        notification.hidden = false;
      }

      // Attempt a Web Audio API beep; silently ignore any error.
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, ctx.currentTime);
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1);
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 1);
      } catch (_err) {
        // Web Audio API unavailable or blocked — silently ignore.
      }
    }
  },

  /**
   * Starts the countdown. Guards against double-start: if already running,
   * this is a no-op.
   */
  start() {
    if (this.state.isRunning) return;
    this.state.isRunning = true;
    this.state.intervalId = setInterval(() => this.tick(), 1000);
  },

  /**
   * Pauses the countdown. Clears the interval but retains remainingSeconds.
   */
  stop() {
    clearInterval(this.state.intervalId);
    this.state.intervalId = null;
    this.state.isRunning = false;
  },

  /**
   * Stops any active countdown, restores the timer to the configured duration, and hides the
   * completion notification.
   */
  reset() {
    this.stop();
    this.state.remainingSeconds = this.state.configuredDuration * 60;

    const display = document.getElementById('timer-display');
    if (display) {
      display.textContent = this.formatTime(this.state.remainingSeconds);
    }

    const notification = document.getElementById('timer-notification');
    if (notification) {
      notification.hidden = true;
    }
  },

  /**
   * Attaches click listeners to the timer control buttons.
   * Loads saved duration, initializes remainingSeconds, and updates the duration input display.
   */
  init() {
    // Load saved duration and initialize state
    this.state.configuredDuration = this.loadDuration();
    this.state.remainingSeconds = this.state.configuredDuration * 60;

    // Update display to match loaded duration
    const display = document.getElementById('timer-display');
    if (display) {
      display.textContent = this.formatTime(this.state.remainingSeconds);
    }

    // Update duration input to match loaded duration
    const durationInput = document.getElementById('timer-duration-input');
    if (durationInput) {
      durationInput.value = this.state.configuredDuration;
    }

    // Attach listeners to control buttons
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');

    if (startBtn) startBtn.addEventListener('click', () => this.start());
    if (stopBtn) stopBtn.addEventListener('click', () => this.stop());
    if (resetBtn) resetBtn.addEventListener('click', () => this.reset());

    // Attach listener to duration save button
    const durationSaveBtn = document.getElementById('timer-duration-save');
    if (durationSaveBtn) {
      durationSaveBtn.addEventListener('click', () => {
        if (durationInput) {
          const minutes = parseInt(durationInput.value, 10);
          if (!isNaN(minutes)) {
            this.saveDuration(minutes);
          }
        }
      });
    }
  },
};

// =============================================================================
// TaskListModule — add, edit, toggle, delete tasks; persist to localStorage
// =============================================================================
const TaskListModule = {
  state: {
    tasks: [],
  },

  /**
   * Pure function: returns false if the trimmed text is empty.
   * @param {string} text
   * @returns {boolean}
   */
  validate(text) {
    return text.trim().length > 0;
  },

  /**
   * Pure function: returns true if a task with the same trimmed, lowercase
   * description already exists in the task list.
   * @param {string} description
   * @returns {boolean}
   */
  isDuplicate(description) {
    const normalizedInput = description.trim().toLowerCase();
    return this.state.tasks.some(
      (task) => task.description.trim().toLowerCase() === normalizedInput
    );
  },

  /**
   * Rebuilds #tasks-container from state.tasks.
   * Each <li> contains a checkbox, text span, hidden edit input,
   * Edit/Save/Delete buttons. Completed tasks get the "completed" class.
   */
  render() {
    const container = document.getElementById('tasks-container');
    if (!container) return;

    container.innerHTML = '';

    this.state.tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' completed' : '');
      li.dataset.id = task.id;

      // Checkbox toggle
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-toggle';
      checkbox.checked = task.completed;

      // Text span
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.description;

      // Edit input (hidden by default)
      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'task-edit-input';
      editInput.value = task.description;
      editInput.hidden = true;

      // Edit button
      const editBtn = document.createElement('button');
      editBtn.className = 'task-edit-btn';
      editBtn.textContent = 'Edit';

      // Save button (hidden by default)
      const saveBtn = document.createElement('button');
      saveBtn.className = 'task-save-btn';
      saveBtn.textContent = 'Save';
      saveBtn.hidden = true;

      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'task-delete-btn';
      deleteBtn.textContent = 'Delete';

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(editInput);
      li.appendChild(editBtn);
      li.appendChild(saveBtn);
      li.appendChild(deleteBtn);

      container.appendChild(li);
    });
  },

  /**
   * Validates description; on failure shows #task-error.
   * On success creates a new task, persists, re-renders, and clears the input.
   * @param {string} description
   */
  addTask(description) {
    const errorEl = document.getElementById('task-error');

    if (!this.validate(description)) {
      if (errorEl) {
        errorEl.textContent = 'Task description cannot be empty.';
        errorEl.hidden = false;
      }
      return;
    }

    if (this.isDuplicate(description)) {
      if (errorEl) {
        errorEl.textContent = 'This task already exists';
        errorEl.hidden = false;
      }
      return;
    }

    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : Date.now().toString() + Math.random();

    this.state.tasks.push({
      id,
      description: description.trim(),
      completed: false,
    });

    StorageModule.saveTasks(this.state.tasks);
    this.render();

    const inputEl = document.getElementById('task-input');
    if (inputEl) inputEl.value = '';
  },

  /**
   * Validates newText; on failure shows an inline error and retains previous
   * text. On success updates the task description, persists, and re-renders.
   * @param {string} id
   * @param {string} newText
   */
  editTask(id, newText) {
    if (!this.validate(newText)) {
      // Show inline error on the matching task item
      const li = document.querySelector(`.task-item[data-id="${id}"]`);
      if (li) {
        let inlineError = li.querySelector('.task-inline-error');
        if (!inlineError) {
          inlineError = document.createElement('span');
          inlineError.className = 'task-inline-error error-msg';
          li.appendChild(inlineError);
        }
        inlineError.textContent = 'Description cannot be empty.';
        inlineError.hidden = false;

        // Restore the edit input to the previous description
        const editInput = li.querySelector('.task-edit-input');
        const task = this.state.tasks.find((t) => t.id === id);
        if (editInput && task) {
          editInput.value = task.description;
        }
      }
      return;
    }

    const task = this.state.tasks.find((t) => t.id === id);
    if (task) {
      task.description = newText.trim();
      StorageModule.saveTasks(this.state.tasks);
      this.render();
    }
  },

  /**
   * Flips the completed boolean on the matching task, persists, and re-renders.
   * @param {string} id
   */
  toggleTask(id) {
    const task = this.state.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      StorageModule.saveTasks(this.state.tasks);
      this.render();
    }
  },

  /**
   * Removes the task with the given id, persists, and re-renders.
   * @param {string} id
   */
  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter((t) => t.id !== id);
    StorageModule.saveTasks(this.state.tasks);
    this.render();
  },

  /**
   * Loads tasks from storage, renders, and wires up event listeners.
   * Uses event delegation on #tasks-container for toggle/edit/save/delete.
   */
  init() {
    this.state.tasks = StorageModule.loadTasks();
    this.render();

    // Form submit — add task
    const form = document.getElementById('task-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputEl = document.getElementById('task-input');
        if (inputEl) {
          this.addTask(inputEl.value);
        }
      });
    }

    // Event delegation on #tasks-container
    const container = document.getElementById('tasks-container');
    if (container) {
      container.addEventListener('click', (e) => {
        const li = e.target.closest('.task-item');
        if (!li) return;
        const id = li.dataset.id;

        // Toggle checkbox
        if (e.target.classList.contains('task-toggle')) {
          this.toggleTask(id);
          return;
        }

        // Edit button — switch to edit mode
        if (e.target.classList.contains('task-edit-btn')) {
          const span = li.querySelector('.task-text');
          const editInput = li.querySelector('.task-edit-input');
          const editBtn = li.querySelector('.task-edit-btn');
          const saveBtn = li.querySelector('.task-save-btn');

          if (span) span.hidden = true;
          if (editInput) {
            editInput.hidden = false;
            editInput.focus();
          }
          if (editBtn) editBtn.hidden = true;
          if (saveBtn) saveBtn.hidden = false;
          return;
        }

        // Save button — commit edit
        if (e.target.classList.contains('task-save-btn')) {
          const editInput = li.querySelector('.task-edit-input');
          if (editInput) {
            this.editTask(id, editInput.value);
          }
          return;
        }

        // Delete button
        if (e.target.classList.contains('task-delete-btn')) {
          this.deleteTask(id);
          return;
        }
      });
    }
  },
};

// =============================================================================
// QuickLinksModule — add and delete URL shortcuts; persist to localStorage
// =============================================================================
const QuickLinksModule = {
  state: {
    links: [],
  },

  /**
   * Pure function: returns false if the trimmed label is empty.
   * @param {string} label
   * @returns {boolean}
   */
  validateLabel(label) {
    return label.trim().length > 0;
  },

  /**
   * Pure function: returns false if the URL does not start with "http://" or
   * "https://".
   * @param {string} url
   * @returns {boolean}
   */
  validateUrl(url) {
    return url.startsWith('http://') || url.startsWith('https://');
  },

  /**
   * Rebuilds #links-container from state.links.
   * Each entry is a .link-item div containing an <a> with target="_blank"
   * rel="noopener noreferrer" and a .link-delete-btn button.
   */
  render() {
    const container = document.getElementById('links-container');
    if (!container) return;

    container.innerHTML = '';

    this.state.links.forEach((link) => {
      const div = document.createElement('div');
      div.className = 'link-item';
      div.dataset.id = link.id;

      const a = document.createElement('a');
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'link-btn';
      a.textContent = link.label;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'link-delete-btn';
      deleteBtn.textContent = '×';

      div.appendChild(a);
      div.appendChild(deleteBtn);

      container.appendChild(div);
    });
  },

  /**
   * Validates label and URL; on any failure shows #link-error with an
   * appropriate message. On success generates an ID, pushes the new link to
   * state.links, persists, re-renders, and clears the form inputs.
   * @param {string} label
   * @param {string} url
   */
  addLink(label, url) {
    const errorEl = document.getElementById('link-error');

    if (!this.validateLabel(label)) {
      if (errorEl) {
        errorEl.textContent = 'Link label cannot be empty.';
        errorEl.hidden = false;
      }
      return;
    }

    if (!this.validateUrl(url)) {
      if (errorEl) {
        errorEl.textContent = 'URL must start with "http://" or "https://".';
        errorEl.hidden = false;
      }
      return;
    }

    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : Date.now().toString() + Math.random();

    this.state.links.push({
      id,
      label: label.trim(),
      url,
    });

    StorageModule.saveLinks(this.state.links);
    this.render();

    const labelEl = document.getElementById('link-label');
    const urlEl = document.getElementById('link-url');
    if (labelEl) labelEl.value = '';
    if (urlEl) urlEl.value = '';
  },

  /**
   * Removes the link with the given id, persists, and re-renders.
   * @param {string} id
   */
  deleteLink(id) {
    this.state.links = this.state.links.filter((l) => l.id !== id);
    StorageModule.saveLinks(this.state.links);
    this.render();
  },

  /**
   * Loads links from storage, renders, and wires up event listeners.
   * Uses event delegation on #links-container for delete actions.
   */
  init() {
    this.state.links = StorageModule.loadLinks();
    this.render();

    // Form submit — add link
    const form = document.getElementById('link-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const labelEl = document.getElementById('link-label');
        const urlEl = document.getElementById('link-url');
        if (labelEl && urlEl) {
          this.addLink(labelEl.value, urlEl.value);
        }
      });
    }

    // Event delegation on #links-container for delete actions
    const container = document.getElementById('links-container');
    if (container) {
      container.addEventListener('click', (e) => {
        if (e.target.classList.contains('link-delete-btn')) {
          const div = e.target.closest('.link-item');
          if (div) {
            this.deleteLink(div.dataset.id);
          }
        }
      });
    }
  },
};

// =============================================================================
// Initialisation — wire all modules together on DOMContentLoaded
// =============================================================================
// All modules are defined as plain objects on the global scope (no ES module
// syntax) so that the file works when opened via the file:// protocol.
// Only these four module names are exposed globally; no other state leaks out.
//
// Requirements: 6.4, 7.2, 7.3
document.addEventListener('DOMContentLoaded', function () {
  GreetingModule.init();
  TimerModule.init();
  TaskListModule.init();
  QuickLinksModule.init();
});
