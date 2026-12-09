"""Exercise the actual static entry point with Chromium, including file:// offline."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def open_map(browser, width, height, entry):
    phone = width < 500
    ctx = browser.new_context(viewport={"width":width,"height":height},offline=True,
                              has_touch=phone,is_mobile=phone)
    ctx.add_init_script("""document.addEventListener('load', e=>{
      if(e.target.src?.endsWith('/leaflet.js')) L.Map.addInitHook(function(){window.inspectedMap=this});
    },true);""")
    page, problems = ctx.new_page(), []
    page.on("pageerror",lambda e:problems.append(str(e)))
    page.on("console",lambda e:problems.append(e.text) if e.type=="error" else None)
    page.goto(entry)
    expect(page.locator("#dossier h1")).to_have_text("北宋")
    page.wait_for_function("document.querySelectorAll('.cart-label button').length>2")
    assert page.evaluate("innerWidth===document.documentElement.scrollWidth")
    return ctx,page,problems


def tap_map(page,lat,lng,phone=False):
    point=page.evaluate("""([lat,lng])=>{
      const m=inspectedMap,p=m.latLngToContainerPoint([lat,lng]),r=m.getContainer().getBoundingClientRect();
      return [r.x+p.x,r.y+p.y];
    }""",[lat,lng])
    (page.touchscreen.tap if phone else page.mouse.click)(*point)


def choose_year(page,y):
    page.locator("#edit-year").click()
    page.locator("#exact-year").fill(str(y))
    page.locator("#exact-year").press("Enter")
    if y:
        expect(page.locator("#year-value")).to_have_text(str(abs(y)))
        page.wait_for_function("(year)=>new URLSearchParams(location.hash.slice(1)).get('year')===String(year)",arg=y)


def run(entry,photos):
    with sync_playwright() as p:
        executable=os.environ.get("ATLAS_BROWSER")
        browser=p.chromium.launch(**({"executable_path":executable} if executable else {}))
        for width,height in [(1440,900),(1280,768),(390,844),(320,720)]:
            ctx,page,errors=open_map(browser,width,height,entry)
            assert not page.locator('.cart-label button').filter(has_text="西夏").count()
            if photos:
                photos.mkdir(exist_ok=True,parents=True)
                page.screenshot(path=photos/f"atlas-{width}.png")
            if width in (1440,390):
                page.locator(".cart-label button").filter(has_text="辽朝").first.click()
                expect(page.locator("#dossier h1")).to_have_text("辽朝")
                tap_map(page,30.5,113,width==390)
                expect(page.locator("#dossier h1")).to_have_text("北宋")
                page.locator("#toggle-labels").click()
                expect(page.locator(".cart-label button")).to_have_count(0)
                page.locator("#toggle-labels").click()
                if width==390:
                    page.locator("#mobile-folio").tap()
                    expect(page.locator("#dossier h1")).to_be_in_viewport()
                    page.locator("[data-back-map]").tap()
            if width==1440:
                page.locator(".capital-label button").click()
                expect(page.locator(".evidence-box details")).to_have_attribute("open","")
                expect(page.locator(".evidence-box")).to_contain_text("3877")
                expect(page.locator(".evidence-box")).to_contain_text("Seshat #425")
                page.locator("#extent").select_option("world")
                page.get_by_role("button",name="查看东亚的同年条目").click()
                expect(page.locator("#dossier h1")).to_have_text("东亚")
                page.locator('[data-region-member="song"]').click()
                expect(page.locator("#dossier h1")).to_have_text("北宋")
                page.locator("#extent").select_option("east")
                choose_year(page,0)
                expect(page.locator("#year-error")).to_contain_text("公元前 1 年")
                page.locator("#cancel-year").click()
                choose_year(page,-1);page.locator("#timeline").press("ArrowRight")
                expect(page.locator("#era-sign")).to_have_text("公元")
                expect(page.locator("#year-value")).to_have_text("1")
                page.locator("#timeline").press("ArrowLeft")
                expect(page.locator("#era-sign")).to_have_text("公元前")
                page.locator("#event-year").select_option("1127")
                expect(page.locator("#year-value")).to_have_text("1127")
                page.keyboard.press("/")
                expect(page.locator("#catalog-query")).to_be_focused()
                page.locator("#catalog-query").fill("Southern Song")
                page.locator(".index-row").first.click()
                expect(page.locator("#dossier h1")).to_have_text("南宋")
                page.locator("#search-open").click()
                page.locator("#catalog-query").fill("235")
                page.locator(".index-row").click()
                expect(page.locator("#catalog-note")).to_contain_text("年代待核")
                page.locator("#related-record").click()
                expect(page.locator("#catalog-query")).to_have_value("383")
                for tab in ["sources","atlas","catalog"]:
                    page.locator('[data-view="'+tab+'"]').click()
                    expect(page.locator("#"+tab+"-view")).to_be_visible()
                page.locator('[data-view="sources"]').click()
                if photos:page.screenshot(path=photos/"sources.png")
                page.get_by_role("button",name="苏联成立年份").click()
                expect(page.locator("#year-value")).to_have_text("1922")
                expect(page.locator("#dossier h1")).to_have_text("苏联")
                page.locator("#extent").select_option("world")
                page.locator("#zoom-in").click()
                page.locator("#play").click()
                expect(page.locator("#year-value")).to_have_text("1932",timeout=3500)
                page.locator("#play").click()
            assert not errors,errors
            print(width,height,"offline map, layout and interaction checks passed",flush=True)
            ctx.close()
        browser.close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--entry",type=Path,default=ROOT/"index.html")
    parser.add_argument("--screenshots",type=Path)
    args=parser.parse_args()
    run(args.entry.resolve().as_uri(),args.screenshots)
