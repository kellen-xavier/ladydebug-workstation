import { expect, test } from "@playwright/test";

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("presents the four main sections in order with Hero actions and color portrait", async ({
    page,
  }) => {
    const sections = page.locator("main > section");
    await expect(sections).toHaveCount(4);
    await expect(sections.nth(0)).toHaveAttribute("id", "inicio");
    await expect(sections.nth(1)).toHaveAttribute("id", "projetos");
    await expect(sections.nth(2)).toHaveAttribute("id", "focus-area");
    await expect(sections.nth(3)).toHaveAttribute("id", "sobre");

    const heroPhoto = page.locator(".hero .hero-portrait img");
    await expect(heroPhoto).toBeVisible();
    await expect(heroPhoto).toHaveJSProperty("complete", true);
    await expect
      .poll(() => heroPhoto.evaluate((element: HTMLImageElement) => element.naturalWidth))
      .toBeGreaterThan(0);
    await expect(heroPhoto).toHaveCSS("filter", "none");

    await page.locator('.hero .actions a[href="./projetos-e-estudos.html"]').click();
    await expect(page).toHaveURL(/\/projetos-e-estudos\.html$/);

    await page.goto("/");
    await page.locator('.hero .actions a[href="./contato.html"]').click();
    await expect(page).toHaveURL(/\/contato\.html$/);
  });

  test("presents the Focus Area accordion and opens Workflow and Work cases", async ({ page }) => {
    const focus = page.locator("#focus-area");
    const items = focus.locator("details.focus-item");
    await expect(items).toHaveCount(3);

    const first = items.first();
    await expect(first).not.toHaveAttribute("open", "");
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
    await expect(first.locator("p")).toBeVisible();

    await focus.locator('a[href="./workflow.html"]').click();
    await expect(page).toHaveURL(/\/workflow\.html$/);

    await page.goto("/");
    await page.locator('#focus-area a[href="./projetos-e-estudos.html"]').click();
    await expect(page).toHaveURL(/\/projetos-e-estudos\.html$/);
  });

  test("presents the about card with story beside the color portrait and opens career", async ({
    page,
  }) => {
    const about = page.locator("#sobre");
    const card = about.locator(".about-card");
    const story = card.locator(".about-story");
    const portrait = card.locator(".about-portrait");
    await expect(card).toBeVisible();
    await expect(story).toBeVisible();
    await expect(portrait).toBeVisible();

    const storyBox = await story.boundingBox();
    const portraitBox = await portrait.boundingBox();
    expect(storyBox).not.toBeNull();
    expect(portraitBox).not.toBeNull();
    if (storyBox && portraitBox && (page.viewportSize()?.width ?? 0) > 740) {
      expect(storyBox.x + storyBox.width).toBeLessThan(portraitBox.x);
    }
    if (storyBox && portraitBox && (page.viewportSize()?.width ?? 0) <= 740) {
      expect(storyBox.y + storyBox.height).toBeLessThan(portraitBox.y);
    }

    await about.locator('a[href="./trajetoria.html"]').click();
    await expect(page).toHaveURL(/\/trajetoria\.html$/);
  });

  test("keeps the portrait colored and fades its block into view", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.reload();
    const portrait = page.locator("#sobre .about-portrait");
    const image = portrait.locator("img");
    await expect(image).toHaveJSProperty("complete", true);
    await expect
      .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
      .toBeGreaterThan(0);
    await expect(image).toHaveCSS("filter", "none");
    await page.waitForTimeout(750);
    expect(await portrait.evaluate((element) => element.getAnimations().length)).toBe(0);
    await expect(portrait).toHaveCSS("opacity", "0.65");
    await portrait.scrollIntoViewIfNeeded();
    await expect
      .poll(() => portrait.evaluate((element) => element.getAnimations().length))
      .toBeGreaterThan(0);
    await expect(portrait).toHaveCSS("opacity", "1");
    const canHover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
    if (canHover) {
      await portrait.hover();
      await expect(image).toHaveCSS("filter", "brightness(1.1) saturate(1.12)");
    }
  });

  test("shows the portrait immediately when reduced motion is requested", async ({ page }) => {
    const portrait = page.locator("#sobre .about-portrait");
    await portrait.scrollIntoViewIfNeeded();
    await expect(portrait).toHaveCSS("opacity", "1");
    await expect(portrait.locator("img")).toHaveCSS("filter", "none");
    await expect(portrait.locator("img")).toHaveCSS("opacity", "1");
    await page.waitForTimeout(100);
    expect(await portrait.evaluate((element) => element.getAnimations().length)).toBe(0);
  });

  test("bursts sparks on project cards and respects reduced motion", async ({ page }) => {
    const card = page.locator("#projetos .card").first();
    const sparks = card.locator(".click-spark-layer canvas");
    await expect(sparks).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await card.locator("h3").click();
    await expect(sparks).toHaveCount(1);
    await expect
      .poll(() =>
        sparks.evaluate((canvas: HTMLCanvasElement) => {
          const pixels = canvas
            .getContext("2d")
            ?.getImageData(0, 0, canvas.width, canvas.height).data;
          return pixels ? pixels.some((channel, index) => index % 4 === 3 && channel > 0) : false;
        }),
      )
      .toBe(true);
    await expect(sparks).toHaveCount(0, { timeout: 2000 });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await card.locator("h3").click();
    await expect(sparks).toHaveCount(0);
  });

  test("renders three project cards with visual artwork and hover reveal in one row on wide screens", async ({
    page,
  }) => {
    const cards = page.locator("#projetos .deck .card");
    await expect(cards).toHaveCount(3);
    await expect(cards.nth(0).locator(".project-art img")).toBeVisible();
    await expect(cards.nth(1).locator(".project-art svg")).toBeVisible();
    await expect(cards.nth(2).locator(".project-art svg")).toBeVisible();

    const canHover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
    if (canHover) {
      const deskImg = cards.nth(0).locator(".project-art img");
      await expect(deskImg).not.toHaveCSS("filter", "none");
      await cards.nth(0).hover();
      await expect(deskImg).toHaveCSS("filter", "none");
    }

    if ((page.viewportSize()?.width ?? 0) >= 1100) {
      const boxes = await cards.evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect();
          return { x: box.x, y: box.y, width: box.width };
        }),
      );
      expect(boxes[0]?.x).toBeLessThan(boxes[1]?.x ?? 0);
      expect(boxes[1]?.x).toBeLessThan(boxes[2]?.x ?? 0);
      expect(boxes[0]?.y).toBeCloseTo(boxes[1]?.y ?? 0, 0);
      expect(boxes[1]?.y).toBeCloseTo(boxes[2]?.y ?? 0, 0);
    }
  });

  test("uses soft proximity scroll-snap on desktop and natural scroll on mobile", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const snapType = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollSnapType,
    );
    const width = page.viewportSize()?.width ?? 0;
    const height = page.viewportSize()?.height ?? 0;
    if (width >= 960 && height >= 700) {
      expect(snapType).toMatch(/^y(\s+proximity)?$/);
    } else {
      expect(snapType).toBe("none");
    }
  });
});
