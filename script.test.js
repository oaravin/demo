const { initSmoothScrolling } = require('./script');

describe('Smooth Scrolling', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <nav>
                <a href="#section1">Section 1</a>
                <a href="#section2">Section 2</a>
            </nav>
            <section id="section1">Content 1</section>
            <section id="section2">Content 2</section>
        `;
        Element.prototype.scrollIntoView = jest.fn();
    });

    test('should add click event listener to navigation links', () => {
        initSmoothScrolling();
        const link = document.querySelector('a[href="#section1"]');
        link.click();

        const target = document.querySelector('#section1');
        expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
    });

    test('should not crash if target does not exist', () => {
        document.body.innerHTML = `
            <nav>
                <a href="#nonexistent">Nonexistent</a>
            </nav>
        `;
        initSmoothScrolling();
        const link = document.querySelector('a[href="#nonexistent"]');

        // Mock scrollIntoView again for this test case just in case (though not needed if target is null)
        // But we want to ensure no error is thrown.
        expect(() => link.click()).not.toThrow();
    });
});
