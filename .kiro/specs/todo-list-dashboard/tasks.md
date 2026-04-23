# Implementation Plan: To-Do List Dashboard

## Overview

Implement a client-side single-page productivity dashboard using plain HTML5, CSS3, and Vanilla JavaScript (ES6+). The application runs directly from the file system with no build tools or backend. Implementation proceeds in layers: HTML structure → CSS layout/styling → JavaScript modules (Storage → Greeting → Timer → Task List → Quick Links → wiring).

## Tasks

- [x] 1. Create the HTML skeleton (`index.html`)
  - Create `index.html` at the project root with a valid HTML5 doctype and `<head>` linking `css/style.css` and `js/app.js`
  - Add the four panel `<section>` elements: `#greeting-panel`, `#focus-timer`, `#task-list`, `#quick-links`
  - Implement the Greeting Panel markup: `#greeting-text`, `#current-time`, `#current-date`
  - Implement the Focus Timer markup: `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset` buttons, and `#timer-notification` (hidden)
  - Implement the Task List markup: `#task-form` with `#task-input`, submit button, and `#task-error`; empty `<ul id="tasks-container">`
  - Implement the Quick Links markup: `#link-form` with `#link-label`, `#link-url`, submit button, and `#link-error`; empty `<div id="links-container">`
  - _Requirements: 6.1, 6.3, 6.4_

- [x] 2. Implement base CSS layout and responsive grid (`css/style.css`)
  - Create `css/style.css` with CSS reset/base styles, typography, and color variables
  - Implement a multi-column grid layout for the four panels (active at viewport ≥ 768px)
  - Add a `@media` query for viewports < 768px that switches to a single-column stacked layout
  - Apply consistent spacing, typography hierarchy, and visual distinction between panels
  - _Requirements: 6.2, 6.3, 6.5, 6.6_

- [x] 3. Implement the Storage Module (`js/app.js` — StorageModule)
  - Create `js/app.js` and define `StorageModule` as a plain object with `TASKS_KEY` and `LINKS_KEY` constants
  - Implement `saveTasks(tasks)`: `JSON.stringify` the array and write to `localStorage`
  - Implement `loadTasks()`: read from `localStorage`, parse JSON, return array; wrap in `try/catch` — return `[]` and log a warning on any error or absent/malformed value
  - Implement `saveLinks(links)` and `loadLinks()` with the same pattern for the links key
  - Add a `localStorage` write error handler (quota exceeded) that logs to console without crashing
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 4. Implement the Greeting Module (`js/app.js` — GreetingModule)
  - Define `GreetingModule` with `getGreeting(hour)`: pure function returning "Good Morning" (05–11), "Good Afternoon" (12–17), "Good Evening" (18–21), or "Good Night" (22–04)
  - Implement `formatTime(date)`: returns a zero-padded `HH:MM` string from a `Date` object
  - Implement `formatDate(date)`: returns a human-readable string (e.g., "Monday, July 14, 2025") using `toLocaleDateString` or manual formatting
  - Implement `update()`: reads the current `Date`, updates `#greeting-text`, `#current-time`, and `#current-date` in the DOM
  - Implement `init()`: calls `update()` immediately, then sets a `setInterval` to call `update()` every 60 seconds
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 5. Implement the Timer Module (`js/app.js` — TimerModule)
  - Define `TimerModule` with a `state` object: `{ remainingSeconds: 1500, intervalId: null, isRunning: false }`
  - Implement `formatTime(totalSeconds)`: pure function returning a zero-padded `MM:SS` string
  - Implement `tick()`: decrement `remainingSeconds`, update `#timer-display`, and when `remainingSeconds` reaches 0 call `stop()` and show `#timer-notification`; attempt a Web Audio API beep, silently ignoring any error
  - Implement `start()`: guard against double-start, set `isRunning`, call `setInterval(tick, 1000)`, store handle in `state.intervalId`
  - Implement `stop()`: call `clearInterval`, set `isRunning` to false, retain `remainingSeconds`
  - Implement `reset()`: call `stop()`, restore `remainingSeconds` to 1500, update `#timer-display` to "25:00", hide `#timer-notification`
  - Implement `init()`: attach click listeners to `#timer-start`, `#timer-stop`, and `#timer-reset`
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [x] 6. Checkpoint — verify HTML, CSS, and core modules
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement the Task List Module (`js/app.js` — TaskListModule)
  - Define a shared `state.tasks` array (in-memory)
  - Implement `validate(text)`: returns `false` if `text.trim()` is empty
  - Implement `render()`: clear `#tasks-container` and rebuild it from `state.tasks`; each `<li>` includes a checkbox (`.task-toggle`), a `<span>` (`.task-text`), a hidden edit `<input>` (`.task-edit-input`), Edit/Save/Delete buttons; apply a visual distinction (e.g., `text-decoration: line-through`) to completed tasks
  - Implement `addTask(description)`: validate input; on failure show `#task-error`; on success generate an ID (`crypto.randomUUID()` with fallback), push `{ id, description: description.trim(), completed: false }` to `state.tasks`, call `StorageModule.saveTasks`, call `render()`, clear the input field
  - Implement `editTask(id, newText)`: validate `newText`; on failure show inline error and retain previous text; on success update the matching task's `description`, call `StorageModule.saveTasks`, call `render()`
  - Implement `toggleTask(id)`: flip the `completed` boolean on the matching task, call `StorageModule.saveTasks`, call `render()`
  - Implement `deleteTask(id)`: filter the task out of `state.tasks`, call `StorageModule.saveTasks`, call `render()`
  - Implement `init()`: load tasks via `StorageModule.loadTasks()` into `state.tasks`, call `render()`, attach submit listener to `#task-form`; use event delegation on `#tasks-container` for toggle, edit, save, and delete actions
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_

