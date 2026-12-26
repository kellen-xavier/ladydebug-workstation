import { expect, test } from "@playwright/test";

test.describe("resume and lab pages", () => {
  test("switches CV language between Portuguese and English on Resumo", async ({ page }) => {
    await page.goto("/resumo.html");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    const ptButton = page.locator('.cv-choice[data-lang="pt"]');
    const enButton = page.locator('.cv-choice[data-lang="en"]');
    const download = page.locator("#cv-download");
    const viewer = page.locator("#cv-object");

    await expect(ptButton).toHaveAttribute("aria-pressed", "true");
    await expect(download).toHaveAttribute("href", "./cv-kellen-xavier-pt-br.pdf");
    await expect(viewer).toHaveAttribute("data", "./cv-kellen-xavier-pt-br.pdf");

    await enButton.click();
    await expect(enButton).toHaveAttribute("aria-pressed", "true");
    await expect(ptButton).toHaveAttribute("aria-pressed", "false");
    await expect(download).toHaveAttribute("href", "./cv-kellen-xavier-en.pdf");
    await expect(viewer).toHaveAttribute("data", "./cv-kellen-xavier-en.pdf");
  });

  test("navigates from LadyDebug Lab to Setup, Ferramentas, and Games", async ({ page }) => {
    for (const path of ["setup.html", "ferramentas.html", "games.html"]) {
      await page.goto("/lab.html");
      await expect(page.locator(".lab-grid .mini-window")).toHaveCount(3);
      await page.locator(`.lab-grid a[href="./${path}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
  });
});
