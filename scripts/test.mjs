import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4183, strictPort: true },
});
const origin = "http://127.0.0.1:4183";
const base = origin + (process.env.BASE_PATH || "/");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [],
    links = new Set();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(base);
  const roots = await page
    .locator(".languages a")
    .evaluateAll((as) => as.map((a) => a.href));
  assert.equal(roots.length, 3);
  assert.deepEqual(roots, [base, base + "en/", base + "ko/"]);
  const visited = new Map();
  for (const root of roots) {
    await page.goto(root);
    const items = await page
      .locator(".row")
      .evaluateAll((as) => as.map((a) => a.href));
    assert.equal(items.length, 4);
    for (const url of [root, ...items]) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url);
      const ids = await page.evaluate(async () => {
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
        await document.fonts.ready;
        return [...document.querySelectorAll("[id]")].map((el) => el.id);
      });
      visited.set(url, ids);
      assert.deepEqual(
        await page
          .locator(".languages a")
          .evaluateAll((as) => as.map((a) => a.href)),
        roots.map((r) => r + url.slice(root.length)),
      );
      {
        const axe = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        for (const v of axe.violations)
          errors.push([url, v.id, v.nodes[0].target]);
      }
      assert.equal(await page.locator("h1").count(), 1);
      assert.equal(await page.locator("link[hreflang]").count(), 4);
      for (const a of await page
        .locator("a")
        .evaluateAll((as) => as.map((a) => a.href)))
        links.add(a);
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          url + " " + width,
        );
        if (process.env.CAPTURE && url === base)
          await page.screenshot({
            path: "/tmp/k" + width + ".png",
            fullPage: true,
          });
      }
    }
    await page.locator("article .btn").click();
    assert.equal(
      await page.locator("select").inputValue(),
      "byeolsan-mulberry",
    );
    await page.locator("#toggle").click();
    await page.locator('nav a[href$="#products"]').click();
    assert.equal(await page.locator("nav").isVisible(), false);
  }
  for (const a of links) {
    const u = new URL(a);
    const ids = visited.get(u.origin + u.pathname);
    assert.ok(ids && (!u.hash || ids.includes(u.hash.slice(1))), a);
  }
  await page.goto(base);
  if (!(await page.locator("form").getAttribute("data-email"))) {
    for (const field of await page.locator("input,textarea").all())
      await field.fill("buyer@example.com");
    const download = page.waitForEvent("download");
    await page.locator("form button").click();
    assert.ok(
      fs
        .readFileSync(await (await download).path(), "utf8")
        .includes("buyer@example.com"),
    );
  }
  assert.equal(visited.size, 15);
  assert.deepEqual(errors, []);
  console.log(
    visited.size,
    "pages x 4 widths,",
    links.size,
    "links, 3 mobile menu and inquiry flows passed",
  );
} finally {
  await browser.close();
  await server.close();
}
