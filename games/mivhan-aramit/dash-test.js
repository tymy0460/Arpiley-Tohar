// node dash-test.js – הלוח מול חיבור Drive מדומה.
const { chromium } = require("playwright"), assert = require("assert");
(async () => {
  const csv = 'זמן,מזהה,שם,נענו,נכונות,ציון,סיים,טעויות\r\n1,aaa,"<b>דוד</b>",30,27,90,כן,"דילמא, מתיבי"\r\n1,bbb,משה,30,28,93,כן,דילמא\r\n1,ccc,אהרן,17,15,,,\r\n';
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 390, height: 800 } }), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(content => window.claude = { use: async () => ({
    callTool: async () => ({ payload: { files: [{ id: "x", viewUrl: "https://docs.google.com/x" }] } }),
    watchTool: (s, t, i, h) => h({ type: "data", result: { payload: { content } } }), invalidate: async () => { } }) }, Buffer.from("\uFEFF" + csv).toString("base64"));
  await page.route("https://dash.test/", r => r.fulfill({ contentType: "text/html", body: require("fs").readFileSync(__dirname + "/dashboard.html") }));
  await page.goto("https://dash.test/"); await page.waitForSelector(".row");
  assert.deepEqual(await page.locator(".row span").allTextContents(), ["1משה", "2<b>דוד</b>", "–אהרן"]);
  assert.deepEqual(await page.locator(".stats b").allTextContents(), ["3", "2", "92"]);
  assert((await page.textContent(".box")).includes("״דילמא״ (2)"));
  assert.deepEqual(errors, []); await b.close(); console.log("dashboard passed");
})().catch(e => { console.error(e); process.exit(1); });
