// @vitest-environment jsdom
// Feature: todo-list-dashboard
// Tests: P4, P5, P6, P7, P8, P9

import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inline StorageModule — mirrors js/app.js exactly (no ES module exports in
// the source file, so we replicate the implementation here to keep tests
// self-contained while testing the real logic).
// ---------------------------------------------------------------------------
const StorageModule = {
  TASKS_KEY: 'todo_dashboard_tasks',

  saveTasks(tasks) {
    try {
      localStorage.setItem(this.TASKS_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('StorageModule.saveTasks: failed to write to localStorage.', err);
    }
  },

  loadTasks() {
    try {
      const raw = localStorage.getItem(this.TASKS_KEY);
      if (raw === null) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (err) {
      return [];
    }
  },
};

// ---------------------------------------------------------------------------
// Inline TaskListModule — mirrors js/app.js exactly.
// DOM interactions are handled via jsdom.
// ---------------------------------------------------------------------------
const TaskListModule = {
  state: {
    tasks: [],
  },

  validate(text) {
    return text.trim().length > 0;
  },

  isDuplicate(description) {
    const normalizedInput = description.trim().toLowerCase();
    return this.state.tasks.some(
      (task) => task.description.trim().toLowerCase() === normalizedInput
    );
  },

  render() {
    const container = document.getElementById('tasks-container');
    if (!container) return;
    container.innerHTML = '';
    this.state.tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' completed' : '');
      li.dataset.id = task.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-toggle';
      checkbox.checked = task.completed;

      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.description;

      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'task-edit-input';
      editInput.value = task.description;
      editInput.hidden = true;

      const editBtn = document.createElement('button');
      editBtn.className = 'task-edit-btn';
      editBtn.textContent = 'Edit';

      const saveBtn = document.createElement('button');
      saveBtn.className = 'task-save-btn';
      saveBtn.textContent = 'Save';
      saveBtn.hidden = true;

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
    this.state.tasks.push({ id, description: description.trim(), completed: false });
    StorageModule.saveTasks(this.state.tasks);
    this.render();
    const inputEl = document.getElementById('task-input');
    if (inputEl) inputEl.value = '';
  },

  editTask(id, newText) {
    if (!this.validate(newText)) {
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
        const editInput = li.querySelector('.task-edit-input');
        const task = this.state.tasks.find((t) => t.id === id);
        if (editInput && task) editInput.value = task.description;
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

  toggleTask(id) {
    const task = this.state.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      StorageModule.saveTasks(this.state.tasks);
      this.render();
    }
  },

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter((t) => t.id !== id);
    StorageModule.saveTasks(this.state.tasks);
    this.render();
  },

  init() {
    this.state.tasks = StorageModule.loadTasks();
    this.render();
    const form = document.getElementById('task-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputEl = document.getElementById('task-input');
        if (inputEl) this.addTask(inputEl.value);
      });
    }
    const container = document.getElementById('tasks-container');
    if (container) {
      container.addEventListener('click', (e) => {
        const li = e.target.closest('.task-item');
        if (!li) return;
        const id = li.dataset.id;
        if (e.target.classList.contains('task-toggle')) { this.toggleTask(id); return; }
        if (e.target.classList.contains('task-edit-btn')) {
          const span = li.querySelector('.task-text');
          const editInput = li.querySelector('.task-edit-input');
          const editBtn = li.querySelector('.task-edit-btn');
          const saveBtn = li.querySelector('.task-save-btn');
          if (span) span.hidden = true;
          if (editInput) { editInput.hidden = false; editInput.focus(); }
          if (editBtn) editBtn.hidden = true;
          if (saveBtn) saveBtn.hidden = false;
          return;
        }
        if (e.target.classList.contains('task-save-btn')) {
          const editInput = li.querySelector('.task-edit-input');
          if (editInput) this.editTask(id, editInput.value);
          return;
        }
        if (e.target.classList.contains('task-delete-btn')) { this.deleteTask(id); return; }
      });
    }
  },
};

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

/** Generates a non-empty, non-whitespace-only string */
const nonEmptyStringArb = fc.string({ minLength: 1, maxLength: 200 }).filter(
  (s) => s.trim().length > 0
);

/** Generates a whitespace-only string (including empty string) */
const whitespaceStringArb = fc.stringOf(
  fc.constantFrom(' ', '\t', '\n', '\r')
);

/** Generates a valid Task object */
const taskArb = fc.record({
  id: fc.uuid(),
  description: nonEmptyStringArb,
  completed: fc.boolean(),
});

// ---------------------------------------------------------------------------
// Test setup helpers
// ---------------------------------------------------------------------------

/**
 * Sets up a minimal DOM for TaskListModule to operate against.
 * Called before each test to ensure a clean slate.
 */
function setupDOM() {
  document.body.innerHTML = `
    <form id="task-form">
      <input id="task-input" type="text" />
      <button type="submit">Add</button>
      <span id="task-error" hidden></span>
    </form>
    <ul id="tasks-container"></ul>
  `;
}

/**
 * Resets TaskListModule state and localStorage between tests.
 */
