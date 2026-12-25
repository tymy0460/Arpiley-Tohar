import json,os,html
V=[('01-trailer','טריילר ראשי','26 שניות · סטטוס, רילס, טיקטוק, שורטס'),('08-trailer-wide','טריילר לרוחב','לאתר, יוטיוב, מסך בבית מדרש'),('07-short-6sec','הבזק 6 שניות','מודעה קצרה לפני סרטון'),('02-riddle-sharga','חידה: ״שרגא״','סדרה לפרסום שבועי'),('03-riddle-chala','חידה: ״חלא״','סדרה'),('04-riddle-mata','חידה: ״מתא״','סדרה'),('05-riddle-yada','חידה: ״ידא״','סדרה'),('06-riddle-malka','חידה: ״מלכא״','סדרה')]
I=[('post-1-world','פוסט: עולם'),('post-2-duel','פוסט: דו־קרב'),('post-3-riddle','פוסט: חידה'),('story-1-world','סטורי: עולם'),('story-2-duel','סטורי: דו־קרב'),('story-3-riddle','סטורי: חידה'),('square-1-world','ריבוע: עולם'),('square-2-duel','ריבוע: דו־קרב'),('square-3-riddle','ריבוע: חידה'),('flyer-a4','פלייר A4 להדפסה')]
T=[('וואטסאפ',[('הודעת השקה','*משחקודש עלה לאוויר!* 🎮\nלומדים את הארמית של הגמרא בתוך עולם שלם של משחק: רוכבים בנהרדעא, דואים מעל האי, ומנצחים בדו־קרב מילים.\nבטלפון ובמחשב, בלי להתקין.\nלשחק: [קישור]'),('הודעה קצרה','יודעים מה זה ״שרגא״? 🕯️\nבמשחקודש תגלו. [קישור]'),('אחרי שבוע','מי כבר ניסה את דו־קרב המילים? ⚔️\nשלוש תשובות ברצף ומקבלים ״מכת על״.\nאתגרו חבר: [קישור]')]),
('פוסטים ורשתות',[('טריילר','״תא שמע״! 👂\nמשחק חדש שמלמד ארמית של הגמרא תוך כדי משחק: עולם פתוח, 15 גיבורים, שבע ערים ודו־קרב מילים.\nשחקו עכשיו: [קישור]\n\n#משחקודש #גמרא #ארמית #לימוד_חווייתי'),('חידה שבועית','חידת ארמית 🤔\nמה זה ״מתא״?\nכתבו בתגובות. התשובה בסוף הסרטון.\n#משחקודש #חידה #גמרא'),('דו־קרב','מי יודע יותר ארמית, אתם או החבר?\n״פשיטא״ שצריך לבדוק 😉 [קישור]')]),
('להורים',[('מודעה להורים','הילד אוהב משחקים? תנו לו משחק שמקדם אותו בגמרא.\nבמשחקודש פוגשים מילים בארמית בכל פינה ומתרגלים אותן במשימות ובקרבות ידע.\n[קישור]')]),
('לרמי״ם ולתלמודי תורה',[('פנייה במייל או בוואטסאפ','שלום הרב,\nרציתי להציג את ״משחקודש״: משחק שמתרגל את אוצר המילים הארמי של הגמרא. התלמידים מסתובבים בעולם של ערי חז״ל, פותרים משימות ומתחרים בדו־קרב מילים.\nאפשר להיכנס מטלפון או מחשב בלי התקנה.\nאשמח שתתנסו ותגידו לי מה חשוב לכם שיהיה בו.\n[קישור]')]),
('מודעות ממומנות (כותרת + תיאור)',[('גרסה א','כותרת: ארמית? משחקים!\nתיאור: לומדים את לשון הגמרא בתוך עולם שלם.\nכפתור: שחקו עכשיו'),('גרסה ב','כותרת: יודעים מה זה ״מלכא״?\nתיאור: דו־קרב מילים בארמית של הגמרא.\nכפתור: שחקו עכשיו'),('גרסה ג','כותרת: משחק שמקדם בגמרא\nתיאור: משימות, ערים וגיבורים. בטלפון ובמחשב.\nכפתור: למשחק')])]
def card(path,title,sub,poster=None):
    media=f'<video controls preload="none" playsinline poster="v/{poster}.jpg" src="{path}"></video>' if poster else f'<img loading="lazy" src="{path}" alt="{title}">'
    return f'<figure>{media}<figcaption><b>{title}</b><span>{sub}</span><button class="dl" data-f="{path}" hidden>הורדה</button></figcaption></figure>'
