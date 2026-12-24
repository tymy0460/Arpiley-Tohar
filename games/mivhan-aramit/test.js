// node test.js  – משחק שלם בדפדפן, ובדיקת הסקריפט של הגיליון.
const { chromium } = require("playwright"), fs = require("fs"), vm = require("vm"), assert = require("assert");
const rows = [["זמן", "מזהה", "שם", "נענו", "נכונות", "ציון", "סיים", "טעויות"]];
const sheet = { getDataRange: () => ({ getValues: () => rows.map(r => r.slice()) }), appendRow: r => rows.push(r), getRange: a => ({ setValues: v => rows[a - 1] = v[0] }) };
const gs = vm.createContext({ LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) }, SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [sheet] }) }, ContentService: { MimeType: {}, createTextOutput: t => ({ setMimeType: () => t }) } });
vm.runInContext(fs.readFileSync(__dirname + "/scores.gs", "utf8"), gs);
const post = body => JSON.parse(gs.doPost({ postData: { contents: body } }));
const wordsCtx = vm.createContext({}); const WORDS = vm.runInContext(fs.readFileSync(__dirname + "/words.js", "utf8") + ";WORDS", wordsCtx);

(async () => {
  assert.equal(WORDS.length, 30); assert.equal(new Set(WORDS.map(w => w[1])).size, 30);
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 390, height: 780 } }), errors = [];
  page.on("pageerror", e => errors.push(e.message)); page.on("console", m => m.type() === "error" && !/ERR_FAILED|Failed to load/.test(m.text()) && errors.push(m.text()));
  let offline = false;
  await page.route("https://scores.test/**", r => offline ? r.abort() : r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(post(r.request().postData())) }));
  await page.route("https://game.test/", r => r.fulfill({ contentType: "text/html", body: fs.readFileSync(__dirname + "/index.html") }));
  await page.addInitScript(() => window.TEST_ENDPOINT = "https://scores.test/exec");
  await page.goto("https://game.test/");
  await page.click(".big-btn"); assert(await page.isVisible("#join"), "empty name must not start");
  await page.fill("#name", "=יוסף כהן"); await page.click(".big-btn");
  const shot = async n => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  for (let i = 0; i < 30; i++) {
    await page.waitForSelector(".ans button[data-w]:not([disabled])");
    const q = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("mivhan-aramit-v1")); return s.q[s.got.length]; });
    assert.equal(q.o.length, 4); assert(q.o.filter(o => WORDS[o][2] === "k").length <= 1, "close meanings offered together");
    const wrong = i === 2 || i === 17, pick = wrong ? q.o.find(o => o !== q.w) : q.w;
    if (i === 0) await shot("g1");
    await page.click(`.ans button[data-w="${pick}"]`);
    assert(await page.locator(".ans button.good").count() === 1);
    if (i === 0) { await page.waitForTimeout(450); await shot("g2"); }
    if (wrong) { await page.waitForSelector(".next"); if (i === 2) await shot("g3"); await page.click(".next"); }
    if (i === 7) { await page.waitForSelector(".ans button[data-w]:not([disabled])"); }
    if (i === 27) offline = true;
    if ((i + 1) % 5 === 0 && i < 29) { await page.waitForSelector(".mile"); if (i === 4) { await page.waitForTimeout(300); await shot("g4"); } await page.click(".big-btn"); }
  }
  await page.waitForSelector(".finish");
  assert.equal(await page.textContent(".exits"), "✔ בלי יציאות מהמשחק");
  await page.evaluate(() => dispatchEvent(new Event("pagehide"))); assert(await page.isVisible(".finish"), "a finished score stays");
  await page.waitForTimeout(1600);
  assert.equal(await page.textContent("#num"), "100");
  assert(/מנסה שוב/.test(await page.textContent("#send")), "offline is reported");
  await page.click("#other"); assert(await page.isVisible(".finish"), "cannot drop an unsent score");
  offline = false; await page.waitForFunction(() => document.querySelector("#send").textContent.includes("נשלח למורה"), null, { timeout: 25000 });
  await shot("g5");
  assert.equal(rows.length, 2, "one row per attempt");
  assert.deepEqual([rows[1][2], rows[1][3], rows[1][4], rows[1][5], rows[1][6]], ["'=יוסף כהן", 30, 28, 100, "כן"]);
  assert.equal(rows[1][7].split(", ").length, 2);
  assert.equal(post('{"id":"bad","n":1,"correct":1}').ok, false); assert.equal(post("nonsense").ok, false);
  for (const [c, want] of [[30, 100], [25, 100], [24, 96], [10, 40], [0, 0]]) { post(JSON.stringify({ id: "zzzzzzzzz", name: "x", n: 30, correct: c, done: true })); assert.equal(rows.at(-1)[5], want, `score for ${c}`); }
  assert.equal(post(JSON.stringify({ id: rows[1][1], name: "x", n: 3, correct: 3 })).ok, true); assert.equal(rows[1][3], 30, "late update ignored");
  await page.click("#other"); assert(await page.isVisible("#join"));
  await page.setViewportSize({ width: 360, height: 600 }); await page.fill("#name", "דוד לוי"); await page.click(".big-btn");
  const last = await page.locator(".ans button[data-w]").last().boundingBox(); assert(last.y + last.height <= 600, "answers fit a small phone"); await shot("g6");
  const restarted = async why => { await page.waitForSelector("#join", { timeout: 3000 }); assert(await page.isVisible(".left"), why); assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("mivhan-aramit-v1"))).left, true, why); };
  const begin = async () => { await page.fill("#name", "משה"); await page.click(".big-btn"); await page.click(".ans button[data-w] >> nth=0"); };
  await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); delete document.visibilityState; });
  await restarted("home screen resets");
  await page.waitForTimeout(2500); assert(await page.isVisible("#join"), "a pending answer animation must not bring the old test back");
  await begin(); await page.evaluate(() => { document.hasFocus = () => false; dispatchEvent(new Event("blur")); }); await restarted("another window resets");
  await page.evaluate(() => delete document.hasFocus);
  await begin(); await page.evaluate(() => dispatchEvent(new Event("blur"))); await page.waitForTimeout(500); assert(await page.isVisible(".ans"), "a blur that keeps focus is ignored");
  await page.reload(); await restarted("reload resets");
  await page.fill("#name", "משה"); await page.click(".big-btn");
  for (let i = 0; i < 30; i++) {
    await page.waitForSelector(".ans button[data-w]:not([disabled])");
    const w = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("mivhan-aramit-v1")); return s.q[s.got.length].w; });
    await page.click(`.ans button[data-w="${w}"]`);
    if ((i + 1) % 5 === 0 && i < 29) { await page.waitForSelector(".mile"); await page.click(".big-btn"); }
  }
  await page.waitForSelector(".finish"); assert.equal(await page.textContent(".exits"), "⚠ יציאות מהמשחק באמצע המבחן: 3");
  await page.waitForTimeout(1500); await shot("g7");
  await page.reload(); await page.waitForSelector(".finish"); assert((await page.textContent(".exits")).endsWith("3"), "exit count survives reload");
  assert.deepEqual(errors, []); await b.close(); console.log("all passed");
})().catch(e => { console.error(e); process.exit(1); });
