# Design Document: To-Do List Dashboard

## Overview

The To-Do List Dashboard is a client-side single-page application (SPA) built with plain HTML5, CSS3, and Vanilla JavaScript (ES6+). It requires no build tools, no backend, and no external dependencies — it runs directly from the file system via the `file://` protocol.

The application is organized into four functional panels:

- **Greeting Panel** — displays the current time, date, and a time-based greeting
- **Focus Timer** — a 25-minute Pomodoro countdown timer
- **Task List** — full CRUD task management with completion toggling
- **Quick Links** — a collection of user-defined URL shortcuts

All state is persisted to the browser's `localStorage` API as JSON. The application is structured as a single HTML file (`index.html`), a single CSS file (`css/style.css`), and a single JavaScript file (`js/app.js`).

---

## Architecture

The application follows a simple **module pattern** within a single JavaScript file. There is no framework, no virtual DOM, and no build step. The architecture is organized around four concerns:

1. **State** — in-memory representation of tasks and links
2. **Storage** — read/write to `localStorage`
3. **Rendering** — DOM manipulation to reflect state
4. **Event Handling** — user interactions that mutate state and trigger re-renders

```mermaid
flowchart TD
    User([User Interaction]) --> EventHandlers
    EventHandlers --> StateUpdate[Mutate In-Memory State]
    StateUpdate --> Persist[Persist to localStorage]
    StateUpdate --> Render[Re-render DOM]
    AppLoad([Page Load]) --> LoadStorage[Read localStorage]
    LoadStorage --> StateInit[Initialize In-Memory State]
    StateInit --> Render
```

### Module Breakdown

```
js/app.js
├── State module         — tasks[], links[], timer state
├── Storage module       — save/load JSON to/from localStorage
├── Greeting module      — time/date display, greeting logic
├── Timer module         — countdown logic, interval management
├── TaskList module      — task CRUD, validation, rendering
├── QuickLinks module    — link CRUD, validation, rendering
└── Init                 — wires up all modules on DOMContentLoaded
```

All modules are implemented as plain JavaScript objects or closures within `app.js`. No ES module syntax (`import`/`export`) is used, to ensure compatibility with the `file://` protocol without a server.

---

## Components and Interfaces

### Greeting Panel

**Responsibility:** Display current time (HH:MM), current date (human-readable), and a time-based greeting.

**DOM Structure:**
```html
<section id="greeting-panel">
  <div id="greeting-text">Good Morning</div>
  <div id="current-time">08:30</div>
  <div id="current-date">Monday, July 14, 2025</div>
  <div id="greeting-name-controls">
    <input id="greeting-name-input" type="text" placeholder="Enter your name..." />
    <button id="greeting-name-save">Save</button>
    <button id="greeting-name-clear" hidden>Clear</button>
  </div>
</section>
```

**Interface:**
```javascript
GreetingModule = {
  init()          // start the 1-minute interval, render immediately, load saved name, attach name control listeners
  update()        // compute time/date/greeting, update DOM, include custom name if set
  getGreeting(hour: number): string  // pure function: hour → greeting string
  formatTime(date: Date): string     // pure function: Date → "HH:MM"
  formatDate(date: Date): string     // pure function: Date → "Weekday, Month DD, YYYY"
  formatGreetingWithName(greeting: string, name: string | null): string  // pure function: formats greeting with optional name
  saveName(name: string): void       // persist name to localStorage, update display
  clearName(): void                  // remove name from localStorage, update display
  loadName(): string | null          // retrieve name from localStorage
}
```

**Greeting Logic:**
| Hour Range | Greeting       |
|------------|----------------|
| 05–11      | Good Morning   |
| 12–17      | Good Afternoon |
| 18–21      | Good Evening   |
| 22–04      | Good Night     |

---

### Focus Timer

**Responsibility:** 25-minute countdown timer with start, stop, and reset controls.

