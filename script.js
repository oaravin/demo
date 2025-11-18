document.addEventListener('DOMContentLoaded', () => {
    const languageSwitcher = document.getElementById('language-switcher');
    let translations = {};

    function loadTranslations(lang) {
        fetch(`locales/${lang}.json`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                translations = data;
                translatePage();
            })
            .catch(error => {
                console.error("Could not load translation file:", error);
            });
    }

    function translatePage() {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[key]) {
                if (key === 'title') {
                    document.title = translations[key];
                } else {
                    element.innerHTML = translations[key];
                }
            }
        });

    }

    languageSwitcher.addEventListener('change', (event) => {
        const selectedLang = event.target.value;
        localStorage.setItem('language', selectedLang);
        loadTranslations(selectedLang);
    });

    // Load the saved language or default to English
    const savedLang = localStorage.getItem('language') || 'en';
    languageSwitcher.value = savedLang;
    loadTranslations(savedLang);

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
