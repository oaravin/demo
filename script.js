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
    const elementsToTranslate = document.querySelectorAll('[data-i18n]');

    const translations = {};

    async function loadTranslations(lang) {
        if (!translations[lang]) {
            const response = await fetch(`locales/${lang}.json`);
            translations[lang] = await response.json();
        }
        return translations[lang];
    }

    function applyTranslations(lang, data) {
        elementsToTranslate.forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (data[key]) {
                element.innerHTML = data[key];
            }
        });
        document.documentElement.lang = lang;
    }

    async function switchLanguage(lang) {
        const langData = await loadTranslations(lang);
        applyTranslations(lang, langData);
        localStorage.setItem('language', lang);
    }

    languageSwitcher.addEventListener('change', (event) => {
        switchLanguage(event.target.value);
    });

    const savedLanguage = localStorage.getItem('language') || 'en';
    languageSwitcher.value = savedLanguage;
    switchLanguage(savedLanguage);
});