- [x] 8. Implement the Quick Links Module (`js/app.js` — QuickLinksModule)
  - Define a shared `state.links` array (in-memory)
  - Implement `validateLabel(label)`: returns `false` if `label.trim()` is empty
  - Implement `validateUrl(url)`: returns `false` if `url` does not start with `"http://"` or `"https://"`
  - Implement `render()`: clear `#links-container` and rebuild it from `state.links`; each entry is a `.link-item` div containing an `<a>` with `target="_blank" rel="noopener noreferrer"` and a delete button
  - Implement `addLink(label, url)`: validate label and URL; on any failure show `#link-error` with an appropriate message; on success generate an ID, push `{ id, label: label.trim(), url }` to `state.links`, call `StorageModule.saveLinks`, call `render()`, clear the form inputs
  - Implement `deleteLink(id)`: filter the link out of `state.links`, call `StorageModule.saveLinks`, call `render()`
  - Implement `init()`: load links via `StorageModule.loadLinks()` into `state.links`, call `render()`, attach submit listener to `#link-form`; use event delegation on `#links-container` for delete actions
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [x] 9. Wire all modules together and finalize `js/app.js`
  - Add a `DOMContentLoaded` listener at the bottom of `js/app.js` that calls `GreetingModule.init()`, `TimerModule.init()`, `TaskListModule.init()`, and `QuickLinksModule.init()` in order
  - Ensure the shared `state` object (or separate module-level variables) is accessible to all modules without polluting the global scope beyond a single namespace
  - Verify ID generation: use `crypto.randomUUID()` where available, falling back to `Date.now().toString() + Math.random()` for older browsers
  - _Requirements: 6.4, 7.2, 7.3_

- [x] 10. Apply component-level CSS styles (`css/style.css`)
  - Style the Greeting Panel: large time display, readable date, prominent greeting text
  - Style the Focus Timer: large `#timer-display`, clearly labeled control buttons, visible `#timer-notification` state
  - Style the Task List: form input and button alignment, task item layout (checkbox + text + action buttons), completed-task strikethrough, inline error message visibility
  - Style the Quick Links: form layout, link button appearance, delete button placement, hover/focus states
  - Ensure all interactive elements have visible focus styles for accessibility
  - _Requirements: 6.2, 6.3_

- [x] 11. Final checkpoint — end-to-end review
  - Open `index.html` via `file://` in Chrome, Firefox, Edge, and Safari; verify all four panels render and function correctly
  - Confirm tasks and links persist across page reloads
  - Confirm the responsive layout switches correctly at the 768px breakpoint
  - Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 7.1, 7.3_

- [ ] 12. Implement duplicate task prevention in TaskListModule
  - [ ] 12.1 Add `isDuplicate(description)` method to TaskListModule
    - Implement a method that compares the trimmed, lowercase version of the input description against all existing task descriptions (also trimmed and lowercased)
    - Return `true` if a matching task exists, `false` otherwise
    - _Requirements: 8.1_
  
  - [ ] 12.2 Update `addTask` to check for duplicates before adding
    - Call `isDuplicate(description)` before creating a new task
    - If duplicate detected, show `#task-error` with message "This task already exists"
    - If no duplicate, proceed with normal task addition logic
    - _Requirements: 8.2, 8.3_
  
  - [ ]* 12.3 Write property test for duplicate task rejection
    - **Property 14: Duplicate task rejection**
    - **Validates: Requirements 8.1, 8.2**
    - Generate a task list with existing tasks, attempt to add a duplicate (case-insensitive), verify rejection and unchanged list

