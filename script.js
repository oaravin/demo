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

    const setLanguage = async (language) => {
        const response = await fetch(`locales/${language}.json`);
        const translations = await response.json();

        document.querySelectorAll('[data-key]').forEach(element => {
            const key = element.getAttribute('data-key');
            if (translations[key]) {
                element.textContent = translations[key];
            }
        });
    };

    languageSelector.addEventListener('change', (event) => {
        setLanguage(event.target.value);
    });

    // Set initial language based on browser settings or default to English
    const userLang = navigator.language.split('-')[0];
    const initialLang = Array.from(languageSelector.options).some(opt => opt.value === userLang) ? userLang : 'en';
    languageSelector.value = initialLang;
    setLanguage(initialLang);
});