// מקבל את תוצאות המבחן ורושם אותן בגיליון. מדביקים ב: תוספים > Apps Script, ואז "פריסה" > "אפליקציית אינטרנט".
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = JSON.parse(e.postData.contents);
    var n = Number(p.n), correct = Number(p.correct);
    if (!/^[a-z2-7]{9}$/.test(p.id) || !(n >= 0 && n <= 30) || !(correct >= 0 && correct <= n)) return reply(false);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var rows = sheet.getDataRange().getValues(), at = 0;
    for (var i = 1; i < rows.length; i++) if (rows[i][1] === p.id) { at = i + 1; break; }
    if (at && Number(rows[at - 1][3]) > n) return reply(true); // עדכון ישן שהגיע באיחור
    var done = p.done === true && n === 30;
    var row = [new Date(), p.id, clean(p.name, 30), n, correct, done ? Math.round(correct / 30 * 100) : "", done ? "כן" : "", clean((p.wrong || []).join(", "), 600)];
    if (at) sheet.getRange(at, 1, 1, row.length).setValues([row]); else sheet.appendRow(row);
    return reply(true);
  } catch (err) {
    return reply(false);
  } finally {
    lock.releaseLock();
  }
}
// שם שמתחיל בסימן של נוסחה נשמר כטקסט רגיל
function clean(s, max) { s = String(s || "").slice(0, max); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function reply(ok) { return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON); }
