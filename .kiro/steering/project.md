# Personal Dashboard — Project Steering

## Overview
A client-side personal dashboard built with vanilla HTML, CSS, and JavaScript.
No frameworks, no build tools, no backend. Everything runs directly in the browser.

## Tech Stack
- **HTML** — `index.html` (single page)
- **CSS** — `css/style.css` (one file only)
- **JavaScript** — `js/app.js` (one file only)
- **Storage** — Browser `localStorage` (all data is client-side)

## Folder Rules
- Only **one** CSS file inside `css/`
- Only **one** JavaScript file inside `js/`
- No test framework required
- No package manager or build step required

## Features
| Feature | Details |
|---|---|
| Greeting & Clock | Live 12h clock, full date, time-of-day greeting, custom user name |
| Focus Timer | Configurable Pomodoro timer (default 25 min), Start / Stop / Reset, browser notifications |
| To-Do List | Add, edit, delete, complete tasks; duplicate prevention; sort by added / A→Z / done-last |
| Quick Links | Add labelled URL chips that open in a new tab; persisted in localStorage |
| Theme | Light / Dark toggle; respects `prefers-color-scheme`; persists preference |

## LocalStorage Keys
| Key | Purpose |
|---|---|
| `dashboard_theme` | `"light"` or `"dark"` |
| `dashboard_name` | User's display name (string) |
| `dashboard_timer_duration` | Timer duration in minutes (number) |
| `dashboard_todo_sort` | Sort order: `"added"`, `"alpha"`, or `"done"` |
| `dashboard_todos` | Array of `{ id, text, done }` objects |
| `dashboard_links` | Array of `{ id, name, url }` objects |

## Code Conventions
- `'use strict'` at the top of `app.js`
- All DOM queries cached in `const` at the top of each section
- localStorage access wrapped in `lsGet` / `lsSet` helpers
- CSS uses custom properties (`--var`) for all colours and tokens
- Theming via `data-theme` attribute on `<html>`; dark is the default
- No inline styles except transient error highlights (border-color)
- Accessibility: all interactive elements have `aria-label` where text is absent

## Browser Compatibility
Must work in modern Chrome, Firefox, Edge, and Safari.
Can be opened as a standalone HTML file (`file://`) or served from any static host.
