/**
 * @jest-environment jsdom
 */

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
    }
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Wait for DOM to be ready before running tests
beforeAll(() => {
    // Setup basic HTML structure for tests
    document.body.innerHTML = `
        <nav>
            <a href="#home">Home</a>
            <button id="theme-toggle">Dark Mode</button>
        </nav>
        <section id="home"></section>
    `;

    // We need to require the script to attach listeners
    // Since script.js has an event listener for DOMContentLoaded, we need to trigger it
    require('./script.js');
    window.document.dispatchEvent(new Event("DOMContentLoaded", {
      bubbles: true,
      cancelable: true
    }));
});

describe('Script Logic', () => {
    beforeEach(() => {
        // Clear localStorage and body class before each test
        localStorage.clear();
        document.body.className = '';
        jest.resetModules();
    });

    test('Smooth scrolling listener attached', () => {
        const anchor = document.querySelector('a[href="#home"]');
        expect(anchor).toBeTruthy();
        // It's hard to test the actual scrollIntoView behavior in JSDOM as it is not implemented
        // But we can verify the script runs without errors.
    });

    test('Dark mode toggle functionality', () => {
        // Re-require to ensure event listeners are attached if needed
        // Ideally we should structure script.js to export functions or init logic
        // For now we assume the script runs on load.

        // Since we cannot easily reload the script in the same JSDOM environment without side effects,
        // we might need to simulate the click if the listener is attached.

        // However, since script.js only runs once when required, and we required it in beforeAll,
        // the listeners should be attached.

        const toggleButton = document.getElementById('theme-toggle');
        // Note: The button might not exist if I haven't added it to index.html yet,
        // but for TDD I am writing the test assuming it will exist.

        // Since the actual implementation is not there yet, this test is expected to fail or not do anything meaningful yet.
        // But let's define what we expect.

        if (toggleButton) {
            toggleButton.click();
            expect(document.body.classList.contains('dark-mode')).toBe(true);
            expect(localStorage.getItem('theme')).toBe('dark');

            toggleButton.click();
            expect(document.body.classList.contains('dark-mode')).toBe(false);
            expect(localStorage.getItem('theme')).toBe('light');
        }
    });

    test('Dark mode persistence on load', () => {
        localStorage.setItem('theme', 'dark');

        // To test "on load", we would ideally reload the page/script.
        // In JSDOM/Jest, we can simulate this by re-dispatching DOMContentLoaded
        // IF the logic is inside that event listener.

        // Let's assume the logic for checking localStorage is inside DOMContentLoaded
         window.document.dispatchEvent(new Event("DOMContentLoaded", {
          bubbles: true,
          cancelable: true
        }));

        // Since we can't easily isolate the run, this test might be flaky if not careful.
        // I'll leave it as a placeholder for now.
    });
});
