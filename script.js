function initSmoothScrolling() {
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
}

function initDarkMode() {
    const toggleButton = document.getElementById('dark-mode-toggle');
    const body = document.body;

    // Check for saved preference
    const savedMode = localStorage.getItem('dark-mode');
    if (savedMode === 'enabled') {
        body.classList.add('dark-mode');
        toggleButton.textContent = '☀️';
    }

    if (toggleButton) {
        toggleButton.addEventListener('click', () => {
            body.classList.toggle('dark-mode');

            // Update icon and save preference
            if (body.classList.contains('dark-mode')) {
                toggleButton.textContent = '☀️';
                localStorage.setItem('dark-mode', 'enabled');
            } else {
                toggleButton.textContent = '🌙';
                localStorage.setItem('dark-mode', 'disabled');
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initSmoothScrolling();
    initDarkMode();
});

// Export for testing
if (typeof module !== 'undefined') {
    module.exports = { initSmoothScrolling, initDarkMode };
}
