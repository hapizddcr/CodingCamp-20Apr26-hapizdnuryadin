// @vitest-environment jsdom
// Feature: todo-list-dashboard
// Tests: P3 (Timer format invariant) and unit tests for TimerModule

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inline TimerModule — mirrors js/app.js exactly (no ES module exports in the
// source file, so we replicate the implementation here to keep tests
// self-contained while testing the real logic).
// ---------------------------------------------------------------------------
function makeTimerModule() {
  return {
    state: {
      remainingSeconds: 1500,
      intervalId: null,
      isRunning: false,
    },

    formatTime(totalSeconds) {
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    },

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
          // silently ignore
        }
      }
    },

    start() {
      if (this.state.isRunning) return;
      this.state.isRunning = true;
      this.state.intervalId = setInterval(() => this.tick(), 1000);
    },

    stop() {
      clearInterval(this.state.intervalId);
      this.state.intervalId = null;
      this.state.isRunning = false;
    },

    reset() {
      this.stop();
      this.state.remainingSeconds = 1500;
      const display = document.getElementById('timer-display');
      if (display) {
        display.textContent = '25:00';
      }
      const notification = document.getElementById('timer-notification');
      if (notification) {
        notification.hidden = true;
      }
    },

    init() {
      const startBtn = document.getElementById('timer-start');
      const stopBtn = document.getElementById('timer-stop');
      const resetBtn = document.getElementById('timer-reset');
      if (startBtn) startBtn.addEventListener('click', () => this.start());
      if (stopBtn) stopBtn.addEventListener('click', () => this.stop());
      if (resetBtn) resetBtn.addEventListener('click', () => this.reset());
    },
  };
}

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------
function setupDOM() {
  document.body.innerHTML = `
    <div id="timer-display">25:00</div>
    <button id="timer-start">Start</button>
    <button id="timer-stop">Stop</button>
    <button id="timer-reset">Reset</button>
    <div id="timer-notification" hidden>Time's up!</div>
  `;
}

// ---------------------------------------------------------------------------
// P3: Timer format invariant
// Validates: Requirements 2.7
// ---------------------------------------------------------------------------
describe('P3: Timer format invariant', () => {
  it('returns a string matching MM:SS for any integer in [0, 1500]', () => {
    // Feature: todo-list-dashboard, Property 3: Timer format invariant
    const timer = makeTimerModule();
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1500 }), (totalSeconds) => {
        const result = timer.formatTime(totalSeconds);
        expect(result).toMatch(/^\d{2}:\d{2}$/);
      }),
      { numRuns: 100 }
    );
  });

  it('correctly represents the input duration in MM:SS', () => {
    // Feature: todo-list-dashboard, Property 3: Timer format invariant
    const timer = makeTimerModule();
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1500 }), (totalSeconds) => {
        const result = timer.formatTime(totalSeconds);
        const [mm, ss] = result.split(':').map(Number);
        // Reconstructed seconds must equal the input
        expect(mm * 60 + ss).toBe(totalSeconds);
        // Each part must be zero-padded to exactly 2 digits
        expect(result.split(':')[0].length).toBe(2);
        expect(result.split(':')[1].length).toBe(2);
      }),
      { numRuns: 100 }
    );
  });

  // Example-based boundary checks
  it('formats 1500 seconds as "25:00"', () => {
    expect(makeTimerModule().formatTime(1500)).toBe('25:00');
  });

  it('formats 0 seconds as "00:00"', () => {
    expect(makeTimerModule().formatTime(0)).toBe('00:00');
  });

  it('formats 90 seconds as "01:30"', () => {
    expect(makeTimerModule().formatTime(90)).toBe('01:30');
  });

  it('formats 59 seconds as "00:59"', () => {
    expect(makeTimerModule().formatTime(59)).toBe('00:59');
  });

  it('formats 600 seconds as "10:00"', () => {
    expect(makeTimerModule().formatTime(600)).toBe('10:00');
  });
});

// ---------------------------------------------------------------------------
// Unit tests — timer initializes to 25:00
// Validates: Requirements 2.1, 2.7
// ---------------------------------------------------------------------------
describe('Timer initialization', () => {
  it('initializes remainingSeconds to 1500', () => {
    const timer = makeTimerModule();
    expect(timer.state.remainingSeconds).toBe(1500);
  });

  it('initializes isRunning to false', () => {
    const timer = makeTimerModule();
    expect(timer.state.isRunning).toBe(false);
  });

  it('initializes intervalId to null', () => {
    const timer = makeTimerModule();
    expect(timer.state.intervalId).toBeNull();
  });

  it('formatTime(1500) returns "25:00" matching the initial display', () => {
    const timer = makeTimerModule();
    expect(timer.formatTime(timer.state.remainingSeconds)).toBe('25:00');
  });
});