**DOM Structure:**
```html
<section id="focus-timer">
  <div id="timer-display">25:00</div>
  <div id="timer-controls">
    <button id="timer-start">Start</button>
    <button id="timer-stop">Stop</button>
    <button id="timer-reset">Reset</button>
  </div>
  <div id="timer-duration-controls">
    <label for="timer-duration-input">Duration (minutes):</label>
    <input id="timer-duration-input" type="number" min="1" max="120" value="25" />
    <button id="timer-duration-save">Set</button>
  </div>
  <div id="timer-notification" hidden>Time's up!</div>
</section>
```

**Interface:**
```javascript
TimerModule = {
  init()           // attach event listeners to controls, load saved duration, initialize display
  start()          // begin setInterval countdown
  stop()           // clearInterval, retain remaining time
  reset()          // clearInterval, restore to configured duration (custom or default)
  tick()           // decrement remaining seconds, update display, check for 00:00
  formatTime(totalSeconds: number): string  // pure function: seconds → "MM:SS"
  saveDuration(minutes: number): void       // persist duration to localStorage, reset timer to new duration
  loadDuration(): number                    // retrieve duration from localStorage, default to 25
  state: {
    remainingSeconds: number,  // 0–(configuredDuration * 60)
    configuredDuration: number, // duration in minutes (default 25)
    intervalId: number | null, // active interval handle
    isRunning: boolean
  }
}
```

**Completion Behavior:** When `remainingSeconds` reaches 0, the timer stops and shows a visual notification (`#timer-notification`). An `AudioContext` beep is attempted if the Web Audio API is available; failure is silently ignored.

---

### Task List

**Responsibility:** Add, edit, complete/uncomplete, and delete tasks. Persist to `localStorage`.

**DOM Structure:**
```html
<section id="task-list">
  <form id="task-form">
    <input id="task-input" type="text" placeholder="Add a task..." />
    <button type="submit">Add</button>
    <span id="task-error" class="error-msg" hidden></span>
  </form>
  <ul id="tasks-container">
    <!-- Task items rendered here -->
  </ul>
</section>
```

**Task Item Template (rendered via JS):**
```html
<li class="task-item" data-id="<id>">
  <input type="checkbox" class="task-toggle" />
  <span class="task-text">Buy groceries</span>
  <input type="text" class="task-edit-input" hidden />
  <button class="task-edit-btn">Edit</button>
  <button class="task-save-btn" hidden>Save</button>
  <button class="task-delete-btn">Delete</button>
</li>
```

**Interface:**
```javascript
TaskListModule = {
  init()                          // load from storage, render, attach form listener
  addTask(description: string)    // validate, check for duplicates, create Task, save, render
  editTask(id: string, newText: string)  // validate, update Task, save, render
  toggleTask(id: string)          // flip completion state, save, render
  deleteTask(id: string)          // remove Task, save, render
  render()                        // rebuild #tasks-container from state.tasks
  validate(text: string): boolean // returns false if trimmed text is empty
  isDuplicate(description: string): boolean // returns true if a task with the same trimmed, lowercase description exists
}
```

---

### Quick Links

**Responsibility:** Add and delete URL shortcuts displayed as clickable buttons.

**DOM Structure:**
```html
<section id="quick-links">
  <form id="link-form">
    <input id="link-label" type="text" placeholder="Label" />
    <input id="link-url" type="text" placeholder="https://..." />
    <button type="submit">Add Link</button>
    <span id="link-error" class="error-msg" hidden></span>
  </form>
  <div id="links-container">
    <!-- Link buttons rendered here -->
  </div>
</section>
```

**Link Button Template:**
```html
<div class="link-item" data-id="<id>">
  <a href="<url>" target="_blank" rel="noopener noreferrer" class="link-btn"><label></a>
  <button class="link-delete-btn">×</button>
</div>
```

**Interface:**
```javascript
QuickLinksModule = {
  init()                                    // load from storage, render, attach form listener
  addLink(label: string, url: string)       // validate, create Link, save, render
  deleteLink(id: string)                    // remove Link, save, render
  render()                                  // rebuild #links-container from state.links
  validateLabel(label: string): boolean     // false if trimmed label is empty
  validateUrl(url: string): boolean         // false if not starting with http:// or https://
}
```

