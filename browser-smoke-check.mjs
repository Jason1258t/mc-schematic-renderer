import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const executablePath =
  process.env.CHROME_BIN ||
  (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome");
const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
let browser;
try {
  await server.listen();
  const addr = server.httpServer.address();
  browser = await chromium.launch({ executablePath, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport: { width: 900, height: 650 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.fixtureErrors = [];
    window.addEventListener("error", (e) => window.fixtureErrors.push(e.message));
  });
  await page.goto(`http://127.0.0.1:${addr.port}/browser-smoke.html`);
  await page.getByText("3 блоков · 14 граней", { exact: true }).waitFor({ timeout: 12_000 });
  const dimensions = await page.locator("canvas").evaluate((el) => ({ width: el.width, height: el.height }));
  assert.ok(dimensions.width >= 500 && dimensions.height >= 200, "WebGL renderer should size a real canvas");
  await page.evaluate(() => window.setLayer(0));
  await page.getByText("2 блоков · 10 граней", { exact: true }).waitFor({ timeout: 12_000 });
  await page.evaluate(() => window.clearView());
  assert.equal(await page.locator("canvas").count(), 0, "renderer should remove canvas on unmount");
  assert.equal(await page.locator("body").getAttribute("data-error"), null);
  assert.deepEqual(errors, []);
  assert.deepEqual(await page.evaluate(() => window.fixtureErrors), []);
  console.log("Chromium/WebGL fixture: full view, layer slice, and unmount verified.");
} finally {
  await browser?.close();
  await server.close();
}