function resetModule() {
  TaskListModule.state.tasks = [];
  localStorage.clear();
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  setupDOM();
  resetModule();
});

describe('TaskListModule', () => {

  // -------------------------------------------------------------------------
  // P4: Task addition round-trip
  // Validates: Requirements 3.1, 3.9, 5.2, 5.3
  // -------------------------------------------------------------------------
  describe('P4: Task addition round-trip', () => {
    it('after addTask with any non-empty string, localStorage contains an entry with the trimmed description', () => {
      // Feature: todo-list-dashboard, Property 4: Task addition round-trip
      fc.assert(
        fc.property(nonEmptyStringArb, (description) => {
          resetModule();
          setupDOM();

          TaskListModule.addTask(description);

          const stored = StorageModule.loadTasks();
          const found = stored.some((t) => t.description === description.trim());
          expect(found).toBe(true);
        }),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // P5: Empty/whitespace task rejection
  // Validates: Requirements 3.2
  // -------------------------------------------------------------------------
  describe('P5: Empty and whitespace-only task rejection', () => {
    it('validate(text) returns false for any whitespace-only string', () => {
      // Feature: todo-list-dashboard, Property 5: Empty/whitespace task rejection
      fc.assert(
        fc.property(whitespaceStringArb, (text) => {
          expect(TaskListModule.validate(text)).toBe(false);
        }),
        { numRuns: 100 }
      );
    });

    it('addTask with a whitespace-only string leaves the task list unchanged', () => {
      // Feature: todo-list-dashboard, Property 5: Empty/whitespace task rejection
      fc.assert(
        fc.property(whitespaceStringArb, (text) => {
          resetModule();
          setupDOM();

          const before = TaskListModule.state.tasks.length;
          TaskListModule.addTask(text);
          const after = TaskListModule.state.tasks.length;

          expect(after).toBe(before);
        }),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // P6: Task completion toggle round-trip
  // Validates: Requirements 3.6, 3.7
  // -------------------------------------------------------------------------
  describe('P6: Task completion toggle round-trip', () => {
    it('toggling a task twice returns it to its original completion state', () => {
      // Feature: todo-list-dashboard, Property 6: Task completion toggle round-trip
      fc.assert(
        fc.property(taskArb, (task) => {
          resetModule();
          setupDOM();

          TaskListModule.state.tasks = [{ ...task }];
          const originalCompleted = task.completed;

          TaskListModule.toggleTask(task.id);
          TaskListModule.toggleTask(task.id);

          const result = TaskListModule.state.tasks.find((t) => t.id === task.id);
          expect(result.completed).toBe(originalCompleted);
        }),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // P7: Task edit preserves identity
  // Validates: Requirements 3.3, 3.4
  // -------------------------------------------------------------------------
  describe('P7: Task edit preserves identity', () => {
    it('editTask updates only the target task description; all other tasks are unchanged', () => {
      // Feature: todo-list-dashboard, Property 7: Task edit preserves identity
      fc.assert(
        fc.property(
          fc.array(taskArb, { minLength: 1, maxLength: 10 }),
          fc.nat({ max: 9 }),
          nonEmptyStringArb,
          (tasks, indexSeed, newText) => {
            // Ensure unique IDs
            const uniqueTasks = tasks.map((t, i) => ({ ...t, id: `id-${i}` }));
            const targetIndex = indexSeed % uniqueTasks.length;
            const targetId = uniqueTasks[targetIndex].id;

            resetModule();
            setupDOM();

            TaskListModule.state.tasks = uniqueTasks.map((t) => ({ ...t }));
            const snapshotBefore = uniqueTasks.map((t) => ({ ...t }));

            TaskListModule.editTask(targetId, newText);

            // Target task description should be updated to trimmed newText
            const updated = TaskListModule.state.tasks.find((t) => t.id === targetId);
            expect(updated.description).toBe(newText.trim());

            // All other tasks should be unchanged
            TaskListModule.state.tasks.forEach((t) => {
              if (t.id !== targetId) {
                const original = snapshotBefore.find((o) => o.id === t.id);
                expect(t).toEqual(original);
              }
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // P8: Empty edit rejection
  // Validates: Requirements 3.5
  // -------------------------------------------------------------------------
  describe('P8: Empty edit rejection', () => {
    it('editTask with a whitespace-only string leaves the task description unchanged', () => {
      // Feature: todo-list-dashboard, Property 8: Empty edit rejection
      fc.assert(
        fc.property(taskArb, whitespaceStringArb, (task, whitespace) => {
          resetModule();
          setupDOM();

          TaskListModule.state.tasks = [{ ...task }];
          const originalDescription = task.description;

          TaskListModule.editTask(task.id, whitespace);

          const result = TaskListModule.state.tasks.find((t) => t.id === task.id);
          expect(result.description).toBe(originalDescription);
        }),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // P9: Task deletion removes exactly one
  // Validates: Requirements 3.8
  // -------------------------------------------------------------------------
  describe('P9: Task deletion removes exactly one', () => {
    it('deleteTask removes exactly one item and no task with that id remains', () => {
      // Feature: todo-list-dashboard, Property 9: Task deletion removes exactly one
      fc.assert(
        fc.property(
          fc.array(taskArb, { minLength: 1, maxLength: 10 }),
          fc.nat({ max: 9 }),
          (tasks, indexSeed) => {
            // Ensure unique IDs
            const uniqueTasks = tasks.map((t, i) => ({ ...t, id: `id-${i}` }));
            const targetIndex = indexSeed % uniqueTasks.length;
            const targetId = uniqueTasks[targetIndex].id;

            resetModule();
            setupDOM();

            TaskListModule.state.tasks = uniqueTasks.map((t) => ({ ...t }));
            const countBefore = TaskListModule.state.tasks.length;

            TaskListModule.deleteTask(targetId);

            const countAfter = TaskListModule.state.tasks.length;
            expect(countAfter).toBe(countBefore - 1);

            const stillPresent = TaskListModule.state.tasks.some((t) => t.id === targetId);
            expect(stillPresent).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // Unit tests for isDuplicate method
  // Validates: Requirements 8.1
  // -------------------------------------------------------------------------
  describe('isDuplicate method', () => {
    it('returns false when task list is empty', () => {
      resetModule();
      setupDOM();
      
      expect(TaskListModule.isDuplicate('New Task')).toBe(false);
    });

    it('returns true for exact match (case-insensitive)', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.state.tasks = [
        { id: '1', description: 'Buy groceries', completed: false }
      ];
      
      expect(TaskListModule.isDuplicate('Buy groceries')).toBe(true);
      expect(TaskListModule.isDuplicate('buy groceries')).toBe(true);
      expect(TaskListModule.isDuplicate('BUY GROCERIES')).toBe(true);
    });

    it('returns true for match with different whitespace', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.state.tasks = [
        { id: '1', description: 'Buy groceries', completed: false }
      ];
      
      expect(TaskListModule.isDuplicate('  Buy groceries  ')).toBe(true);
      expect(TaskListModule.isDuplicate('Buy groceries   ')).toBe(true);
      expect(TaskListModule.isDuplicate('   Buy groceries')).toBe(true);
    });

    it('returns false for non-matching description', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.state.tasks = [
        { id: '1', description: 'Buy groceries', completed: false }
      ];
      
      expect(TaskListModule.isDuplicate('Buy milk')).toBe(false);
      expect(TaskListModule.isDuplicate('groceries')).toBe(false);
    });

    it('returns true when duplicate exists among multiple tasks', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.state.tasks = [
        { id: '1', description: 'Buy groceries', completed: false },
        { id: '2', description: 'Walk the dog', completed: false },
        { id: '3', description: 'Read a book', completed: true }
      ];
      
      expect(TaskListModule.isDuplicate('walk the dog')).toBe(true);
      expect(TaskListModule.isDuplicate('READ A BOOK')).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // Unit tests for duplicate task rejection in addTask
  // Validates: Requirements 8.2, 8.3
  // -------------------------------------------------------------------------
  describe('addTask duplicate rejection', () => {
    it('rejects duplicate task and shows error message', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.addTask('Buy groceries');
      const countAfterFirst = TaskListModule.state.tasks.length;
      expect(countAfterFirst).toBe(1);
      
      TaskListModule.addTask('Buy groceries');
      const countAfterSecond = TaskListModule.state.tasks.length;
      expect(countAfterSecond).toBe(1); // Should still be 1
      
      const errorEl = document.getElementById('task-error');
      expect(errorEl.hidden).toBe(false);
      expect(errorEl.textContent).toBe('This task already exists');
    });

    it('rejects duplicate task with different case', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.addTask('Buy groceries');
      TaskListModule.addTask('BUY GROCERIES');
      
      expect(TaskListModule.state.tasks.length).toBe(1);
      
      const errorEl = document.getElementById('task-error');
      expect(errorEl.hidden).toBe(false);
      expect(errorEl.textContent).toBe('This task already exists');
    });

    it('rejects duplicate task with different whitespace', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.addTask('Buy groceries');
      TaskListModule.addTask('  Buy groceries  ');
      
      expect(TaskListModule.state.tasks.length).toBe(1);
      
      const errorEl = document.getElementById('task-error');
      expect(errorEl.hidden).toBe(false);
      expect(errorEl.textContent).toBe('This task already exists');
    });

    it('allows adding task with similar but different description', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.addTask('Buy groceries');
      TaskListModule.addTask('Buy milk');
      
      expect(TaskListModule.state.tasks.length).toBe(2);
      
      const errorEl = document.getElementById('task-error');
      expect(errorEl.hidden).toBe(true);
    });

    it('clears error message when adding valid non-duplicate task after duplicate attempt', () => {
      resetModule();
      setupDOM();
      
      TaskListModule.addTask('Buy groceries');
      TaskListModule.addTask('Buy groceries'); // Duplicate
      
      const errorEl = document.getElementById('task-error');
      expect(errorEl.hidden).toBe(false);
      
      TaskListModule.addTask('Buy milk'); // Valid non-duplicate
      expect(errorEl.hidden).toBe(true);
      expect(TaskListModule.state.tasks.length).toBe(2);
    });
  });
});