---

### Storage Module

**Responsibility:** Serialize/deserialize state to/from `localStorage`.

**Interface:**
```javascript
StorageModule = {
  TASKS_KEY: 'todo_dashboard_tasks',
  LINKS_KEY: 'todo_dashboard_links',
  USER_NAME_KEY: 'todo_dashboard_user_name',
  TIMER_DURATION_KEY: 'todo_dashboard_timer_duration',
  saveTasks(tasks: Task[]): void    // JSON.stringify → localStorage
  loadTasks(): Task[]               // localStorage → JSON.parse, fallback to []
  saveLinks(links: Link[]): void    // JSON.stringify → localStorage
  loadLinks(): Link[]               // localStorage → JSON.parse, fallback to []
  saveUserName(name: string): void  // save string → localStorage
  loadUserName(): string | null     // localStorage → string, fallback to null
  clearUserName(): void             // remove from localStorage
  saveTimerDuration(minutes: number): void  // save number → localStorage
  loadTimerDuration(): number | null        // localStorage → number, fallback to null
}
```

**Error Handling:** All `localStorage` reads are wrapped in `try/catch`. If parsing fails (malformed JSON), the function returns an empty array and logs a warning to the console.

---

## Data Models

### Task

```javascript
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  description: string, // non-empty, trimmed text
  completed: boolean   // false on creation
}
```

### Link

```javascript
{
  id: string,   // crypto.randomUUID() or Date.now().toString()
  label: string, // non-empty, trimmed display text
  url: string    // must start with "http://" or "https://"
}
```

### localStorage Schema

