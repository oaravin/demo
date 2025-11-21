const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');

let dom;
let container;

describe('Dark Mode Toggle', () => {
    beforeEach(() => {
        dom = new JSDOM(html, { runScripts: 'dangerously', resources: "usable" });
        container = dom.window.document.body;

        // Mock localStorage
        let store = {};
        const localStorageMock = {
            getItem: jest.fn((key) => store[key] || null),
            setItem: jest.fn((key, value) => {
                store[key] = value.toString();
            }),
            clear: jest.fn(() => {
                store = {};
            })
        };
        Object.defineProperty(dom.window, 'localStorage', {
            value: localStorageMock
        });

        // Load the script manually because executeScript is tricky with JSDOM/Jest sometimes
        // But since we use runScripts: dangerously, we can just read the script and eval it
        const scriptContent = fs.readFileSync(path.resolve(__dirname, 'script.js'), 'utf8');
        dom.window.eval(scriptContent);

        // Fire DOMContentLoaded manually if needed, but JSDOM might not fire it automatically if we just eval
        dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    });

    test('Toggling button adds .dark-mode class and updates localStorage', () => {
        const button = dom.window.document.getElementById('dark-mode-toggle');
        expect(container.classList.contains('dark-mode')).toBe(false);

        button.click();
        expect(container.classList.contains('dark-mode')).toBe(true);
        expect(button.textContent).toBe('Light Mode');
        expect(dom.window.localStorage.setItem).toHaveBeenCalledWith('theme', 'dark');

        button.click();
        expect(container.classList.contains('dark-mode')).toBe(false);
        expect(button.textContent).toBe('Dark Mode');
        expect(dom.window.localStorage.setItem).toHaveBeenCalledWith('theme', 'light');
    });

    test('Loading page with saved theme applies dark mode', () => {
        // Setup local storage before "loading" page
         let store = {'theme': 'dark'};
        const localStorageMock = {
            getItem: jest.fn((key) => store[key] || null),
            setItem: jest.fn((key, value) => {
                store[key] = value.toString();
            }),
            clear: jest.fn(() => {
                store = {};
            })
        };

        // Re-initialize JSDOM to simulate page reload
        dom = new JSDOM(html, { runScripts: 'dangerously', resources: "usable" });
        Object.defineProperty(dom.window, 'localStorage', {
            value: localStorageMock
        });
        container = dom.window.document.body;

        const scriptContent = fs.readFileSync(path.resolve(__dirname, 'script.js'), 'utf8');
        dom.window.eval(scriptContent);
        dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

        expect(container.classList.contains('dark-mode')).toBe(true);
        const button = dom.window.document.getElementById('dark-mode-toggle');
        expect(button.textContent).toBe('Light Mode');
    });
});
