from playwright.sync_api import sync_playwright
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto("http://localhost:3000")

        # Check for toggle button
        toggle = page.locator("#theme-toggle")
        if not toggle.is_visible():
            print("Toggle button not visible")
            exit(1)
        print("Toggle button found")

        # Click to toggle dark mode
        toggle.click()

        # Check if body has dark-mode class
        # Use a small wait or check
        page.wait_for_selector("body.dark-mode", timeout=2000)

        classes = page.locator("body").get_attribute("class")
        if "dark-mode" not in classes:
            print("Dark mode class not applied after click")
            exit(1)
        print("Dark mode applied")

        # Verify localStorage
        theme = page.evaluate("localStorage.getItem('theme')")
        if theme != "dark":
            print(f"localStorage theme is {theme}, expected 'dark'")
            exit(1)
        print("localStorage updated to dark")

        # Take screenshot
        page.screenshot(path="dark_mode.png")

        # Toggle back
        toggle.click()

        # Check if body does not have dark-mode class
        time.sleep(0.5) # simple wait for DOM update
        classes = page.locator("body").get_attribute("class")
        if classes and "dark-mode" in classes:
             # Double check incase it's just slow
             page.wait_for_function("!document.body.classList.contains('dark-mode')")

        classes = page.locator("body").get_attribute("class")
        if classes and "dark-mode" in classes:
            print("Dark mode class not removed after second click")
            exit(1)
        print("Dark mode removed")

        # Verify localStorage
        theme = page.evaluate("localStorage.getItem('theme')")
        if theme != "light":
            print(f"localStorage theme is {theme}, expected 'light'")
            exit(1)
        print("localStorage updated to light")

        # Take screenshot
        page.screenshot(path="light_mode.png")

        browser.close()

if __name__ == "__main__":
    run()
