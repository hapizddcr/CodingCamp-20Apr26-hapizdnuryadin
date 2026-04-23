# Requirements Document

## Introduction

The To-Do List Dashboard is a client-side web application built with HTML, CSS, and Vanilla JavaScript. It provides a personal productivity dashboard featuring a time-based greeting, a focus timer, a task management list, and a quick links panel. All data is persisted using the browser's Local Storage API. The application requires no backend server and must work as a standalone web page or browser extension in all modern browsers.

## Glossary

- **Dashboard**: The single-page web application that hosts all four feature panels.
- **Greeting_Panel**: The UI component that displays the current time, date, and a time-based greeting message.
- **Focus_Timer**: The UI component that implements a 25-minute countdown timer with start, stop, and reset controls.
- **Task_List**: The UI component that manages the collection of user tasks.
- **Task**: A single to-do item with a text description and a completion state.
- **Quick_Links**: The UI component that displays and manages a collection of user-defined website shortcuts.
- **Link**: A single quick-link entry consisting of a label and a URL.
- **Local_Storage**: The browser's `localStorage` API used for client-side data persistence.
- **Modern_Browser**: Chrome, Firefox, Edge, or Safari in their current stable releases.

---

## Requirements

### Requirement 1: Greeting Panel

**User Story:** As a user, I want to see the current time, date, and a personalized greeting when I open the dashboard, so that I have immediate context about the time of day.

#### Acceptance Criteria

1. THE Greeting_Panel SHALL display the current time in HH:MM format, updated every minute.
2. THE Greeting_Panel SHALL display the current date in a human-readable format (e.g., "Monday, July 14, 2025").
3. WHEN the current time is between 05:00 and 11:59, THE Greeting_Panel SHALL display the greeting "Good Morning".
4. WHEN the current time is between 12:00 and 17:59, THE Greeting_Panel SHALL display the greeting "Good Afternoon".
5. WHEN the current time is between 18:00 and 21:59, THE Greeting_Panel SHALL display the greeting "Good Evening".
6. WHEN the current time is between 22:00 and 04:59, THE Greeting_Panel SHALL display the greeting "Good Night".

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can use the Pomodoro technique to manage my focus sessions.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialize with a countdown value of 25 minutes and 00 seconds (25:00).
2. WHEN the user activates the start control, THE Focus_Timer SHALL begin counting down in one-second intervals.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update the displayed time every second.
4. WHEN the user activates the stop control, THE Focus_Timer SHALL pause the countdown and retain the current remaining time.
5. WHEN the user activates the reset control, THE Focus_Timer SHALL stop any active countdown and restore the displayed time to 25:00.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and display a visual or audible notification to the user.
7. THE Focus_Timer SHALL display the remaining time in MM:SS format at all times.

---

### Requirement 3: Task Management

**User Story:** As a user, I want to add, edit, mark as done, and delete tasks, so that I can track and manage my to-do items across sessions.

#### Acceptance Criteria

1. WHEN the user submits a non-empty task description, THE Task_List SHALL add a new Task with a completion state of incomplete.
2. IF the user submits an empty task description, THEN THE Task_List SHALL reject the submission and display an inline validation message.
3. WHEN the user activates the edit control on a Task, THE Task_List SHALL allow the user to modify the Task's text description inline.
4. WHEN the user confirms an edit with a non-empty description, THE Task_List SHALL update the Task's text and exit edit mode.
5. IF the user confirms an edit with an empty description, THEN THE Task_List SHALL reject the update and retain the Task's previous text.
6. WHEN the user activates the completion toggle on an incomplete Task, THE Task_List SHALL mark the Task as complete and apply a visual distinction (e.g., strikethrough).
7. WHEN the user activates the completion toggle on a complete Task, THE Task_List SHALL mark the Task as incomplete and remove the visual distinction.
8. WHEN the user activates the delete control on a Task, THE Task_List SHALL remove the Task from the list permanently.
9. WHEN any Task is added, edited, completed, uncompleted, or deleted, THE Task_List SHALL persist the updated task collection to Local_Storage.
10. WHEN the Dashboard loads, THE Task_List SHALL retrieve and render all previously saved tasks from Local_Storage.

---

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and manage buttons that open my favorite websites, so that I can access frequently visited URLs quickly from the dashboard.

#### Acceptance Criteria

1. WHEN the user submits a valid label and URL to add a new link, THE Quick_Links SHALL add a new Link entry and display it as a clickable button.
2. IF the user submits an add-link form with an empty label or an empty URL, THEN THE Quick_Links SHALL reject the submission and display an inline validation message.
3. IF the user submits a URL that does not begin with "http://" or "https://", THEN THE Quick_Links SHALL reject the submission and display an inline validation message indicating an invalid URL format.
4. WHEN the user activates a Link button, THE Quick_Links SHALL open the associated URL in a new browser tab.
5. WHEN the user activates the delete control on a Link, THE Quick_Links SHALL remove the Link from the panel permanently.
6. WHEN any Link is added or deleted, THE Quick_Links SHALL persist the updated link collection to Local_Storage.
7. WHEN the Dashboard loads, THE Quick_Links SHALL retrieve and render all previously saved links from Local_Storage.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my tasks and quick links to be saved automatically, so that my data is not lost when I close or refresh the browser.

