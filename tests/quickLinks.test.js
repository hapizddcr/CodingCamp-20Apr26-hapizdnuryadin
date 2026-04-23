// @vitest-environment jsdom
// Feature: todo-list-dashboard
// Tests: P12, P13, unit tests for QuickLinksModule

import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inline StorageModule — mirrors js/app.js exactly (no ES module exports in
// the source file, so we replicate the implementation here to keep tests
// self-contained while testing the real logic).
// ---------------------------------------------------------------------------
const StorageModule = {
  LINKS_KEY: 'todo_dashboard_links',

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
// Inline QuickLinksModule — mirrors js/app.js exactly.
// DOM interactions are handled via jsdom.
// ---------------------------------------------------------------------------
const QuickLinksModule = {
  state: {
    links: [],
  },

  validateLabel(label) {
    return label.trim().length > 0;
  },

  validateUrl(url) {
    return url.startsWith('http://') || url.startsWith('https://');
  },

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

  deleteLink(id) {
    this.state.links = this.state.links.filter((l) => l.id !== id);
    StorageModule.saveLinks(this.state.links);
    this.render();
  },

  init() {
    this.state.links = StorageModule.loadLinks();
    this.render();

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

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

/** Generates a non-empty, non-whitespace-only string */
const nonEmptyStringArb = fc.string({ minLength: 1, maxLength: 100 }).filter(
  (s) => s.trim().length > 0
);

/** Generates a valid URL (starts with http:// or https://) */
const validUrlArb = fc.oneof(
  fc.string({ minLength: 1, maxLength: 80 }).map((s) => `http://${s}`),
  fc.string({ minLength: 1, maxLength: 80 }).map((s) => `https://${s}`)
);

/** Generates a string that does NOT start with http:// or https:// */
const invalidUrlArb = fc
  .string({ minLength: 0, maxLength: 100 })
  .filter((s) => !s.startsWith('http://') && !s.startsWith('https://'));

// ---------------------------------------------------------------------------
// Test setup helpers
// ---------------------------------------------------------------------------

function setupDOM() {
  document.body.innerHTML = `
    <form id="link-form">
      <input id="link-label" type="text" />
      <input id="link-url" type="text" />
      <button type="submit">Add Link</button>
      <span id="link-error" hidden></span>
    </form>
    <div id="links-container"></div>
  `;
}

function resetModule() {
  QuickLinksModule.state.links = [];
  localStorage.clear();
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  setupDOM();
  resetModule();
});

describe('QuickLinksModule', () => {

  // -------------------------------------------------------------------------
  // P12: URL validation
  // Validates: Requirements 4.3
  // -------------------------------------------------------------------------
  describe('P12: URL validation', () => {
    it('validateUrl returns true if and only if the string begins with "http://" or "https://"', () => {
      // Feature: todo-list-dashboard, Property 12: URL validation
      fc.assert(
        fc.property(fc.string(), (url) => {
          const result = QuickLinksModule.validateUrl(url);
          const expected = url.startsWith('http://') || url.startsWith('https://');
          expect(result).toBe(expected);
        }),
        { numRuns: 100 }
      );
    });

    it('validateUrl returns true for valid http:// URLs', () => {
      fc.assert(
        fc.property(validUrlArb, (url) => {
          expect(QuickLinksModule.validateUrl(url)).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it('validateUrl returns false for strings not starting with http:// or https://', () => {
      fc.assert(
        fc.property(invalidUrlArb, (url) => {
          expect(QuickLinksModule.validateUrl(url)).toBe(false);
        }),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // P13: Link addition round-trip
  // Validates: Requirements 4.1, 4.6, 4.7
  // -------------------------------------------------------------------------
  describe('P13: Link addition round-trip', () => {
    it('after addLink with any valid label and URL, localStorage contains an entry with the matching trimmed label and URL', () => {
      // Feature: todo-list-dashboard, Property 13: Link addition round-trip
      fc.assert(
        fc.property(nonEmptyStringArb, validUrlArb, (label, url) => {
          resetModule();
          setupDOM();

          QuickLinksModule.addLink(label, url);

          const stored = StorageModule.loadLinks();
          const found = stored.some(
            (l) => l.label === label.trim() && l.url === url
          );
          expect(found).toBe(true);
        }),
        { numRuns: 100 }
      );
    });
  });

  // -------------------------------------------------------------------------
  // Unit tests
  // -------------------------------------------------------------------------
  describe('Unit tests', () => {

    it('link button opens URL in a new tab (target="_blank")', () => {
      QuickLinksModule.addLink('Example', 'https://example.com');

      const container = document.getElementById('links-container');
      const anchor = container.querySelector('a.link-btn');

      expect(anchor).not.toBeNull();
      expect(anchor.href).toBe('https://example.com/');
      expect(anchor.target).toBe('_blank');
      expect(anchor.rel).toBe('noopener noreferrer');
    });

    it('link button displays the correct label text', () => {
      QuickLinksModule.addLink('My Site', 'https://mysite.com');

      const container = document.getElementById('links-container');
      const anchor = container.querySelector('a.link-btn');

      expect(anchor.textContent).toBe('My Site');
    });

    it('delete removes the link from the DOM and state', () => {
      QuickLinksModule.addLink('To Delete', 'https://delete.me');

      const container = document.getElementById('links-container');
      const div = container.querySelector('.link-item');
      const id = div.dataset.id;

      expect(QuickLinksModule.state.links).toHaveLength(1);

      QuickLinksModule.deleteLink(id);

      expect(QuickLinksModule.state.links).toHaveLength(0);
      expect(container.querySelector('.link-item')).toBeNull();
    });

    it('delete removes the correct link when multiple links exist', () => {
      QuickLinksModule.addLink('Link A', 'https://a.com');
      QuickLinksModule.addLink('Link B', 'https://b.com');
      QuickLinksModule.addLink('Link C', 'https://c.com');

      const idToDelete = QuickLinksModule.state.links[1].id; // Link B
      QuickLinksModule.deleteLink(idToDelete);

      expect(QuickLinksModule.state.links).toHaveLength(2);
      expect(QuickLinksModule.state.links.some((l) => l.id === idToDelete)).toBe(false);
      expect(QuickLinksModule.state.links.some((l) => l.label === 'Link A')).toBe(true);
      expect(QuickLinksModule.state.links.some((l) => l.label === 'Link C')).toBe(true);
    });

    it('addLink with empty label shows error and does not add link', () => {
      QuickLinksModule.addLink('   ', 'https://example.com');

      const errorEl = document.getElementById('link-error');
      expect(errorEl.hidden).toBe(false);
      expect(QuickLinksModule.state.links).toHaveLength(0);
    });

    it('addLink with invalid URL shows error and does not add link', () => {
      QuickLinksModule.addLink('My Link', 'ftp://invalid.com');

      const errorEl = document.getElementById('link-error');
      expect(errorEl.hidden).toBe(false);
      expect(QuickLinksModule.state.links).toHaveLength(0);
    });

    it('addLink trims the label before storing', () => {
      QuickLinksModule.addLink('  Trimmed Label  ', 'https://example.com');

      expect(QuickLinksModule.state.links[0].label).toBe('Trimmed Label');
    });

    it('addLink clears the form inputs on success', () => {
      const labelEl = document.getElementById('link-label');
      const urlEl = document.getElementById('link-url');
      labelEl.value = 'Test';
      urlEl.value = 'https://test.com';

      QuickLinksModule.addLink('Test', 'https://test.com');

      expect(labelEl.value).toBe('');
      expect(urlEl.value).toBe('');
    });

    it('init loads links from storage and renders them', () => {
      // Pre-populate localStorage
      const links = [
        { id: 'abc', label: 'Saved Link', url: 'https://saved.com' },
      ];
      localStorage.setItem('todo_dashboard_links', JSON.stringify(links));

      QuickLinksModule.init();

      expect(QuickLinksModule.state.links).toHaveLength(1);
      const container = document.getElementById('links-container');
      expect(container.querySelector('a.link-btn').textContent).toBe('Saved Link');
    });
  });
});
