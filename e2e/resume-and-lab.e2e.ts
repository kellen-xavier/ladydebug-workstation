import { expect, test } from "@playwright/test";

test.describe("resume and lab pages", () => {
  test("switches résumé language, updates document state and download target, and downloads PDFs", async ({
    page,
  }) => {
    await page.goto("/resumo.html");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    const ptButton = page.locator('.resume-controls button[lang="pt-BR"]');
    const enButton = page.locator('.resume-controls button[lang="en"]');
    const download = page.locator("#pdf");
    const summaryHeading = page.locator("#sobre");

    await expect(ptButton).toHaveAttribute("aria-pressed", "true");
    await expect(enButton).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    const initialHeading = (await summaryHeading.textContent())?.trim() ?? "";
    const initialHref = await download.getAttribute("href");
    expect(initialHeading.length).toBeGreaterThan(0);
    expect(initialHref).toMatch(/\.pdf$/);

    await enButton.click();
    await expect(enButton).toHaveAttribute("aria-pressed", "true");
    await expect(ptButton).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    const englishHeading = (await summaryHeading.textContent())?.trim() ?? "";
    const englishHref = await download.getAttribute("href");
    expect(englishHeading.length).toBeGreaterThan(0);
    expect(englishHeading).not.toBe(initialHeading);
    expect(englishHref).toMatch(/\.pdf$/);
    expect(englishHref).not.toBe(initialHref);

    const enDownload = page.waitForEvent("download");
    await download.click();
    expect((await enDownload).suggestedFilename()).toMatch(/\.pdf$/);

    await ptButton.click();
    await expect(ptButton).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(download).toHaveAttribute("href", initialHref ?? "");

    const ptDownload = page.waitForEvent("download");
    await download.click();
    expect((await ptDownload).suggestedFilename()).toMatch(/\.pdf$/);
  });

  test("toggles the résumé canvas background between dark and light states", async ({ page }) => {
    await page.goto("/resumo.html");
    const shell = page.locator(".resume-shell");
    const themeButton = page.locator("#theme");

    await expect(themeButton).toHaveAttribute("aria-pressed", "false");
    const darkBg = await shell.evaluate((element) => getComputedStyle(element).backgroundColor);

    await themeButton.click();
    await expect(themeButton).toHaveAttribute("aria-pressed", "true");
    const lightBg = await shell.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(lightBg).not.toBe(darkBg);

    await themeButton.click();
    await expect(themeButton).toHaveAttribute("aria-pressed", "false");
    await expect(shell).toHaveCSS("background-color", darkBg);
  });

  test("keeps shared header/footer landmarks and safe contact links on the résumé page", async ({
    page,
  }) => {
    await page.goto("/resumo.html");
    await expect(page.locator("header.site-header")).toBeVisible();
    await expect(page.locator("footer .footer-note")).toBeVisible();
    await expect(page.locator("footer .social a")).toHaveCount(3);
    await expect(page.locator("footer a.brand")).toHaveCount(0);

    const externalLinks = page.locator('#cv address a[target="_blank"]');
    expect(await externalLinks.count()).toBeGreaterThanOrEqual(2);
    for (const link of await externalLinks.all()) {
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      await expect(link).toHaveAttribute("href", /^https:\/\//);
    }

    await page.locator('#cv address a[href="./index.html"]').click();
    await expect(page).toHaveURL(/\/index\.html$/);
  });

  test("navigates between LadyDebug Lab and its subpages", async ({ page }) => {
    for (const path of ["setup.html", "ferramentas.html", "games.html"]) {
      await page.goto("/lab.html");
      await expect(page.locator(".lab-grid .mini-window")).toHaveCount(3);
      await page.locator(`.lab-grid a[href="./${path}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

      const backToLab = page.locator('a.back-link[href="./lab.html"]');
      if (await backToLab.count()) {
        await backToLab.click();
        await expect(page).toHaveURL(/\/lab\.html$/);
      }
    }
  });
});
