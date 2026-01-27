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

    // Dark Mode Toggle
    const toggleButton = document.getElementById('theme-toggle');
    const body = document.body;

    // Function to set theme
    const setTheme = (isDark) => {
        if (isDark) {
            body.classList.add('dark-mode');
            toggleButton.textContent = "I’m feeling light";
            localStorage.setItem('theme', 'dark');
        } else {
            body.classList.remove('dark-mode');
            toggleButton.textContent = "I’m feeling dark";
            localStorage.setItem('theme', 'light');
        }
    };

    // Check for saved user preference, if any, on load of the website
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
        setTheme(storedTheme === 'dark');
    } else {
        // If no stored preference, check system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark);
    }

    // Toggle event listener
    toggleButton.addEventListener('click', () => {
        const isDark = body.classList.contains('dark-mode');
        setTheme(!isDark);
    });
});
