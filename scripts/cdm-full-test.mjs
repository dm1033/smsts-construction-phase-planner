import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push("page:" + String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push("console:" + m.text());
});

await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
// clear localStorage to avoid stale state
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });

await page.getByRole("button", { name: /Open briefing/i }).first().click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: /Start construction phase planning/i }).click();
await page.waitForTimeout(800);

// Place establishment kit
await page.getByRole("button", { name: /Place establishment starter kit/i }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: "/workspace/screenshots/flow-kit-placed.png", fullPage: false });

const placedBadge = await page.getByText(/\d+ placed/).first().innerText();

// Confirm phase 1
const cbs = page.locator('input[type="checkbox"]');
await cbs.last().check();
await page.getByRole("button", { name: /Continue to RAMS/i }).click();
await page.waitForTimeout(500);

// Include first 4 hazards
const includes = page.getByText("Include");
// check checkboxes next to Include - use parent labels
const hazChecks = page.locator('label:has-text("Include") input[type="checkbox"]');
const n = await hazChecks.count();
for (let i = 0; i < Math.min(4, n); i++) {
  await hazChecks.nth(i).check();
  await page.waitForTimeout(100);
}
// Fill first expanded RAMS fields a bit
const textareas = page.locator("textarea");
const taCount = await textareas.count();
for (let i = 0; i < Math.min(8, taCount); i++) {
  await textareas.nth(i).fill(
    "Engineering control with Temporary Works designed under BS 5975 CAT 2. Hierarchy applied. Residual risk monitored by shift inspection and TWC permit to load. SFARP given site constraints and Reg 22.",
  );
}
// TW register
const tw = page.locator('label:has-text("TW Register") input, label:has-text("Temporary Works") input').first();
// find checkbox for TW
const allCb = page.locator('input[type="checkbox"]');
const ac = await allCb.count();
for (let i = 0; i < ac; i++) {
  const lab = await allCb.nth(i).evaluate((el) => el.closest("label")?.innerText || "");
  if (/TW Register|Temporary Works Register|RAMS are proportionate/i.test(lab)) {
    await allCb.nth(i).check();
  }
}
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Continue to Layout/i }).click();
await page.waitForTimeout(600);
await page.getByRole("button", { name: /Place main works/i }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "/workspace/screenshots/flow-layout.png", fullPage: false });

// complete phase 3
const allCb2 = page.locator('input[type="checkbox"]');
const ac2 = await allCb2.count();
for (let i = 0; i < ac2; i++) {
  const lab = await allCb2.nth(i).evaluate((el) => el.closest("label")?.innerText || "");
  if (/sufficiently developed/i.test(lab)) await allCb2.nth(i).check();
}
await page.getByRole("button", { name: /Continue to Emergency/i }).click();
await page.waitForTimeout(700);
await page.screenshot({ path: "/workspace/screenshots/flow-emergency.png", fullPage: false });

// fill emergency
const tas = page.locator("textarea");
const tc = await tas.count();
for (let i = 0; i < tc; i++) {
  await tas.nth(i).fill(
    "Evacuate, raise alarm, secure perimeter, call emergency services if needed, TWC inspect, update CPP and layout. Reg 30/31/32 residual risk accepted with monitoring and re-brief.",
  );
}
await page.getByRole("button", { name: /Submit plan for scoring/i }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: "/workspace/screenshots/flow-report.png", fullPage: true });

const body = await page.locator("body").innerText();
const scoreMatch = body.match(/(\d+(?:\.\d+)?)%/);

console.log(JSON.stringify({
  placedBadge,
  errors,
  scoreLine: scoreMatch?.[0],
  hasPass: /PASS|FAIL|Pass|Not yet/i.test(body),
  title: await page.title(),
  reportSnippet: body.slice(0, 600),
}, null, 2));

// mobile
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await page.screenshot({ path: "/workspace/screenshots/flow-mobile.png", fullPage: true });

await browser.close();
