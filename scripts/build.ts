import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { generatePages } from "./generate-pages";
import markdownText from "./markdown-text";

const root = new URL("../", import.meta.url);
const outdir = fileURLToPath(new URL("dist/", root));
const generated = fileURLToPath(new URL(".generated/", root));

await rm(outdir, { recursive: true, force: true });
const entrypoints = await generatePages(generated, "../src");

const result = await Bun.build({
  entrypoints,
  outdir,
  root: generated,
  target: "browser",
  minify: true,
  splitting: true,
  publicPath: "./",
  plugins: [markdownText],
});

if (!result.success) throw new AggregateError(result.logs, "Production build failed");

const requiredStaticFiles: [from: string, to: string][] = [
  ["src/assets/fonts/OFL.txt", "dist/OFL.txt"],
];
const optionalStaticFiles: [from: string, to: string][] = [
  ["src/assets/cv-kellen-xavier-pt-br.pdf", "dist/cv-kellen-xavier-pt-br.pdf"],
  ["src/assets/cv-kellen-xavier-en.pdf", "dist/cv-kellen-xavier-en.pdf"],
];
for (const [from, to] of requiredStaticFiles) {
  const source = Bun.file(new URL(from, root));
  if (!(await source.exists())) throw new Error(`Missing static file: ${from}`);
  await Bun.write(new URL(to, root), source);
}
for (const [from, to] of optionalStaticFiles) {
  const source = Bun.file(new URL(from, root));
  if (await source.exists()) {
    await Bun.write(new URL(to, root), source);
  } else {
    console.warn(`Optional static file not found (skipped): ${from}`);
  }
}

console.log(`Built ${result.outputs.length} files in dist/`);