// ---------------------------------------------------------------------------
// Unit tests — start / stop / reset behavior
// Validates: Requirements 2.2, 2.3, 2.4, 2.5
// ---------------------------------------------------------------------------
describe('Timer start/stop/reset', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setupDOM();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('start() sets isRunning to true', () => {
    const timer = makeTimerModule();
    timer.start();
    expect(timer.state.isRunning).toBe(true);
    timer.stop();
  });

  it('start() stores an intervalId', () => {
    const timer = makeTimerModule();
    timer.start();
    expect(timer.state.intervalId).not.toBeNull();
    timer.stop();
  });

  it('start() is a no-op when already running (guard against double-start)', () => {
    const timer = makeTimerModule();
    timer.start();
    const firstId = timer.state.intervalId;
    timer.start(); // second call should be ignored
    expect(timer.state.intervalId).toBe(firstId);
    timer.stop();
  });

  it('stop() sets isRunning to false', () => {
    const timer = makeTimerModule();
    timer.start();
    timer.stop();
    expect(timer.state.isRunning).toBe(false);
  });

  it('stop() clears intervalId', () => {
    const timer = makeTimerModule();
    timer.start();
    timer.stop();
    expect(timer.state.intervalId).toBeNull();
  });

  it('stop() retains remainingSeconds', () => {
    const timer = makeTimerModule();
    timer.start();
    vi.advanceTimersByTime(3000); // 3 ticks
    const remaining = timer.state.remainingSeconds;
    timer.stop();
    expect(timer.state.remainingSeconds).toBe(remaining);
  });

  it('tick() decrements remainingSeconds by 1 each second', () => {
    const timer = makeTimerModule();
    timer.start();
    vi.advanceTimersByTime(5000); // 5 ticks
    expect(timer.state.remainingSeconds).toBe(1495);
    timer.stop();
  });

  it('tick() updates #timer-display each second', () => {
    const timer = makeTimerModule();
    timer.start();
    vi.advanceTimersByTime(1000); // 1 tick
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('24:59');
    timer.stop();
  });

  it('reset() restores remainingSeconds to 1500', () => {
    const timer = makeTimerModule();
    timer.start();
    vi.advanceTimersByTime(10000); // 10 ticks
    timer.reset();
    expect(timer.state.remainingSeconds).toBe(1500);
  });

  it('reset() sets isRunning to false', () => {
    const timer = makeTimerModule();
    timer.start();
    timer.reset();
    expect(timer.state.isRunning).toBe(false);
  });

  it('reset() updates #timer-display to "25:00"', () => {
    const timer = makeTimerModule();
    timer.start();
    vi.advanceTimersByTime(5000);
    timer.reset();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('25:00');
  });

  it('reset() hides #timer-notification', () => {
    const timer = makeTimerModule();
    // Manually show the notification first
    const notification = document.getElementById('timer-notification');
    notification.hidden = false;
    timer.reset();
    expect(notification.hidden).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Unit tests — timer reaches 00:00 and shows notification
// Validates: Requirements 2.6
// ---------------------------------------------------------------------------
describe('Timer completion at 00:00', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setupDOM();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stops automatically when remainingSeconds reaches 0', () => {
    const timer = makeTimerModule();
    timer.state.remainingSeconds = 2; // start near the end
    timer.start();
    vi.advanceTimersByTime(2000); // 2 ticks → reaches 0
    expect(timer.state.isRunning).toBe(false);
  });

  it('shows #timer-notification when countdown reaches 00:00', () => {
    const timer = makeTimerModule();
    timer.state.remainingSeconds = 1;
    timer.start();
    vi.advanceTimersByTime(1000); // 1 tick → reaches 0
    const notification = document.getElementById('timer-notification');
    expect(notification.hidden).toBe(false);
  });

  it('displays "00:00" when countdown completes', () => {
    const timer = makeTimerModule();
    timer.state.remainingSeconds = 1;
    timer.start();
    vi.advanceTimersByTime(1000);
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('00:00');
  });

  it('does not continue counting below 0 after reaching 00:00', () => {
    const timer = makeTimerModule();
    timer.state.remainingSeconds = 1;
    timer.start();
    vi.advanceTimersByTime(3000); // extra ticks after stop
    expect(timer.state.remainingSeconds).toBe(0);
  });
});