#### Acceptance Criteria

1. THE Dashboard SHALL use the browser Local_Storage API as the sole mechanism for persisting Task and Link data.
2. THE Dashboard SHALL serialize Task and Link collections as JSON strings before writing to Local_Storage.
3. WHEN the Dashboard loads, THE Dashboard SHALL deserialize Task and Link data from Local_Storage JSON strings into their respective in-memory collections.
4. IF Local_Storage data for tasks or links is absent or malformed, THEN THE Dashboard SHALL initialize the respective collection as empty and continue normal operation without error.

---

### Requirement 6: Layout and Visual Design

**User Story:** As a user, I want a clean, readable, and visually organized dashboard, so that I can use it comfortably without distraction.

#### Acceptance Criteria

1. THE Dashboard SHALL present all four panels (Greeting_Panel, Focus_Timer, Task_List, Quick_Links) within a single HTML page without requiring navigation.
2. THE Dashboard SHALL apply a consistent visual hierarchy using clear typography and spacing so that each panel is visually distinct.
3. THE Dashboard SHALL use a single CSS file located at `css/style.css` for all styling.
4. THE Dashboard SHALL use a single JavaScript file located at `js/app.js` for all scripting.
5. WHILE the viewport width is 768px or greater, THE Dashboard SHALL display panels in a multi-column grid layout.
6. WHILE the viewport width is less than 768px, THE Dashboard SHALL display panels in a single-column stacked layout.

---

### Requirement 7: Browser Compatibility

**User Story:** As a developer, I want the dashboard to work across all modern browsers, so that users are not restricted to a specific browser.

#### Acceptance Criteria

1. THE Dashboard SHALL function correctly in the current stable release of Chrome, Firefox, Edge, and Safari.
2. THE Dashboard SHALL use only standard HTML5, CSS3, and ECMAScript 2015 (ES6) or later features that are supported across all four Modern_Browsers without polyfills.
3. THE Dashboard SHALL operate as a standalone web page opened directly from the file system (via `file://` protocol) without requiring a backend server.

---

### Requirement 8: Duplicate Task Prevention

**User Story:** As a user, I want to be prevented from adding duplicate tasks, so that I don't accidentally create redundant entries in my task list.

#### Acceptance Criteria

1. WHEN the user submits a task description, THE Task_List SHALL compare the trimmed, lowercase version of the description against all existing Task descriptions (also trimmed and lowercased).
2. IF a Task with an identical description (case-insensitive, after trimming whitespace) already exists, THEN THE Task_List SHALL reject the submission and display an inline validation message indicating a duplicate task.
3. IF no duplicate Task exists, THEN THE Task_List SHALL proceed with adding the new Task as specified in Requirement 3.1.

---

### Requirement 9: Custom Name in Greeting

**User Story:** As a user, I want to set a custom name that appears in the greeting, so that the dashboard feels more personalized.

#### Acceptance Criteria

1. THE Greeting_Panel SHALL provide a user interface control (input field or button) that allows the user to enter and save a custom name.
2. WHEN the user saves a custom name, THE Greeting_Panel SHALL persist the name to Local_Storage.
3. WHEN the Dashboard loads and a custom name is stored in Local_Storage, THE Greeting_Panel SHALL display the time-based greeting followed by a comma and the custom name (e.g., "Good Morning, John").
4. WHEN the Dashboard loads and no custom name is stored in Local_Storage, THE Greeting_Panel SHALL display the time-based greeting without a name (e.g., "Good Morning").
5. WHEN the user clears or removes the custom name, THE Greeting_Panel SHALL remove the name from Local_Storage and revert to displaying the greeting without a name.

---

### Requirement 10: Customizable Pomodoro Duration

**User Story:** As a user, I want to customize the timer duration instead of being fixed at 25 minutes, so that I can adapt the focus timer to my preferred work intervals.

#### Acceptance Criteria

1. THE Focus_Timer SHALL provide a user interface control that allows the user to select or enter a custom timer duration in minutes.
2. WHEN the user sets a custom duration, THE Focus_Timer SHALL persist the duration value to Local_Storage.
3. WHEN the Dashboard loads and a custom duration is stored in Local_Storage, THE Focus_Timer SHALL initialize with the custom duration instead of the default 25 minutes.
4. WHEN the Dashboard loads and no custom duration is stored in Local_Storage, THE Focus_Timer SHALL initialize with the default duration of 25 minutes.
5. WHEN the user activates the reset control, THE Focus_Timer SHALL restore the displayed time to the currently configured custom duration (or default if no custom duration is set).
