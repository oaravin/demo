document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for navigation links
    document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            // New Relic tracking
            if (typeof newrelic !== 'undefined' && newrelic.addPageAction) {
                newrelic.addPageAction('nav_click', { target: this.getAttribute('href') });
            }

            e.preventDefault();

            const target = document.querySelector(this.getAttribute('href'));

            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // New Relic Custom Instrumentation
    const trackClick = (selector, actionName, data = {}) => {
        const element = document.querySelector(selector);
        if (element) {
            element.addEventListener('click', () => {
                if (typeof newrelic !== 'undefined' && newrelic.addPageAction) {
                    newrelic.addPageAction(actionName, data);
                }
            });
        }
    };

    trackClick('.nav-button', 'cta_click', { label: 'Try Jules Today' });
    trackClick('.cta-button', 'cta_click', { label: 'Sign Up with GitHub' });
});
