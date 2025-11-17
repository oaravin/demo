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

    const languageSwitcher = document.getElementById('language-switcher');
    let translations = {};

    async function loadTranslations(lang) {
        const response = await fetch(`locales/${lang}.json`);
        translations = await response.json();
        updateText(lang);
    }

    function updateText(lang) {
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[key]) {
                element.textContent = translations[key];
            }
        });
    }

    languageSwitcher.addEventListener('change', (event) => {
        loadTranslations(event.target.value);
    });

    // Load default language
    loadTranslations('en');
});
