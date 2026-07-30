import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push("page:" + String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push("console:" + m.text());
});

await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await page.screenshot({ path: "/workspace/screenshots/flow-01-home.png", fullPage: true });

await page.getByRole("button", { name: /Open briefing/i }).first().click();
await page.waitForTimeout(600);
await page.screenshot({ path: "/workspace/screenshots/flow-02-briefing.png", fullPage: true });

await page.getByRole("button", { name: /Start construction phase planning/i }).click();
await page.waitForTimeout(1000);
await page.screenshot({ path: "/workspace/screenshots/flow-03-phase1.png", fullPage: true });

const hasCanvas = await page.locator("canvas").count();

// Select palette item
const items = page.locator("button");
const count = await items.count();
let clickedPalette = false;
for (let i = 0; i < count; i++) {
  const t = await items.nth(i).innerText().catch(() => "");
  if (/hoarding|toilet|gate|Perimeter/i.test(t) && t.length < 40) {
    await items.nth(i).click();
    clickedPalette = true;
    break;
  }
}

const canvas = page.locator("canvas").first();
if (await canvas.count()) {
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.click(box.x + 100, box.y + 100);
    await page.waitForTimeout(400);
  }
}
await page.screenshot({ path: "/workspace/screenshots/flow-04-placed.png", fullPage: true });

// Complete phase 1
const checkboxes = page.locator('input[type="checkbox"]');
const ncb = await checkboxes.count();
for (let i = 0; i < ncb; i++) {
  await checkboxes.nth(i).check().catch(() => {});
}
const cont = page.getByRole("button", { name: /Continue to RAMS/i });
if (await cont.count()) {
  await cont.click();
  await page.waitForTimeout(600);
}
await page.screenshot({ path: "/workspace/screenshots/flow-05-rams.png", fullPage: true });

// Fill a RAMS if possible
const include = page.locator('input[type="checkbox"]').first();
if (await include.count()) await include.check().catch(() => {});

console.log(JSON.stringify({
  hasCanvas,
  clickedPalette,
  errors,
  title: await page.title(),
  phaseText: (await page.locator("body").innerText()).slice(0, 500),
}, null, 2));

await browser.close();
