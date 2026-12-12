"""Exercise the public workshops against a local build with Playwright and synthetic text."""
import os
import re
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:" + str(int(os.getenv("PORT", "3000")))
SAMPLE = "A robin ignored the theatre of the empty seat."
EDIT = "The robin took his place."


def check(browser):
    page = browser.new_page(viewport={"width": 1440, "height": 920}, accept_downloads=True)
    page.set_default_timeout(7000)
    errors, writes, external = [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def inspect(request):
        if request.method not in ("GET", "HEAD") or SAMPLE in request.url or EDIT in request.url:
            writes.append(request.method)
        if urlsplit(request.url).scheme in ("http", "https") and not request.url.startswith(BASE + "/"):
            external.append(urlsplit(request.url).hostname)

    page.on("request", inspect)

    def visit(path):
        assert page.goto(BASE + path, wait_until="networkidle").status == 200, path
        page.evaluate("document.fonts.ready")
        assert page.locator("h1").count() == 1
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), path

    def click(label):
        page.get_by_role("button", name=label).click()

    def close():
        page.keyboard.press("Escape")
        page.locator("dialog[open]").wait_for(state="hidden")

    visit("/")
    for width in [320, 390, 660, 768, 820, 1024, 1440]:
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), width
    click("Pause motion")
    assert page.locator("#opening").get_attribute("data-still") == "true"
    click("Meet your tutor")
    assert page.get_by_role("dialog").is_visible()
    close()
    click("Write the next sentence")
    field = page.get_by_role("textbox")
    field.fill(SAMPLE)
    click("Start 5 min timer")
    click("Stop timer")
    click("Try a second version")
    field.fill(EDIT)
    close()
    prompts = set()
    for i in range(6):
        prompts.add(page.locator("#opening [aria-atomic]").inner_text())
        click("Next scene")
        page.wait_for_function("document.querySelector('#opening img').naturalWidth > 0")
        click("Write the next sentence")
        assert field.input_value() == (EDIT if i == 5 else "")
        close()
    assert len(prompts) == 6
    click("Write the next sentence")
    with page.expect_download() as event:
        click("Download both")
    assert event.value.path().read_text() == f"First version\n\n{SAMPLE}\n\nSecond version\n\n{EDIT}"
    close()
    warnings = []
    page.once("dialog", lambda dialog: (warnings.append(dialog.message), dialog.dismiss()))
    page.get_by_role("link", name="Explore all").click()
    assert warnings and page.url == BASE + "/"
    click("Write the next sentence")
    click("I’ve checked my download")
    close()
    page.get_by_role("link", name="Explore all").click()
    page.wait_for_url(BASE + "/conversations")
    page.set_viewport_size({"width": 390, "height": 844})
    for slug in ["the-bench", "a-love-letter", "make-it-visible"]:
        visit("/conversations/" + slug)
        page.locator("summary").first.click()
        click("Start writing")
        assert field.input_value() == ""
        close()
    visit("/sentence-laboratory")
    options = page.locator("input[type=radio]")
    assert options.count() == 6
    for i in range(6):
        options.nth(i).locator("..").click()
        assert options.nth(i).is_checked()
    click(re.compile(r"Draft 3"))
    click("Try it in your own words")
    assert field.input_value() == ""
    close()
    page.emulate_media(reduced_motion="reduce")
    visit("/")
    assert not page.get_by_role("button", name="Pause motion").is_visible()
    assert page.evaluate("document.getElementById('opening').getAnimations({subtree:true}).length") == 0
    assert not writes and not external, (writes, external)
    assert not errors, errors
    page.close()
    print("Garden, six exercises, revision, export, leave warning, reading, laboratory and reduced motion passed.")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        engine = getattr(playwright, os.getenv("TEST_BROWSER", "chromium"))
        browser = engine.launch(executable_path=os.getenv("TEST_BROWSER_PATH"))
        check(browser)
        browser.close()
