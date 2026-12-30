import { expect, test } from "@playwright/test";
import { mainNavigation, openMenu } from "./support/site";

test.describe("primary navigation", () => {
  test("keeps the primary header and reading progress bar at the top while scrolling", async ({
    page,
  }) => {
    await page.goto("/");
    const header = page.locator("header");
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(600);
    await expect(header).toBeInViewport();
    await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
    const progressWidth = await page
      .locator(".reading-progress")
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).width));
    expect(progressWidth).toBeGreaterThan(0);
  });

  test("opens navigation from the sticky header on compact screens", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 640);
    await page.goto("/");
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: "instant" }));
    const toggle = page.locator("header .menu-toggle");
    await expect(toggle).toBeInViewport();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(mainNavigation(page).getByRole("link", { name: "Projetos" })).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await mainNavigation(page).locator('a[href="./projetos-e-estudos.html"]').click();
    await expect(page).toHaveURL(/\/projetos-e-estudos\.html$/);
  });

  test("shows a vector blog icon in the footer that adapts to light and dark colors", async ({
    page,
  }) => {
    await page.goto("/");
    const blog = page.locator('footer .social a[aria-label="Blog"]');
    const icon = blog.locator(".social-blog-icon");
    await expect(icon).toBeVisible();
    const githubIcon = page.locator('footer .social a[aria-label="GitHub"] svg');
    const blogSize = await icon.boundingBox();
    const githubSize = await githubIcon.boundingBox();
    expect(blogSize?.width).toBe(githubSize?.width);
    expect(blogSize?.height).toBe(githubSize?.height);
    const mask = await icon.evaluate((element) => getComputedStyle(element).maskImage);
    const asset = mask.match(/url\("?([^")]+)"?\)/)?.[1];
    expect(asset).toBeTruthy();
    if (asset) {
      const url = new URL(asset, page.url());
      expect(url.pathname).toMatch(/\.svg$/);
      const response = await page.request.get(url.href);
      expect(response.ok()).toBe(true);
      expect(await response.text()).toContain("currentColor");
    }
    const normal = await icon.evaluate((element) => getComputedStyle(element).backgroundColor);
    await blog.scrollIntoViewIfNeeded();
    await expect(page.locator(".back-to-top")).toBeVisible();
    const hitInsideBlog = await blog.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return Boolean(top && element.contains(top));
    });
    expect(hitInsideBlog).toBe(true);
    await blog.hover();
    await expect
      .poll(() => icon.evaluate((element) => getComputedStyle(element).backgroundColor))
      .not.toBe(normal);
    await blog.evaluate((element) => {
      element.style.color = "rgb(255, 255, 255)";
    });
    await expect(icon).toHaveCSS("background-color", "rgb(255, 255, 255)");
  });

  test("returns to the start of the home page through the header brand link", async ({ page }) => {
    for (const [source, link] of [
      ["/projetos-e-estudos.html", "header a.brand"],
      ["/index.html#sobre", "header a.brand"],
      ["/resumo.html", "header a.brand"],
    ] as const) {
      await page.goto(source);
      await page.locator(link).click();
      await expect(page).toHaveURL(/\/index\.html$/);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    }
    await expect(page.locator("footer a.brand")).toHaveCount(0);
  });

  test("opens Resumo and Projetos directly from the primary navigation", async ({ page }) => {
    for (const path of ["resumo.html", "projetos-e-estudos.html"]) {
      await page.goto("/");
      await openMenu(page);
      await mainNavigation(page).locator(`a[href="./${path}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
  });

  test("opens the LadyDebug Lab dialog and lets visitors enter or stay on the portfolio", async ({
    page,
  }) => {
    await page.goto("/");
    await openMenu(page);
    const trigger = mainNavigation(page).getByRole("button", { name: /LadyDebug Lab/ });
    const dialog = page.locator("dialog.lab-dialog");

    await expect(dialog).toBeHidden();
    await trigger.click();
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "Continuar no portfólio" }).click();
    await expect(dialog).toBeHidden();

    await openMenu(page);
    await trigger.click();
    await expect(dialog).toBeVisible();
    await dialog.locator('a[href="./lab.html"]').click();
    await expect(page).toHaveURL(/\/lab\.html$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("marks only the open page as current in the primary navigation", async ({ page }) => {
    await page.goto("/");
    await openMenu(page);
    const nav = mainNavigation(page);
    await expect(nav.locator('a[href="./index.html"]')).toHaveAttribute("aria-current", "page");
    await expect(nav.locator('a[aria-current="page"]')).toHaveCount(1);

    await page.goto("/resumo.html");
    await openMenu(page);
    await expect(nav.locator('a[href="./resumo.html"]')).toHaveAttribute("aria-current", "page");
    await expect(nav.locator('a[aria-current="page"]')).toHaveCount(1);

    await page.goto("/projetos-e-estudos.html");
    await openMenu(page);
    await expect(nav.locator('a[href="./projetos-e-estudos.html"]')).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(nav.locator('a[aria-current="page"]')).toHaveCount(1);

    await page.goto("/lab.html");
    await openMenu(page);
    await expect(nav.getByRole("button", { name: /LadyDebug Lab/ })).toHaveClass(/is-active/);
  });

  test("returns to the top after scrolling", async ({ page }) => {
    await page.goto("/");
    const backToTop = page.getByRole("button", { name: "Voltar ao topo" });
    await expect(backToTop).toHaveCount(0);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(backToTop).toBeVisible();
    await backToTop.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});
