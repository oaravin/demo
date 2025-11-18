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

    const languageSelector = document.getElementById('language-selector');

    const updateText = (lang) => {
        fetch(`locales/${lang}.json`)
            .then(response => response.json())
            .then(data => {
                document.querySelectorAll('[data-i18n]').forEach(element => {
                    const key = element.getAttribute('data-i18n');
                    if (data[key]) {
                        element.innerHTML = data[key];
                    }
                });
            });
    };

    languageSelector.addEventListener('change', (event) => {
        const selectedLanguage = event.target.value;
        updateText(selectedLanguage);
    });

    // Set default language
    updateText('en');
});