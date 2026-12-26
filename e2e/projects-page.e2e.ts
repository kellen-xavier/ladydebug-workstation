import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const projectCount = [
  ...readFileSync(new URL("../src/content/projetos.md", import.meta.url), "utf8").matchAll(
    /^##\s+.+$/gm,
  ),
].length;

test.describe("projects and studies page", () => {
  test("opens from the home preview, filters by category, and opens project details", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator('#projetos .section-head a[href="./projetos-e-estudos.html"]').click();

    await expect(page).toHaveURL(/\/projetos-e-estudos\.html$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator(".projects-page-intro")).toBeVisible();
    await expect(page.locator("#projetos .card")).toHaveCount(projectCount);
    await expect(page.locator("#projetos .card h2")).toHaveCount(projectCount);
    await expect(page.locator("#projetos .mini-window")).toHaveCount(projectCount);

    await page.locator('.filters button[data-filter="quality"]').click();
    await expect(page.locator('.filters button[data-filter="quality"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("#projetos .card")).toHaveCount(1);

    await page.locator('.filters button[data-filter="all"]').click();
    await expect(page.locator("#projetos .card")).toHaveCount(projectCount);

    const firstCase = page.locator("#projetos .card a.case-link").first();
    const href = await firstCase.getAttribute("href");
    expect(href).toMatch(/^#/);
    const id = href?.slice(1) ?? "";
    await firstCase.click();

    const detail = page.locator(`.project-detail#${id}`);
    await expect(detail).toBeVisible();
    await expect(detail.locator("a[target='_blank']").first()).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    const nextHref = await detail.locator(".detail-nav a").last().getAttribute("href");
    expect(nextHref).toMatch(/^#/);
    await detail.locator(".detail-nav a").last().click();
    await expect(page.locator(`.project-detail#${nextHref?.slice(1)}`)).toBeVisible();

    await page.locator('.project-detail:visible a[href="#projetos"]').first().click();
    await expect(page.locator("#projetos .card")).toHaveCount(projectCount);
  });

  test("links directly to the work cases page and supports direct project hash URLs", async ({
    page,
  }) => {
    await page.goto("/projetos-e-estudos.html#bot-planner");
    await expect(page.locator(".project-detail#bot-planner")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bot Planner");

    await page.goto("/projetos-e-estudos.html");
    await page.locator('a[href="./pratica.html"]').click();
    await expect(page).toHaveURL(/\/pratica\.html$/);
  });
});
