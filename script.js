document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for navigation links
    document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            const target = document.querySelector(this.getAttribute('href'));

            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Dark Mode Logic
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;

    const applyTheme = (isDark) => {
        if (isDark) {
            body.classList.add('dark-mode');
            themeToggleBtn.textContent = 'I’m feeling light';
        } else {
            body.classList.remove('dark-mode');
            themeToggleBtn.textContent = 'I’m feeling dark';
        }
    };

    // Check for saved user preference, if any, on load
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme) {
        applyTheme(savedTheme === 'dark');
    } else {
        // If no saved preference, fallback to system preference
        const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(systemPrefersDark);
    }

    // Toggle theme on click
    themeToggleBtn.addEventListener('click', () => {
        const isDarkMode = body.classList.contains('dark-mode');
        const newThemeIsDark = !isDarkMode;

        applyTheme(newThemeIsDark);
        localStorage.setItem('theme', newThemeIsDark ? 'dark' : 'light');
    });
});
