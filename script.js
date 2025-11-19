document.addEventListener('DOMContentLoaded', () => {
    // Dark Mode Toggle Logic
    const toggleButton = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme');

    if (currentTheme) {
        document.documentElement.setAttribute('data-theme', currentTheme);
        if (currentTheme === 'dark') {
            toggleButton.textContent = '☀️';
        }
    }

    toggleButton.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        let newTheme = 'light';

        if (currentTheme === 'dark') {
            newTheme = 'light';
            toggleButton.textContent = '🌙';
            document.documentElement.removeAttribute('data-theme'); // Optional: Clean up
        } else {
            newTheme = 'dark';
            toggleButton.textContent = '☀️';
            document.documentElement.setAttribute('data-theme', 'dark');
        }

        localStorage.setItem('theme', newTheme);
    });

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
});