vids=''.join(card(f'v/{n}.mp4',t,s,n) for n,t,s in V)
imgs=''.join(card(f'i/{n}.jpg',t,'') for n,t in I)
texts=''.join(f'<h3>{g}</h3>'+''.join(f'<div class="txt"><header><b>{t}</b><button class="cp">העתקה</button></header><pre>{html.escape(x)}</pre></div>' for t,x in L) for g,L in T)
plan=[('שבוע 1, יום א׳','טריילר בסטטוס ובקבוצות + הודעת השקה'),('שבוע 1, יום ג׳','חידת ״שרגא״'),('שבוע 1, מוצ״ש','פוסט דו־קרב + אתגר לחברים'),('שבוע 2, יום א׳','פנייה לחמישה רמי״ם, עם הפלייר'),('שבוע 2, יום ג׳','חידת ״חלא״'),('שבוע 2, יום ה׳','בודקים מה עבד, ורק על זה שמים כסף')]
page=f'''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>משחקודש: ערכת שיווק</title>
<meta name="claude:search" content="ערכת שיווק למשחק משחקודש: סרטוני פרסומת, מודעות, פלייר, מלל מוכן להעתקה ותוכנית פרסום.">
<style>
:root{{--bg:#fbf6ea;--card:#fff;--ink:#2a1a3d;--mut:#6b5d7a;--acc:#b97900;--line:#eadfc6}}
@media(prefers-color-scheme:dark){{:root{{--bg:#1a1126;--card:#271a38;--ink:#f7efdd;--mut:#b7a9c6;--acc:#ffc94a;--line:#3d2c52}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,"Heebo",Arial,sans-serif}}
main{{max-width:1000px;margin:auto;padding:20px 16px 60px}}h1{{font-size:34px;margin:8px 0 2px}}h2{{margin:40px 0 12px;border-bottom:3px solid var(--acc);padding-bottom:6px}}h3{{margin:24px 0 8px}}
nav{{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}}nav a{{color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:6px 14px;text-decoration:none;background:var(--card)}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;align-items:start}}
figure{{margin:0;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}}video,img{{width:100%;display:block;background:#000}}
figcaption{{padding:10px;display:flex;flex-direction:column;gap:4px}}figcaption span{{color:var(--mut);font-size:13px}}
button{{font:inherit;cursor:pointer;border:0;border-radius:9px;padding:6px 14px;background:var(--acc);color:var(--bg);font-weight:700}}button[hidden]{{display:none}}
.txt{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:10px}}.txt header{{display:flex;justify-content:space-between;gap:8px;align-items:center}}pre{{white-space:pre-wrap;font:inherit;margin:8px 0 0}}
table{{width:100%;border-collapse:collapse}}td{{border-bottom:1px solid var(--line);padding:8px 4px;vertical-align:top}}td:first-child{{white-space:nowrap;font-weight:700}}
.warn{{background:var(--card);border:2px solid var(--acc);border-radius:12px;padding:6px 18px}}
</style></head><body><main>
<h1>משחקודש: ערכת שיווק</h1><div>הכול מוכן. לפני שמפרסמים, עוברים על <a href="#check" style="color:var(--acc)">הבדיקות</a>.</div>
<nav><a href="#videos">סרטונים</a><a href="#ads">מודעות ופלייר</a><a href="#texts">מלל</a><a href="#plan">תוכנית</a><a href="#check">לפני פרסום</a><a href="#idea">רעיון</a></nav>
<h2 id="videos">סרטונים</h2><div class="grid">{vids}</div>
<h2 id="ads">מודעות ופלייר</h2><div class="grid">{imgs}</div>
<h2 id="texts">מלל מוכן</h2><p>בכל מקום שכתוב [קישור] מדביקים את כתובת המשחק.</p>{texts}
<h2 id="plan">תוכנית לשבועיים הראשונים</h2><table>{''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a,b in plan)}</table>
<h2 id="check">לפני שמפרסמים</h2><div class="warn"><ul>
<li><b>קישור:</b> לבחור לאן שולחים אנשים. לפי הבדיקה בתוכנית ההשקה, GitHub Pages לא מתיר להפעיל שם עסק מקוון.</li>
<li><b>QR:</b> בפלייר יש משבצת ריקה. אחרי שיש קישור, מכניסים אליה את הקוד.</li>
<li><b>גרסה:</b> הצילומים והצלילים בסרטונים הם מהגרסה הנקייה. כדאי שגם מי שלוחץ על הקישור יגיע אליה, ולא לגרסה עם הצלילים מהמנויים החינמיים.</li>
<li><b>תרגומים:</b> בגרסה הנקייה התרגומים נכתבו על ידי Claude. כדאי שתלמיד חכם יעבור עליהם לפני פרסום לציבור.</li>
<li><b>רישיונות:</b> עוד לא נבדקו הרישיונות של הדגמים, התמונות (כולל הלוגו) והסרטונים שבמשחק.</li>
<li><b>״בחינם״:</b> המלל לא מבטיח מחיר. אם המשחק נשאר חינם, אפשר להוסיף את זה.</li></ul></div>
<h2 id="idea">רעיון לשיפור: ״שלחו אתגר לחבר״</h2><p>בסוף דו־קרב מנצחים, מופיע כפתור ששולח לחבר אתגר עם המילה שהכריעה. כך כל ניצחון הוא גם פרסומת. זה עוד לא קיים במשחק, והסרטון מדגים איך זה ייראה.</p><div class="grid">{card('v/idea.mp4','הדגמה','7 שניות','idea')}</div>
</main><script>
document.querySelectorAll('.cp').forEach(b=>b.onclick=()=>{{const t=b.closest('.txt').querySelector('pre');navigator.clipboard.writeText(t.textContent).then(()=>{{b.textContent='הועתק'}},()=>{{const r=document.createRange();r.selectNodeContents(t);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='מסומן, העתיקו'}})}});
window.claude?.use('downloads').then(d=>{{if(!d)return;document.querySelectorAll('.dl').forEach(b=>{{b.hidden=false;b.onclick=async()=>{{b.textContent='מוריד…';try{{const x=await(await fetch(b.dataset.f)).blob();await d.save({{filename:'mishakodesh-'+b.dataset.f.split('/')[1],data:x}});b.textContent='הורדה'}}catch(e){{b.textContent='לא ירד, נסו שוב'}}}}}})}});
</script></body></html>'''
open('page/index.html','w').write(page)
json.dump({f:1 for f in []},open('/dev/null','w'))
files=[{"as":p[5:],"path":os.path.abspath(p)} for p in ['page/index.html']+sorted(__import__('glob').glob('page/v/*'))+sorted(__import__('glob').glob('page/i/*'))]
print(json.dumps(files))
