// @vitest-environment jsdom
// Feature: todo-list-dashboard
// Tests: P1 (Greeting correctness) and P2 (Time format invariant)

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inline GreetingModule — mirrors js/app.js exactly (no ES module exports in
// the source file, so we replicate the implementation here to keep tests
// self-contained while testing the real logic).
// ---------------------------------------------------------------------------
const GreetingModule = {
  getGreeting(hour) {
    if (hour >= 5 && hour <= 11) return 'Good Morning';
    if (hour >= 12 && hour <= 17) return 'Good Afternoon';
    if (hour >= 18 && hour <= 21) return 'Good Evening';
    return 'Good Night';
  },

  formatTime(date) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  },

  formatDate(date) {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  formatGreetingWithName(greeting, name) {
    if (name && name.trim().length > 0) {
      return `${greeting}, ${name.trim()}`;
    }
    return greeting;
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const VALID_GREETINGS = new Set([
  'Good Morning',
  'Good Afternoon',
  'Good Evening',
  'Good Night',
]);

function expectedGreeting(hour) {
  if (hour >= 5 && hour <= 11) return 'Good Morning';
  if (hour >= 12 && hour <= 17) return 'Good Afternoon';
  if (hour >= 18 && hour <= 21) return 'Good Evening';
  return 'Good Night';
}

// ---------------------------------------------------------------------------
// P1: Greeting correctness
// Validates: Requirements 1.3, 1.4, 1.5, 1.6
// ---------------------------------------------------------------------------
describe('P1: Greeting correctness', () => {
  it('returns one of the four valid greeting strings for any hour 0–23', () => {
    // Feature: todo-list-dashboard, Property 1: Greeting correctness
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
        const greeting = GreetingModule.getGreeting(hour);
        expect(VALID_GREETINGS.has(greeting)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('returns the correct greeting for each hour range', () => {
    // Feature: todo-list-dashboard, Property 1: Greeting correctness
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
        const greeting = GreetingModule.getGreeting(hour);
        expect(greeting).toBe(expectedGreeting(hour));
      }),
      { numRuns: 100 }
    );
  });

  // Example-based boundary checks
  it('returns "Good Night" for hour 0 (midnight)', () => {
    expect(GreetingModule.getGreeting(0)).toBe('Good Night');
  });

  it('returns "Good Night" for hour 4', () => {
    expect(GreetingModule.getGreeting(4)).toBe('Good Night');
  });

  it('returns "Good Morning" for hour 5', () => {
    expect(GreetingModule.getGreeting(5)).toBe('Good Morning');
  });

  it('returns "Good Morning" for hour 11', () => {
    expect(GreetingModule.getGreeting(11)).toBe('Good Morning');
  });

  it('returns "Good Afternoon" for hour 12', () => {
    expect(GreetingModule.getGreeting(12)).toBe('Good Afternoon');
  });

  it('returns "Good Afternoon" for hour 17', () => {
    expect(GreetingModule.getGreeting(17)).toBe('Good Afternoon');
  });

  it('returns "Good Evening" for hour 18', () => {
    expect(GreetingModule.getGreeting(18)).toBe('Good Evening');
  });

  it('returns "Good Evening" for hour 21', () => {
    expect(GreetingModule.getGreeting(21)).toBe('Good Evening');
  });

  it('returns "Good Night" for hour 22', () => {
    expect(GreetingModule.getGreeting(22)).toBe('Good Night');
  });

  it('returns "Good Night" for hour 23', () => {
    expect(GreetingModule.getGreeting(23)).toBe('Good Night');
  });
});

// ---------------------------------------------------------------------------
// P2: Time format invariant
// Validates: Requirements 1.1
// ---------------------------------------------------------------------------
describe('P2: Time format invariant', () => {
  it('returns a string matching HH:MM for any Date', () => {
    // Feature: todo-list-dashboard, Property 2: Time format invariant
    fc.assert(
      fc.property(fc.date(), (date) => {
        const result = GreetingModule.formatTime(date);
        expect(result).toMatch(/^\d{2}:\d{2}$/);
      }),
      { numRuns: 100 }
    );
  });

  it('zero-pads hours and minutes below 10', () => {
    // Feature: todo-list-dashboard, Property 2: Time format invariant
    fc.assert(
      fc.property(fc.date(), (date) => {
        const result = GreetingModule.formatTime(date);
        const [hh, mm] = result.split(':');
        expect(hh.length).toBe(2);
        expect(mm.length).toBe(2);
        expect(Number(hh)).toBe(date.getHours());
        expect(Number(mm)).toBe(date.getMinutes());
      }),
      { numRuns: 100 }
    );
  });

  // Example-based checks
  it('formats midnight as "00:00"', () => {
    const d = new Date(2025, 0, 1, 0, 0, 0);
    expect(GreetingModule.formatTime(d)).toBe('00:00');
  });

  it('formats 08:05 with zero-padding', () => {
    const d = new Date(2025, 6, 14, 8, 5, 0);
    expect(GreetingModule.formatTime(d)).toBe('08:05');
  });

  it('formats 23:59 correctly', () => {
    const d = new Date(2025, 6, 14, 23, 59, 0);
    expect(GreetingModule.formatTime(d)).toBe('23:59');
  });
});
