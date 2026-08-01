import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

mkdirSync("/workspace/screenshots", { recursive: true });
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});

await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle", timeout: 45000 });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });

await page.getByRole("button", { name: /Open briefing/i }).first().click();
await page.waitForTimeout(500);
await page.getByRole("button", { name: /Enter site/i }).click();
await page.waitForTimeout(1500);

const hasCanvas = (await page.locator("canvas").count()) > 0;
await page.screenshot({ path: "/workspace/screenshots/cad-phase1-v2.png" });

const kit = page.getByRole("button", { name: /kit/i }).first();
if (await kit.count()) {
  await kit.click();
  await page.waitForTimeout(600);
}
await page.screenshot({ path: "/workspace/screenshots/cad-kit-v2.png" });

const timber = page.getByRole("button", { name: /Timber Hoarding/i }).first();
if (await timber.count()) {
  await timber.click();
  const canvas = page.locator("canvas").first();
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.click(box.x + 70, box.y + 70);
    await page.mouse.click(box.x + 200, box.y + 80);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
  }
}

const dim = page.getByRole("button", { name: /^Dimension$/i }).first();
if (await dim.count()) {
  await dim.click();
  const canvas = page.locator("canvas").first();
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.click(box.x + 90, box.y + 150);
    await page.mouse.click(box.x + 200, box.y + 150);
    await page.waitForTimeout(300);
  }
}

await page.getByRole("button", { name: /^Help$/i }).first().click().catch(() => {});
await page.waitForTimeout(300);
await page.screenshot({ path: "/workspace/screenshots/cad-help-v2.png" });
await page.keyboard.press("Escape");

const body = await page.locator("body").innerText();
const hasCadChrome = /Site plan workspace|CAD tool palette|Completeness|Snap/i.test(body);

await page.screenshot({ path: "/workspace/screenshots/cad-desktop-v2.png" });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(400);
await page.screenshot({ path: "/workspace/screenshots/cad-mobile-v2.png" });
const mobileBody = await page.locator("body").innerText();
const hasMobileTabs = /Catalogue|plan|props/i.test(mobileBody);

console.log(JSON.stringify({ hasCanvas, hasCadChrome, hasMobileTabs, errors: errors.slice(0, 15), bodySnippet: body.slice(0, 700) }, null, 2));
await browser.close();
process.exit(errors.length ? 2 : 0);
