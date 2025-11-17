document.addEventListener('DOMContentLoaded', () => {
    const languageSelector = document.getElementById('language-selector');

    const translations = {};

    async function loadTranslations(lang) {
        if (translations[lang]) {
            return;
        }
        const response = await fetch(`locales/${lang}.json`);
        translations[lang] = await response.json();
    }

    function translatePage(lang) {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[lang][key]) {
                element.innerHTML = translations[lang][key];
            }
        });
        document.documentElement.lang = lang;
    }

    async function setLanguage(lang) {
        await loadTranslations(lang);
        translatePage(lang);
        localStorage.setItem('language', lang);
        languageSelector.value = lang;
    }

    languageSelector.addEventListener('change', (event) => {
        setLanguage(event.target.value);
    });

    const initialLang = localStorage.getItem('language') || navigator.language.split('-')[0];
    setLanguage(initialLang === 'eo' ? 'eo' : 'en');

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
