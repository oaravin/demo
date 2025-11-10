document.addEventListener('DOMContentLoaded', () => {
    const languageSelect = document.getElementById('language-select');

    const changeLanguage = (lang) => {
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            if (element.placeholder) {
                element.placeholder = translations[lang][key];
            } else {
                element.textContent = translations[lang][key];
            }
        });
    };

    languageSelect.addEventListener('change', (event) => {
        changeLanguage(event.target.value);
    });

    const skills = [
        "Software Infrastructure", "Artificial Intelligence (AI)", "Java", "Scala", "Spring",
        "Continuous Integration", "Continuous Delivery", "Agile", "Scrum", "Kanban",
        "Cloud Computing", "AWS", "Neural Networks"
    ];

    const skillsCloud = document.getElementById('skills-cloud');

    skills.forEach(skill => {
        const skillElement = document.createElement('div');
        skillElement.classList.add('skill-item');
        skillElement.textContent = skill;
        skillElement.style.fontSize = `${Math.random() * 1.5 + 0.8}em`;
        skillsCloud.appendChild(skillElement);
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1
    });

    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        observer.observe(section);
    });
});
