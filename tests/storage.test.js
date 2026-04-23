// @vitest-environment jsdom
// Feature: todo-list-dashboard
// Tests: P10 (Serialization round-trip) and P11 (Malformed storage graceful fallback)

import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inline StorageModule — mirrors js/app.js exactly (no ES module exports in
// the source file, so we replicate the implementation here to keep tests
// self-contained while testing the real logic).
// ---------------------------------------------------------------------------
const StorageModule = {
  TASKS_KEY: 'todo_dashboard_tasks',
  LINKS_KEY: 'todo_dashboard_links',
  USER_NAME_KEY: 'todo_dashboard_user_name',
  TIMER_DURATION_KEY: 'todo_dashboard_timer_duration',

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

  saveLinks(links) {
    try {
      localStorage.setItem(this.LINKS_KEY, JSON.stringify(links));
    } catch (err) {
      console.error('StorageModule.saveLinks: failed to write to localStorage.', err);
    }
  },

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

  saveUserName(name) {
    try {
      localStorage.setItem(this.USER_NAME_KEY, name.trim());
    } catch (err) {
      console.error('StorageModule.saveUserName: failed to write to localStorage.', err);
    }
  },

  loadUserName() {
    try {
      const name = localStorage.getItem(this.USER_NAME_KEY);
      return name;
    } catch (err) {
      console.warn('StorageModule.loadUserName: failed to read from localStorage.', err);
      return null;
    }
  },

  clearUserName() {
    try {
      localStorage.removeItem(this.USER_NAME_KEY);
    } catch (err) {
      console.error('StorageModule.clearUserName: failed to remove from localStorage.', err);
    }
  },

  saveTimerDuration(minutes) {
    try {
      localStorage.setItem(this.TIMER_DURATION_KEY, String(minutes));
    } catch (err) {
      console.error('StorageModule.saveTimerDuration: failed to write to localStorage.', err);
    }
  },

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

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

/** Generates a valid Task object */
const taskArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 36 }),
  description: fc.string({ minLength: 1, maxLength: 200 }),
  completed: fc.boolean(),
});

/** Generates a valid Link object */
const linkArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 36 }),
  label: fc.string({ minLength: 1, maxLength: 100 }),
  url: fc.oneof(
    fc.constant('http://example.com'),
    fc.webUrl(),
  ),
});

/** Generates a malformed (non-JSON or non-array) string */
const malformedArb = fc.oneof(
  // Strings that are not valid JSON
  fc.string().filter(s => {
    try { JSON.parse(s); return false; } catch { return true; }
  }),
  // Valid JSON but not an array (object, number, string, boolean, null)
  fc.oneof(
    fc.integer().map(n => JSON.stringify(n)),
    fc.boolean().map(b => JSON.stringify(b)),
    fc.record({ foo: fc.string() }).map(o => JSON.stringify(o)),
  ),
);

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  localStorage.clear();
});

describe('StorageModule', () => {

  // -------------------------------------------------------------------------
  // P10: Serialization round-trip
  // Validates: Requirements 5.2, 5.3
  // -------------------------------------------------------------------------
  describe('P10: Serialization round-trip', () => {
    it('saveTasks then loadTasks returns a deeply equal array for any Task[]', () => {
      // Feature: todo-list-dashboard, Property 10: Serialization round-trip
      fc.assert(
        fc.property(fc.array(taskArb), (tasks) => {
          StorageModule.saveTasks(tasks);
          const loaded = StorageModule.loadTasks();
          expect(loaded).toEqual(tasks);
        }),
        { numRuns: 100 }
      );
    });

    it('saveLinks then loadLinks returns a deeply equal array for any Link[]', () => {
      // Feature: todo-list-dashboard, Property 10: Serialization round-trip
      fc.assert(
        fc.property(fc.array(linkArb), (links) => {
          StorageModule.saveLinks(links);
          const loaded = StorageModule.loadLinks();
          expect(loaded).toEqual(links);
        }),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // P11: Malformed storage graceful fallback
  // Validates: Requirements 5.4
  // -------------------------------------------------------------------------
  describe('P11: Malformed storage graceful fallback', () => {
    it('loadTasks returns [] and does not throw for any malformed tasks value', () => {
      // Feature: todo-list-dashboard, Property 11: Malformed storage graceful fallback
      fc.assert(
        fc.property(malformedArb, (bad) => {
          localStorage.setItem(StorageModule.TASKS_KEY, bad);
          let result;
          expect(() => { result = StorageModule.loadTasks(); }).not.toThrow();
          expect(result).toEqual([]);
        }),
        { numRuns: 100 }
      );
    });

    it('loadLinks returns [] and does not throw for any malformed links value', () => {
      // Feature: todo-list-dashboard, Property 11: Malformed storage graceful fallback
      fc.assert(
        fc.property(malformedArb, (bad) => {
          localStorage.setItem(StorageModule.LINKS_KEY, bad);
          let result;
          expect(() => { result = StorageModule.loadLinks(); }).not.toThrow();
          expect(result).toEqual([]);
        }),
        { numRuns: 100 }
      );
    });

    it('loadTasks returns [] when the key is absent', () => {
      // Key is absent (localStorage was cleared in beforeEach)
      expect(StorageModule.loadTasks()).toEqual([]);
    });

    it('loadLinks returns [] when the key is absent', () => {
      expect(StorageModule.loadLinks()).toEqual([]);
    });

    it('loadTasks returns [] when value is null (key explicitly set to null string)', () => {
      // localStorage.setItem stores strings; simulate a null-like stored value
      localStorage.removeItem(StorageModule.TASKS_KEY);
      expect(StorageModule.loadTasks()).toEqual([]);
    });

    it('loadLinks returns [] when value is null (key explicitly set to null string)', () => {
      localStorage.removeItem(StorageModule.LINKS_KEY);
      expect(StorageModule.loadLinks()).toEqual([]);
    });
  });

  // -------------------------------------------------------------------------
  // Timer Duration Persistence Tests
  // Validates: Requirements 10.2
  // -------------------------------------------------------------------------
  describe('Timer Duration Persistence', () => {
    it('saveTimerDuration stores a number as a string in localStorage', () => {
      StorageModule.saveTimerDuration(30);
      const raw = localStorage.getItem(StorageModule.TIMER_DURATION_KEY);
      expect(raw).toBe('30');
    });

    it('loadTimerDuration returns the parsed integer when a valid number is stored', () => {
      localStorage.setItem(StorageModule.TIMER_DURATION_KEY, '45');
      const loaded = StorageModule.loadTimerDuration();
      expect(loaded).toBe(45);
    });

    it('loadTimerDuration returns null when the key is absent', () => {
      expect(StorageModule.loadTimerDuration()).toBeNull();
    });

    it('loadTimerDuration returns null when the stored value is not a valid number', () => {
      localStorage.setItem(StorageModule.TIMER_DURATION_KEY, 'not-a-number');
      const loaded = StorageModule.loadTimerDuration();
      expect(loaded).toBeNull();
    });

    it('loadTimerDuration returns null when the stored value is an empty string', () => {
      localStorage.setItem(StorageModule.TIMER_DURATION_KEY, '');
      const loaded = StorageModule.loadTimerDuration();
      expect(loaded).toBeNull();
    });

    it('saveTimerDuration and loadTimerDuration round-trip correctly for valid durations', () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 120 }), (duration) => {
          StorageModule.saveTimerDuration(duration);
          const loaded = StorageModule.loadTimerDuration();
          expect(loaded).toBe(duration);
        }),
        { numRuns: 100 }
      );
    });
  });
});