- [ ] 13. Implement custom name in greeting
  - [ ] 13.1 Add name controls to Greeting Panel HTML
    - Add `#greeting-name-controls` div containing `#greeting-name-input` (text input), `#greeting-name-save` button, and `#greeting-name-clear` button (initially hidden)
    - Place controls below the date display in `#greeting-panel`
    - _Requirements: 9.1_
  
  - [ ] 13.2 Add name persistence methods to StorageModule
    - Implement `saveUserName(name)`: write trimmed name string to `localStorage` under `USER_NAME_KEY`
    - Implement `loadUserName()`: read from `localStorage`, return string or `null` if absent
    - Implement `clearUserName()`: remove the key from `localStorage`
    - _Requirements: 9.2, 9.5_
  
  - [ ] 13.3 Update GreetingModule to support custom names
    - Add `formatGreetingWithName(greeting, name)` method: returns greeting with ", {name}" appended if name is non-null and non-empty
    - Update `update()` method to call `loadUserName()` and use `formatGreetingWithName()` when rendering the greeting
    - Add `saveName(name)` method: validate non-empty, call `StorageModule.saveUserName()`, show/hide clear button, call `update()`
    - Add `clearName()` method: call `StorageModule.clearUserName()`, hide clear button, call `update()`
    - Update `init()` to attach listeners to `#greeting-name-save` and `#greeting-name-clear`, load saved name and show/hide clear button accordingly
    - _Requirements: 9.3, 9.4, 9.5_
  
  - [ ]* 13.4 Write property test for custom name persistence
    - **Property 15: Custom name persistence and display**
    - **Validates: Requirements 9.2, 9.3**
    - Generate non-empty name strings, save them, verify they appear in storage and in the formatted greeting
  
  - [ ]* 13.5 Write property test for name clearing round-trip
    - **Property 16: Name clearing round-trip**
    - **Validates: Requirements 9.5**
    - Save a name, then clear it, verify storage is empty and greeting displays without name
  
  - [ ]* 13.6 Write unit tests for custom name UI
    - Test that name input and save button render correctly
    - Test that greeting displays without name when none is saved
    - Test that clear button appears after saving a name

- [ ] 14. Implement customizable Pomodoro duration
  - [ ] 14.1 Add duration controls to Focus Timer HTML
    - Add `#timer-duration-controls` div containing a label, `#timer-duration-input` (number input, min=1, max=120, default=25), and `#timer-duration-save` button
    - Place controls below the timer control buttons in `#focus-timer`
    - _Requirements: 10.1_
  
  - [ ] 14.2 Add duration persistence methods to StorageModule
    - Implement `saveTimerDuration(minutes)`: write number as string to `localStorage` under `TIMER_DURATION_KEY`
    - Implement `loadTimerDuration()`: read from `localStorage`, parse as integer, return number or `null` if absent/invalid
    - _Requirements: 10.2_
  
  - [ ] 14.3 Update TimerModule to support custom durations
    - Add `configuredDuration` field to `state` object (in minutes)
    - Add `loadDuration()` method: call `StorageModule.loadTimerDuration()`, return stored value or default to 25
    - Add `saveDuration(minutes)` method: validate range (1-120), call `StorageModule.saveTimerDuration()`, update `state.configuredDuration`, call `reset()` to apply new duration
    - Update `reset()` method to restore `remainingSeconds` to `state.configuredDuration * 60` instead of hardcoded 1500
    - Update `init()` to call `loadDuration()` to set `state.configuredDuration`, initialize `remainingSeconds` accordingly, attach listener to `#timer-duration-save`, and update `#timer-duration-input` value to match loaded duration
    - _Requirements: 10.3, 10.4, 10.5_
  
  - [ ]* 14.4 Write property test for timer duration persistence
    - **Property 17: Timer duration persistence and initialization**
    - **Validates: Requirements 10.2, 10.3**
    - Generate valid duration values (1-120), save them, verify timer initializes with custom duration in seconds
  
  - [ ]* 14.5 Write property test for timer reset with custom duration
    - **Property 18: Timer reset uses custom duration**
    - **Validates: Requirements 10.5**
    - Set a custom duration, call reset, verify timer restores to custom duration (not default 25)
  
  - [ ]* 14.6 Write unit tests for duration customization UI
    - Test that duration input control renders with correct default value
    - Test that timer initializes to 25:00 when no custom duration is saved
    - Test that invalid duration values (< 1 or > 120) are rejected with appropriate error message

- [ ] 15. Final checkpoint — verify new enhancements
  - Test duplicate task prevention: attempt to add duplicate tasks (case-insensitive), verify rejection
  - Test custom name: save a name, verify it appears in greeting, clear it, verify greeting reverts
  - Test custom timer duration: set a custom duration, verify timer initializes and resets to that duration
  - Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 8.1, 8.2, 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5_

## Notes

- All code lives in three files only: `index.html`, `css/style.css`, `js/app.js`
- No ES module syntax (`import`/`export`) — use plain objects/closures for module pattern to stay compatible with `file://` protocol
- Tasks marked with `*` are optional and can be skipped for a faster MVP (none in this plan per NFR-1)
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation before proceeding to dependent modules
