from playwright.sync_api import sync_playwright, expect

def verify_nr(page):
    page.goto("http://localhost:8000")

    # Check if NREUM is defined (Should be None/False now)
    nreum = page.evaluate("typeof window.NREUM !== 'undefined'")
    print(f"NREUM defined: {nreum}")

    # Check if newrelic is defined (Should be None/False)
    nr = page.evaluate("typeof newrelic")
    print(f"newrelic type: {nr}")

    # Take a screenshot to confirm page renders
    page.screenshot(path="verification/verification_revert.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        verify_nr(page)
        browser.close()