| Key                              | Value                        |
|----------------------------------|------------------------------|
| `todo_dashboard_tasks`           | `JSON.stringify(Task[])`     |
| `todo_dashboard_links`           | `JSON.stringify(Link[])`     |
| `todo_dashboard_user_name`       | `string` (user's custom name)|
| `todo_dashboard_timer_duration`  | `string` (number as string)  |

### Timer State (in-memory only, not persisted)

```javascript
{
  remainingSeconds: number,  // 0–(configuredDuration * 60), initialized based on stored or default duration
  configuredDuration: number, // duration in minutes, loaded from localStorage or default 25
  intervalId: number | null, // setInterval handle
  isRunning: boolean         // false initially
}
```

---

## Error Handling

| Scenario | Behavior |
|---|---|
| Empty task description submitted | Show inline error message; do not add task |
| Duplicate task description submitted (case-insensitive) | Show inline error message indicating duplicate; do not add task |
| Empty task edit confirmed | Show inline error message; retain previous text |
| Empty link label or URL submitted | Show inline error message; do not add link |
| URL missing http/https prefix | Show inline error message; do not add link |
| Empty custom name submitted | Treat as clear/remove action; remove name from storage and display |
| Invalid timer duration (< 1 or > 120 minutes) | Show inline error message; retain previous duration |
| `localStorage` read fails (malformed JSON) | Log warning, initialize collection as empty array |
| `localStorage` write fails (quota exceeded) | Log error to console; UI state remains unchanged |
| Web Audio API unavailable | Silently skip audio notification; visual notification still shown |
| `crypto.randomUUID()` unavailable (old browser) | Fall back to `Date.now().toString() + Math.random()` for ID generation |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting correctness

*For any* hour of the day (0–23), `getGreeting(hour)` SHALL return exactly one of the four defined greeting strings, and the returned greeting SHALL correspond to the correct time range.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 2: Time format invariant

*For any* valid `Date` object, `formatTime(date)` SHALL return a string matching the pattern `HH:MM` (two-digit hour, colon, two-digit minute).

**Validates: Requirements 1.1**

---

### Property 3: Timer format invariant

*For any* integer `totalSeconds` in the range [0, 1500], `TimerModule.formatTime(totalSeconds)` SHALL return a string matching the pattern `MM:SS` where the value correctly represents the input duration.

**Validates: Requirements 2.7**

---

### Property 4: Task addition round-trip

*For any* non-empty task description string, after calling `addTask(description)`, the task collection retrieved from `localStorage` SHALL contain an entry whose `description` equals the trimmed input.

**Validates: Requirements 3.1, 3.9, 5.2, 5.3**

---

### Property 5: Empty and whitespace-only task rejection

*For any* string composed entirely of whitespace characters (including the empty string), `validate(text)` SHALL return `false`, and calling `addTask` with such a string SHALL leave the task list unchanged.

**Validates: Requirements 3.2**

---

### Property 6: Task completion toggle round-trip

*For any* task in the task list, toggling its completion state twice SHALL return the task to its original completion state.

**Validates: Requirements 3.6, 3.7**

---

### Property 7: Task edit preserves identity

*For any* task and any non-empty replacement description, after `editTask(id, newText)`, the task with the same `id` SHALL have `description` equal to the trimmed `newText`, and all other tasks SHALL be unchanged.

**Validates: Requirements 3.3, 3.4**

---

### Property 8: Empty edit rejection

*For any* task and any whitespace-only edit string, `editTask` SHALL leave the task's description unchanged.

**Validates: Requirements 3.5**

---

### Property 9: Task deletion removes exactly one task

*For any* task list and any task `id` present in the list, after `deleteTask(id)`, the list SHALL contain exactly one fewer item and SHALL not contain any task with that `id`.

**Validates: Requirements 3.8**

---

### Property 10: Serialization round-trip

*For any* array of `Task` objects or `Link` objects, serializing to `localStorage` and then deserializing SHALL produce an array that is deeply equal to the original.

**Validates: Requirements 5.2, 5.3**

---

### Property 11: Malformed storage graceful fallback

*For any* malformed or absent `localStorage` value for the tasks or links key, `loadTasks()` and `loadLinks()` SHALL return an empty array without throwing an exception.

**Validates: Requirements 5.4**

---

### Property 12: URL validation

*For any* string, `validateUrl(url)` SHALL return `true` if and only if the string begins with `"http://"` or `"https://"`.

**Validates: Requirements 4.3**

---

### Property 13: Link addition round-trip

*For any* valid label and URL, after `addLink(label, url)`, the link collection retrieved from `localStorage` SHALL contain an entry with the matching trimmed label and URL.

**Validates: Requirements 4.1, 4.6, 4.7**

---

### Property 14: Duplicate task rejection

*For any* task list and any task description that matches an existing task (case-insensitive, after trimming whitespace), attempting to add the duplicate description SHALL be rejected, and the task list SHALL remain unchanged.

**Validates: Requirements 8.1, 8.2**

---

### Property 15: Custom name persistence and display

*For any* non-empty custom name string, after saving the name, the greeting retrieved from `localStorage` and displayed SHALL include the time-based greeting followed by a comma and the saved name.

**Validates: Requirements 9.2, 9.3**

---

### Property 16: Name clearing round-trip

*For any* custom name that has been saved, after clearing the name, `localStorage` SHALL not contain a user name entry, and the greeting display SHALL show only the time-based greeting without a name.

**Validates: Requirements 9.5**

---

### Property 17: Timer duration persistence and initialization

*For any* valid timer duration value (1–120 minutes), after saving the duration, the timer SHALL initialize with that custom duration (in seconds) when the dashboard loads, instead of the default 25 minutes.

**Validates: Requirements 10.2, 10.3**

---

### Property 18: Timer reset uses custom duration

*For any* configured custom timer duration, after activating the reset control, the timer display SHALL restore to the custom duration (not the hardcoded default of 25 minutes).

**Validates: Requirements 10.5**

---

## Testing Strategy

### Dual Testing Approach

This feature uses both **unit/example-based tests** and **property-based tests** for comprehensive coverage.

**Property-Based Testing Library:** [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, runs in Node.js with any test runner such as Vitest or Jest).

Each property test is configured to run a minimum of **100 iterations** to exercise the input space.

Tag format for each property test:
```
// Feature: todo-list-dashboard, Property N: <property_text>
```

### Unit / Example-Based Tests

These cover specific scenarios, integration points, and edge cases that are not universal properties:

| Test | Covers |
|---|---|
| Greeting panel renders on load | Req 1.1, 1.2 |
| Custom name input and save controls render | Req 9.1 |
| Greeting displays without name when none saved | Req 9.4 |
| Timer initializes to 25:00 when no custom duration | Req 10.4 |
| Timer duration input control renders | Req 10.1 |
| Timer start/stop/reset button behavior | Req 2.2, 2.4, 2.5 |
| Timer reaches 00:00 and shows notification | Req 2.6 |
| Task list renders saved tasks on load | Req 3.10 |
| Duplicate task shows appropriate error message | Req 8.2 |
| Quick links render saved links on load | Req 4.7 |
| Link button opens URL in new tab | Req 4.4 |
| Dashboard renders all four panels | Req 6.1 |
| Responsive layout breakpoint at 768px | Req 6.5, 6.6 |

### Property-Based Tests

Each property from the Correctness Properties section maps to one property-based test:

| Property | Test Description | fast-check Arbitraries |
|---|---|---|
| P1: Greeting correctness | `fc.integer({min:0, max:23})` → correct greeting | `fc.integer` |
| P2: Time format invariant | Any `Date` → `HH:MM` pattern | `fc.date` |
| P3: Timer format invariant | `fc.integer({min:0, max:1500})` → `MM:SS` pattern | `fc.integer` |
| P4: Task addition round-trip | Any non-empty string → found in storage | `fc.string().filter(s => s.trim().length > 0)` |
| P5: Whitespace task rejection | Any whitespace string → rejected | `fc.stringOf(fc.constantFrom(' ', '\t', '\n'))` |
| P6: Toggle round-trip | Any task → double-toggle = original state | `fc.record(...)` |
| P7: Edit preserves identity | Any task + non-empty text → only that task changes | `fc.record(...)`, `fc.string` |
| P8: Empty edit rejection | Any task + whitespace text → description unchanged | `fc.record(...)`, whitespace string |
| P9: Delete removes exactly one | Any task list + valid id → list shrinks by 1 | `fc.array(fc.record(...))` |
| P10: Serialization round-trip | Any Task[] or Link[] → deep equal after round-trip | `fc.array(fc.record(...))` |
| P11: Malformed storage fallback | Any non-JSON string or null → returns `[]` | `fc.string`, `fc.constant(null)` |
| P12: URL validation | Any string → correct true/false | `fc.string` |
| P13: Link addition round-trip | Any valid label + URL → found in storage | `fc.string`, `fc.webUrl` |
| P14: Duplicate task rejection | Any task list + duplicate description → rejected | `fc.array(fc.record(...))`, `fc.string` |
| P15: Custom name persistence | Any non-empty name → found in storage and display | `fc.string().filter(s => s.trim().length > 0)` |
| P16: Name clearing round-trip | Any saved name → clear → not in storage or display | `fc.string` |
| P17: Timer duration persistence | Any valid duration (1-120) → initializes correctly | `fc.integer({min:1, max:120})` |
| P18: Timer reset uses custom duration | Any custom duration → reset → restores to custom | `fc.integer({min:1, max:120})` |

### Test File Structure

```
tests/
├── greeting.test.js      — P1, P2, P15, P16, unit tests for greeting panel
├── timer.test.js         — P3, P17, P18, unit tests for timer controls
├── taskList.test.js      — P4, P5, P6, P7, P8, P9, P14, unit tests
├── quickLinks.test.js    — P12, P13, unit tests
├── storage.test.js       — P10, P11
└── layout.test.js        — responsive layout, panel rendering
```

### Browser Compatibility Notes

- All code uses ES6+ features (arrow functions, `const`/`let`, template literals, `Array` methods) that are supported in Chrome, Firefox, Edge, and Safari current stable releases (Req 7.2).
- No polyfills are required.
- The `file://` protocol is supported because no ES modules or CORS-restricted APIs are used (Req 7.3).
- `crypto.randomUUID()` has broad support but a fallback is provided for safety.
