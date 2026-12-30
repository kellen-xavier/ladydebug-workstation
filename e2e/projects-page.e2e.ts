import { expect, test } from "@playwright/test";

test.describe("projects and studies page", () => {
  test("opens from the home preview, renders featured and archive decks, and reveals color on hover", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator('#projetos .section-head a[href="./projetos-e-estudos.html"]').click();

    await expect(page).toHaveURL(/\/projetos-e-estudos\.html$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    const featuredCards = page.locator(".catalog-deck .card");
    const archiveCards = page.locator(".catalog-archive .card");
    await expect(featuredCards).toHaveCount(3);
    expect(await archiveCards.count()).toBeGreaterThanOrEqual(6);

    await expect(featuredCards.first().locator(".project-year")).toBeVisible();
    await expect(archiveCards.first().locator(".project-year")).toBeVisible();
    await expect(featuredCards.first().locator(".project-art img")).toHaveCSS("filter", "none");

    const canHover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
    if (canHover) {
      const archiveArt = archiveCards.first().locator(".project-art");
      await expect(archiveArt).not.toHaveCSS("filter", "none");
      await archiveCards.first().hover();
      await expect(archiveArt).toHaveCSS("filter", "none");
    }
  });

  test("filters catalog cards by category and restores all items", async ({ page }) => {
    await page.goto("/projetos-e-estudos.html");
    const allCards = page.locator("#projetos .card");
    const total = await allCards.count();
    expect(total).toBeGreaterThan(3);

    const studyFilter = page.locator('.filters button[data-filter="study"]');
    await studyFilter.click();
    await expect(studyFilter).toHaveAttribute("aria-pressed", "true");
    const studyCount = await allCards.count();
    expect(studyCount).toBeGreaterThan(0);
    expect(studyCount).toBeLessThan(total);

    const allFilter = page.locator('.filters button[data-filter="all"]');
    await allFilter.click();
    await expect(allFilter).toHaveAttribute("aria-pressed", "true");
    await expect(allCards).toHaveCount(total);
  });

  test("opens website showcase from Destaques, persists theme, operates gallery, and advances to technical study", async ({
    page,
  }) => {
    await page.goto("/projetos-e-estudos.html");
    const firstCase = page.locator('.catalog-deck .card a.case-link[href^="#"]').first();
    const href = await firstCase.getAttribute("href");
    expect(href).toMatch(/^#/);
    const id = href?.slice(1) ?? "";
    await firstCase.click();

    const showcase = page.locator(`.website-showcase#${id}`);
    await expect(showcase).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(showcase.locator(".ws-summary dt")).toHaveCount(4);
    await expect(showcase.locator(".ws-summary dd")).toHaveCount(4);
    await expect(showcase.locator(".ws-stats > div")).toHaveCount(4);
    await expect(showcase.locator("details")).toHaveCount(0);
    await expect(showcase.locator(".ws-end button")).toHaveCount(0);

    const externalLinks = showcase.locator('a[target="_blank"]');
    expect(await externalLinks.count()).toBeGreaterThan(0);
    await expect(externalLinks.first()).toHaveAttribute("rel", "noopener noreferrer");

    const themeButton = showcase.locator(".ws-theme-toggle");
    const initialTheme = await showcase.getAttribute("data-theme");
    await themeButton.click();
    const toggledTheme = await showcase.getAttribute("data-theme");
    expect(toggledTheme).not.toBe(initialTheme);
    await page.reload();
    await expect(page.locator(`.website-showcase#${id}`)).toHaveAttribute(
      "data-theme",
      toggledTheme ?? "",
    );

    const steps = showcase.locator(".ws-steps a");
    await expect(steps).toHaveCount(5);
    const stepTarget = await steps.nth(2).getAttribute("href");
    expect(stepTarget).toMatch(/^#/);
    await steps.nth(2).click();
    await expect(showcase).toBeVisible();
    await expect(page.locator(stepTarget ?? "")).toBeInViewport();

    const firstShot = showcase.locator(".ws-shot").first();
    await firstShot.click();
    const dialog = showcase.locator("dialog.ws-gallery");
    await expect(dialog).toBeVisible();
    const counter = dialog.locator(".ws-gallery-count");
    await expect(counter).toHaveText("1 / 7");
    await page.keyboard.press("ArrowRight");
    await expect(counter).toHaveText("2 / 7");
    const zoomButton = dialog.locator("button[aria-pressed]");
    await zoomButton.click();
    await expect(zoomButton).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    const nextStrip = page.locator("a.case-next");
    await expect(nextStrip).toBeVisible();
    const nextHref = await nextStrip.getAttribute("href");
    expect(nextHref).toMatch(/^#/);
    await nextStrip.click();

    const technicalStudy = page.locator(`.case-study#${nextHref?.slice(1)}`);
    await expect(technicalStudy).toBeVisible();
    await expect(technicalStudy.locator(".case-row button, .case-end button")).toHaveCount(0);
    await expect(technicalStudy.locator(".case-overview dt")).toHaveCount(4);
    await expect(technicalStudy.locator(".case-toc a").first()).toHaveAttribute(
      "aria-current",
      "location",
    );

    await technicalStudy.locator('.case-end a[href="#projetos"]').click();
    await expect(page.locator(".catalog-deck .card")).toHaveCount(3);
    await expect(page.locator("a.case-next")).toHaveCount(0);

    const archiveCaseLink = page.locator('.catalog-archive .card a[href^="#"]').first();
    const archiveHref = await archiveCaseLink.getAttribute("href");
    expect(archiveHref).toMatch(/^#/);
    await archiveCaseLink.click();
    await expect(page).toHaveURL(new RegExp(`/projetos-e-estudos\\.html${archiveHref}$`));
    const workDetail = page.locator(`.project-detail#${archiveHref?.slice(1)}`);
    await expect(workDetail).toBeVisible();
    await workDetail.locator('a[href="#projetos"]').first().click();
    await expect(page.locator(".catalog-archive .card").first()).toBeVisible();
  });

  test("opens work case studies directly on projetos-e-estudos.html with keyboard provenance and protected external tabs", async ({
    page,
  }) => {
    await page.goto("/projetos-e-estudos.html#web");
    const detail = page.locator(".project-detail#web");
    await expect(detail).toBeVisible();
    await expect(detail.locator(".case-overview dt")).toHaveCount(4);
    await expect(detail.locator(".case-toc a").first()).toHaveAttribute("aria-current", "location");

    const disclosure = detail.locator("details.provenance").first();
    await disclosure.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(disclosure).toHaveAttribute("open", "");

    await page.goto("/projetos-e-estudos.html#site-web");
    const websiteCase = page.locator(".website-showcase#site-web");
    await expect(websiteCase).toBeVisible();
    await expect(websiteCase.locator(".ws-stats > div")).toHaveCount(4);
    await expect(websiteCase.locator(".ws-stage .ws-shot")).toHaveCount(2);

    const headlineBox = await websiteCase.locator(".ws-headline p").boundingBox();
    const downBox = await websiteCase.locator("[data-ws-down]").boundingBox();
    expect(headlineBox).not.toBeNull();
    expect(downBox).not.toBeNull();
    if (headlineBox && downBox) {
      expect(headlineBox.y + headlineBox.height).toBeLessThanOrEqual(downBox.y);
    }

    await page.emulateMedia({ reducedMotion: "no-preference" });
    const stage = websiteCase.locator("[data-ws-stage]");
    await stage.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 120));
    await expect
      .poll(() =>
        stage.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--a"))),
      )
      .not.toBe(0);

    const breakSky = websiteCase.locator("[data-ws-break-sky]");
    await expect(breakSky).toBeVisible();
    await websiteCase.locator("[data-ws-break]").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 120));
    await expect
      .poll(() =>
        breakSky.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--y"))),
      )
      .not.toBe(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect
      .poll(() =>
        breakSky.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--y"))),
      )
      .toBe(0);

    const link = websiteCase.locator('a[target="_blank"]').first();
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const destination = await link.getAttribute("href");
    const popupPromise = page.waitForEvent("popup");
    await link.click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL(destination ?? "");
    await popup.close();
  });

  test("supports direct website and technical study hash URLs without horizontal overflow", async ({
    page,
  }) => {
    for (const hash of [
      "#workstation",
      "#workstation-projetos",
      "#bot-planner",
      "#web",
      "#site-web",
      "#menu-salgados",
    ]) {
      await page.goto(`/projetos-e-estudos.html${hash}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow, `overflow on ${hash}`).toBe(false);
    }
  });
});
