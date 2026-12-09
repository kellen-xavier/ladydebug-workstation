import { describe, expect, test } from "bun:test";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generatePages } from "../scripts/generate-pages";
import { pageFile, pages } from "../src/pages";

describe("site pages", () => {
  test("registers unique slugs with the home page at the root", () => {
    const slugs = pages.map((page) => page.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const home = pages.find((page) => page.path === "/");
    expect(home?.slug).toBe("index");
    expect(pages.every((page) => page.title && page.description)).toBe(true);
  });

  test("generates an HTML entry and client script for every registered page", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ladydebug-pages-"));
    try {
      const files = await generatePages(dir, "../src");
      expect(files).toHaveLength(pages.length);
      for (const page of pages) {
        const html = await Bun.file(join(dir, pageFile(page))).text();
        expect(html).toContain(`<script type="module" src="./${page.slug}.entry.tsx">`);
        expect(html).toContain('<div id="root">');
        expect(html).toContain(`<title>${page.title.replace(/&/g, "&amp;")}</title>`);

        const entry = await Bun.file(join(dir, `${page.slug}.entry.tsx`)).text();
        expect(entry).toContain(`../src/components/${page.componentName}`);
        expect(entry).toContain("createRoot");
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("writes publishable HTML pages with split bundles and optimized assets at the dist root", async () => {
    const root = new URL("../", import.meta.url);
    const distDir = new URL("dist/", root);
    const build = Bun.spawn(["bun", "scripts/build.ts"], {
      cwd: root.pathname,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(await build.exited).toBe(0);

    const entryScripts = new Set<string>();
    for (const page of pages) {
      const htmlFile = Bun.file(new URL(pageFile(page), distDir));
      expect(await htmlFile.exists()).toBe(true);
      const html = await htmlFile.text();
      const script = html.match(/<script[^>]*src="([^"]+)"/)?.[1];
      const stylesheet = html.match(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/)?.[1];
      expect(script?.startsWith("./")).toBe(true);
      expect(stylesheet?.startsWith("./")).toBe(true);
      if (script) {
        entryScripts.add(script.slice(2));
        expect(await Bun.file(new URL(script.slice(2), distDir)).exists()).toBe(true);
      }
      if (stylesheet) {
        expect(await Bun.file(new URL(stylesheet.slice(2), distDir)).exists()).toBe(true);
      }
    }

    const entries = await readdir(distDir);
    const jsFiles = entries.filter((file) => file.endsWith(".js"));
    const sharedChunks = jsFiles.filter((file) => !entryScripts.has(file));
    expect(sharedChunks.length).toBeGreaterThan(0);

    let totalJsBytes = 0;
    for (const file of jsFiles) {
      totalJsBytes += (await stat(new URL(file, distDir))).size;
    }
    expect(totalJsBytes).toBeLessThan(1_500_000);

    const imageFiles = entries.filter((file) => /\.(png|webp|jpe?g|avif)$/i.test(file));
    expect(imageFiles.length).toBeGreaterThan(0);
    for (const file of imageFiles) {
      const { size } = await stat(new URL(file, distDir));
      expect(size).toBeLessThan(300_000);
    }
  });
});
