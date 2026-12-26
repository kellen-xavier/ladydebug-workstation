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

  test("opens standardized project case study, navigates chapters and demo, and advances via next strip", async ({
    page,
  }) => {
    await page.goto("/projetos-e-estudos.html");
    const firstCase = page.locator('.catalog-deck .card a.case-link[href^="#"]').first();
    const href = await firstCase.getAttribute("href");
    expect(href).toMatch(/^#/);
    const id = href?.slice(1) ?? "";
    await firstCase.click();

    const detail = page.locator(`.project-detail#${id}`);
    await expect(detail).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(detail.locator(".case-row button")).toBeVisible();
    await expect(detail.locator(".case-overview dt")).toHaveCount(4);
    await expect(detail.locator(".case-overview dd")).toHaveCount(4);
    await expect(detail.locator(".case-metrics > div")).toHaveCount(4);
    await expect(detail.locator(".case-end .case-actions button")).toBeVisible();

    const externalLinks = detail.locator('a[target="_blank"]');
    expect(await externalLinks.count()).toBeGreaterThan(0);
    await expect(externalLinks.first()).toHaveAttribute("rel", "noopener noreferrer");

    const tocLinks = detail.locator(".case-toc a");
    const tocCount = await tocLinks.count();
    expect(tocCount).toBeGreaterThanOrEqual(3);
    await expect(detail.locator(".case-article > section")).toHaveCount(tocCount);
    await expect(tocLinks.first()).toHaveAttribute("aria-current", "location");

    await tocLinks.nth(1).click();
    await expect(detail).toBeVisible();
    const secondTarget = await tocLinks.nth(1).getAttribute("href");
    expect(secondTarget).toMatch(/^#/);
    await expect(page.locator(secondTarget ?? "")).toBeInViewport();

    const demoTrigger = detail.locator(".case-demo a");
    if ((await demoTrigger.count()) > 0) {
      const demoDetails = detail.locator(".case-demo details");
      await expect(demoDetails).not.toHaveAttribute("open", "");
      await demoTrigger.click();
      await expect(demoDetails).toHaveAttribute("open", "");
      await demoDetails.locator("summary").click();
      await expect(demoDetails).not.toHaveAttribute("open", "");
      await demoTrigger.click();
      await expect(demoDetails).toHaveAttribute("open", "");
    }

    const nextStrip = page.locator("a.case-next");
    await expect(nextStrip).toBeVisible();
    const nextHref = await nextStrip.getAttribute("href");
    expect(nextHref).toMatch(/^#/);
    await nextStrip.click();
    await expect(page.locator(`.project-detail#${nextHref?.slice(1)}`)).toBeVisible();

    await page.locator('.project-detail:visible .case-end a[href="#projetos"]').click();
    await expect(page.locator(".catalog-deck .card")).toHaveCount(3);
    await expect(page.locator("a.case-next")).toHaveCount(0);

    const workLink = page.locator('.catalog-archive .card a[href^="./pratica.html#"]').first();
    const workHref = await workLink.getAttribute("href");
    expect(workHref).toBeTruthy();
    await workLink.click();
    await expect(page).toHaveURL(/\/pratica\.html#.+$/);
  });

  test("supports direct project, chapter, and anchor demo hash URLs without horizontal overflow", async ({
    page,
  }) => {
    await page.goto("/projetos-e-estudos.html#bot-planner");
    await expect(page.locator(".project-detail#bot-planner")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);

    await page.goto("/projetos-e-estudos.html#ancora");
    await expect(page.locator(".project-detail#workstation")).toBeVisible();
    await expect(page.locator("#ancora")).toHaveAttribute("open", "");
  });
});
