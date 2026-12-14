"""Exercise the public workshops against a local build with Playwright and synthetic text."""
import os
import re
from urllib.parse import unquote_plus, urlsplit
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:" + str(int(os.getenv("PORT", "3000")))
SAMPLE = "A robin ignored the theatre of the empty seat."
EDIT = "The robin took his place."


def watch(page):
    page.set_default_timeout(7000)
    errors, writes, external = [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def inspect(request):
        url = unquote_plus(request.url)
        if request.method not in ("GET", "HEAD") or SAMPLE in url or EDIT in url:
            writes.append(request.method)
        if urlsplit(request.url).scheme in ("http", "https") and not request.url.startswith(BASE + "/"):
            external.append(urlsplit(request.url).hostname)

    page.on("request", inspect)
    return errors, writes, external


def check(browser):
    page = browser.new_page(viewport={"width": 1440, "height": 920}, accept_downloads=True)
    errors, writes, external = watch(page)

    def visit(path):
        # WebKit may revalidate the cached home page on the second visit.
        status = page.goto(BASE + path, wait_until="networkidle").status
        assert status == 200 or (path == "/" and status == 304), (path, status)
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


def check_history(browser, mobile):
    viewport = {"width": 390, "height": 844} if mobile else {"width": 1440, "height": 920}
    page = browser.new_page(viewport=viewport, is_mobile=mobile, has_touch=mobile, accept_downloads=True)
    errors, writes, external = watch(page)
    index = BASE + "/conversations"
    lesson = index + "/the-bench"
    following = index + "/a-love-letter"
    field = page.get_by_role("textbox")
    warnings = []
    page.on("dialog", lambda d: (warnings.append(d.type), d.accept()))

    def press(locator):
        locator.tap() if mobile else locator.click()

    def button(name):
        press(page.get_by_role("button", name=name, exact=True))

    def guarded():
        return page.evaluate("!window.dispatchEvent(new Event('beforeunload', {cancelable: true}))")

    def check_private():
        state = page.evaluate("JSON.stringify([history.state, location.href, localStorage, sessionStorage])")
        assert SAMPLE not in state and EDIT not in state
        assert page.evaluate("window.sameDocumentTest") and not warnings

    # Create real Back and Forward entries through Next links, without reloading.
    page.goto(index, wait_until="networkidle")
    page.evaluate("window.sameDocumentTest = true")
    press(page.locator('a[href="/conversations/the-bench"]'))
    press(page.locator('a[href="/conversations/a-love-letter"]'))
    page.wait_for_url(following)
    page.go_back()
    page.wait_for_url(lesson)
    button("Start writing")
    field.fill(SAMPLE)
    button("Close")
    page.go_back()
    page.wait_for_url(index)
    assert guarded()
    check_private()
    page.go_forward()
    page.wait_for_url(lesson)
    button("Start writing")
    assert field.input_value() == SAMPLE

    button("Try a second version")
    field.fill(EDIT)
    with page.expect_download() as download:
        button("Download both")
    assert download.value.path().read_text() == f"First version\n\n{SAMPLE}\n\nSecond version\n\n{EDIT}"
    button("Close")
    page.go_forward()
    page.wait_for_url(following)
    button("Start writing")
    assert field.input_value() == "" and guarded()
    check_private()
    button("Close")
    page.go_back()
    page.wait_for_url(lesson)
    button("Start writing")
    assert field.input_value() == EDIT and guarded()
    press(page.get_by_text("Compare with your first version", exact=True))
    assert page.get_by_text(SAMPLE, exact=True).is_visible()
    button("I’ve checked my download")
    assert not guarded()
    button("Close")
    page.go_back()
    page.wait_for_url(index)
    page.go_forward()
    page.wait_for_url(lesson)
    button("Start writing")
    assert field.input_value() == "" and not guarded()
    check_private()

    # Deliberately leaving via a confirmed link must still discard the exercise.
    field.fill(EDIT)
    button("Close")
    press(page.locator('a[href="/conversations/a-love-letter"]'))
    page.wait_for_url(following)
    assert warnings == ["confirm"] and not guarded()
    page.go_back()
    page.wait_for_url(lesson)
    button("Start writing")
    assert field.input_value() == "" and not guarded()
    assert not errors and not writes and not external, (errors, writes, external)
    page.close()
    print(f"History, revision, confirmed download and explicit discard passed (mobile={mobile}).")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        engine = getattr(playwright, os.getenv("TEST_BROWSER", "chromium"))
        browser = engine.launch(executable_path=os.getenv("TEST_BROWSER_PATH"))
        check(browser)
        for mobile in (False, True):
            check_history(browser, mobile)
        browser.close()
