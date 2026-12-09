import { expect, test } from "@playwright/test";

test.describe("seasonal snow", () => {
  test("falls over the site without blocking navigation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const snow = page.locator(".snowfall canvas");
    await expect(snow).toBeVisible();
    await expect(snow).toHaveCSS("pointer-events", "none");
    await expect
      .poll(() => snow.evaluate((canvas: HTMLCanvasElement) => canvas.width))
      .toBeGreaterThan(0);
    await expect
      .poll(() =>
        snow.evaluate((canvas: HTMLCanvasElement) => {
          const context = canvas.getContext("2d");
          if (!context) return false;
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
          return pixels.some((value, index) => index % 4 === 3 && value > 0);
        }),
      )
      .toBe(true);
    await page.locator("header a.brand").click();
    await expect(page).toHaveURL(/\/index\.html$/);
  });

  test("does not animate for reduced motion", async ({ page }) => {
    await page.goto("/workflow.html");
    await expect(page.locator(".snowfall canvas")).toBeHidden();
  });
});
