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

    const translations = {};

    async function fetchTranslations(lang) {
        if (!translations[lang]) {
            const response = await fetch(`locales/${lang}.json`);
            translations[lang] = await response.json();
        }
        return translations[lang];
    }

    async function applyTranslations(lang) {
        const langTranslations = await fetchTranslations(lang);
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (langTranslations[key]) {
                // Handle span elements within p tags for the timeline section
                if (element.tagName === 'SPAN' && element.parentElement.tagName === 'P') {
                    const pElement = element.parentElement;
                    const strongElement = pElement.querySelector('strong');
                    const strongKey = strongElement.getAttribute('data-i18n');
                    strongElement.textContent = langTranslations[strongKey];
                    element.textContent = langTranslations[key];
                } else {
                    element.textContent = langTranslations[key];
                }
            }
        });
        document.documentElement.lang = lang;
    }

    languageSelector.addEventListener('change', (event) => {
        const selectedLanguage = event.target.value;
        applyTranslations(selectedLanguage);
        localStorage.setItem('language', selectedLanguage);
    });

    function setInitialLanguage() {
        const savedLanguage = localStorage.getItem('language') || 'en';
        languageSelector.value = savedLanguage;
        applyTranslations(savedLanguage);
    }

    setInitialLanguage();
});
