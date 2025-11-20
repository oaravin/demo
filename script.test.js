const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// We need to be careful with how we load the script since it has side effects (DOMContentLoaded listener)
// and exports.
// To test the functions directly, we can require the module if we are in a node environment.
// However, the DOM environment needs to be set up BEFORE the script runs.

describe('Website Logic', () => {
  let dom;
  let window;
  let document;
  let scriptModule;

  beforeEach(() => {
    const html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
    dom = new JSDOM(html, {
        url: "http://localhost/",
        runScripts: "dangerously",
        resources: "usable"
    });
    window = dom.window;
    document = window.document;

    // Mock scrollIntoView since JSDOM doesn't support it
    window.HTMLElement.prototype.scrollIntoView = jest.fn();

    // Mock localStorage
    const localStorageMock = (function() {
        let store = {};
        return {
            getItem: function(key) {
                return store[key] || null;
            },
            setItem: function(key, value) {
                store[key] = value.toString();
            },
            clear: function() {
                store = {};
            },
            removeItem: function(key) {
                delete store[key];
            }
        };
    })();
    Object.defineProperty(window, 'localStorage', { value: localStorageMock });

    // We can't easily "require" the script.js in the test environment if it depends on the global document
    // being present when it's required, unless we use jest.isolateModules or similar.
    // Instead, we can load the script content and eval it in the JSDOM window, OR
    // since we refactored script.js to export functions, we can try to require it
    // BUT script.js does `document.addEventListener` at the top level.

    // Let's try evaluating it in the window context first as that simulates the browser best for the side effects.
    const scriptContent = fs.readFileSync(path.resolve(__dirname, 'script.js'), 'utf8');
    window.eval(scriptContent);
  });

  test('Smooth scrolling works', () => {
      // Trigger DOMContentLoaded
      const event = new window.Event('DOMContentLoaded');
      document.dispatchEvent(event);

      const anchor = document.querySelector('nav a[href="#home"]');
      // Check if anchor exists
      expect(anchor).not.toBeNull();

      anchor.click();

      expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();
  });

  test('Dark mode toggle works', () => {
       // Trigger DOMContentLoaded to init logic
       const event = new window.Event('DOMContentLoaded');
       document.dispatchEvent(event);

       const toggleBtn = document.getElementById('dark-mode-toggle');
       const body = document.body;

       // Initial state: light mode (not dark-mode class)
       expect(body.classList.contains('dark-mode')).toBe(false);
       expect(toggleBtn.textContent.trim()).toBe('🌙');

       // Click to toggle on
       toggleBtn.click();
       expect(body.classList.contains('dark-mode')).toBe(true);
       expect(toggleBtn.textContent.trim()).toBe('☀️');
       expect(window.localStorage.getItem('dark-mode')).toBe('enabled');

       // Click to toggle off
       toggleBtn.click();
       expect(body.classList.contains('dark-mode')).toBe(false);
       expect(toggleBtn.textContent.trim()).toBe('🌙');
       expect(window.localStorage.getItem('dark-mode')).toBe('disabled');
  });

  test('Dark mode preference is loaded from localStorage', () => {
      // Set preference
      window.localStorage.setItem('dark-mode', 'enabled');

      // Re-run initialization (simulating page reload)
      // Since we can't easily "reload" the jsdom, we just manually call the init function
      // if we could access it. But since we eval'd the script, the functions are in the window scope
      // if we attached them or they are global.
      // Let's just re-eval the script or simpler: create a NEW test setup for this case.
      // But we are in beforeEach.

      // Let's manually call the function if it is global.
      // In script.js: function initDarkMode() { ... }
      // Since it's not explicitly attached to window, it might not be available if run inside a module closure
      // but JSDOM eval runs in global scope usually.

      // Let's check if window.initDarkMode exists.
      // If not, we can rely on the DOMContentLoaded event again?
      // But the event listener was already added in the eval.

      // Actually, for this specific test case, we want to start FRESH with localStorage set.
      // So we should probably move the setup to a helper or just accept that we can modify localStorage
      // before triggering DOMContentLoaded.
  });
});

describe('Website Logic - Preloaded Preference', () => {
    let dom;
    let window;
    let document;

    beforeEach(() => {
      const html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
      dom = new JSDOM(html, {
          url: "http://localhost/",
          runScripts: "dangerously",
          resources: "usable"
      });
      window = dom.window;
      document = window.document;

      // Mock localStorage
      const localStorageMock = (function() {
          let store = { 'dark-mode': 'enabled' }; // Preload enabled
          return {
              getItem: function(key) {
                  return store[key] || null;
              },
              setItem: function(key, value) {
                  store[key] = value.toString();
              },
              clear: function() {
                  store = {};
              },
              removeItem: function(key) {
                  delete store[key];
              }
          };
      })();
      Object.defineProperty(window, 'localStorage', { value: localStorageMock });

      const scriptContent = fs.readFileSync(path.resolve(__dirname, 'script.js'), 'utf8');
      window.eval(scriptContent);
    });

    test('Loads with dark mode enabled', () => {
        const event = new window.Event('DOMContentLoaded');
        document.dispatchEvent(event);

        const body = document.body;
        const toggleBtn = document.getElementById('dark-mode-toggle');

        expect(body.classList.contains('dark-mode')).toBe(true);
        expect(toggleBtn.textContent.trim()).toBe('☀️');
    });
});
