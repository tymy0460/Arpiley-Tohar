import html,os,re
e=html.escape
MAIN=[('play','טריילר משחק','30 שניות, לאורך','הסרטון הראשון שמעלים. נפתח ישר בפעולה.'),('trailer','טריילר הסיפור','63 שניות, לאורך','ערפל השכחה מגיע לאי, והמילים מצילות אותו.'),('teaser','טיזר','50 שניות, לאורך','לקבוצות וואטסאפ. ה־QR בסוף.')]
WIDE=[('trailer-wide','טריילר הסיפור','63 שניות, לרוחב','הסרטון הקבוע בראש ערוץ היוטיוב.'),('play-wide','טריילר משחק','30 שניות, לרוחב','לאתר, למסך בבית המדרש ולמודעה ביוטיוב.'),('bumper-wide','הבזק','6 שניות, לרוחב','מודעה קצרה לפני סרטון ביוטיוב.')]
CAP='\n\n#משחקודש #גמרא #ארמית'
SH=[('short-frog','הצפרדע שכתובה בגמרא','17 שניות','סקרנות','צפרדע בגודל של 60 בתים. וזה כתוב בגמרא (בבא בתרא עג ע״ב).\nבמשחקודש היא מחכה לכם מאחורי החומה 👀\n{L}'),
('short-choose','יש לכם 3 שניות','19 שניות','אתגר','״נהורא״ זה נהר, אור או נר? יש לכם 3 שניות לבחור עיגול.\nכמה צדקתם מתוך 3? כתבו בתגובות 👇\n{L}'),
('short-hero','איזה גיבור אתם?','15 שניות','תיוג חברים','אחד לא יורד לקרקע. אחד סיים לפני כולם.\nאיזה גיבור אתם? תייגו חבר שהוא בדיוק כזה.\n{L}'),
('short-know','אתם כבר יודעים ארמית','15 שניות','הפתעה','חמש מילים בארמית שאתם כבר מכירים, גם אם לא ידעתם.\nומה זה ״סלקא דעתך״? כתבו בתגובות.\n{L}'),
('short-boss','הבוס שלא נופל מחרב','11 שניות','פעולה','לגולם השכחה יש חולשה אחת: מילה בארמית.\nמי מפיל אותו?\n{L}'),
('short-chat','כשלומדים יותר מדי גמרא','17 שניות','הומור','״למה יש גרב על המנורה?״\n״לא קשיא.״\nשלחו לאבא שעונה ככה 😄\n{L}'),
('short-city','הערים שכתובות בגמרא','17 שניות','עולם','נהרדעא, סורא, פומבדיתא, טבריה…\nעד היום קראתם עליהן. עכשיו טסים מעליהן.\n{L}'),
('short-duel','הידע שלכם הוא הנשק','14 שניות, לא לפרסם עדיין','תחרות','דו־קרב מילים בארמית: תשובה נכונה היא מכה.\nשלחו לחבר שצריך להפסיד.\n{L}')]
R=[('שרגא','נר'),('תורא','שור'),('חלא','חומץ'),('צפרא','בוקר'),('שתא','שנה'),('פלוגתא','מחלוקת')]
ADS=[('lesson','זה שיעור גמרא. כן. באמת.'),('frog','הצפרדע הזאת כתובה בגמרא.'),('rings','״נהורא״ זה… לאיזה עיגול טסים?'),('boss','הוא נופל ממילה.'),('duel','הידע שלכם הוא הנשק.'),('heroes','איזה מהם אתם?')]
SZ=[('story','סטורי'),('post','פוסט'),('square','ריבוע'),('wide','תמונה ליוטיוב'),('link','תצוגת קישור'),('print','הדפסה A4')]
def dl(f,t='הורדה'):return f'<button class="dl" data-f="{f}" hidden>{t}</button>'
def vid(i,t,l,n,w=False,cap=None):
    c=f'<pre class="t">{e(cap)}</pre><button class="cp">העתקת הכיתוב</button>' if cap else ''
    return f'<figure class="{"w" if w else ""}"><video controls preload="none" playsinline poster="v/{i}.jpg" src="v/{i}.mp4"></video><figcaption><b>{t}</b><span>{l}</span><p>{n}</p>{c}{dl(f"v/{i}.mp4")}</figcaption></figure>'
def txt(t,b):return f'<div class="txt"><header><b>{t}</b><button class="cp">העתקה</button></header><pre class="t">{e(b)}</pre></div>'
T={'וואטסאפ':[('הודעת השקה','*זה שיעור גמרא. כן. באמת.* 🎮\nמשחקודש: עולם פתוח שלם שבו הארמית של הגמרא היא הכוח שלכם. טסים, שטים, דוהרים, ומפילים בוסים במילה אחת.\nבלי התקנה, בטלפון ובמחשב:\n{L}'),
('הודעה לחבר','יש צפרדע בגודל של עיר. היא כתובה בגמרא. ואתה צריך לראות אותה 🐸\n{L}'),('סטטוס','יש לך 3 שניות: ״נהורא״ זה נהר, אור או נר? ⏳\n{L}'),('תזכורת אחרי שבוע','מי כבר הפיל את גולם השכחה? 🗿\nהוא לא נופל מחרב. רק ממילה בארמית.\nהאתגר השבועי: לנצח חבר ב״קרב המילים״.\n{L}')],
'יוטיוב':[('טריילר הסיפור: כותרת ותיאור','משחקודש | הטריילר הרשמי\n\nערפל השכחה מכסה את האי, והמילים נעלמות. מי שזוכר ארמית יכול להציל אותו.\nמשחקודש הוא משחק עולם פתוח שלומדים בו את הארמית של הגמרא: טסים, שטים, דוהרים, נלחמים בבוסים ומתחרים בחברים.\n\nלשחק בלי התקנה, בטלפון ובמחשב:\n{L}\n\n0:00 הערפל\n0:12 יוצאים לדרך\n0:26 גיבורים ובוסים\n0:40 האור חוזר\n0:52 איך נכנסים\n\n#משחקודש #גמרא #ארמית'),
('טריילר משחק: כותרת ותיאור','זה שיעור גמרא. כן. באמת. | משחקודש\n\n30 שניות מתוך המשחק. כל מה שרואים צולם במשחק עצמו.\nלשחק: {L}\n\n#משחקודש #גמרא #ארמית'),
('שלוש כותרות לבדיקה','הצפרדע הזאת כתובה בגמרא\nיש לכם 3 שניות: מה זה ״נהורא״?\nהבוס הזה נופל רק ממילה אחת'),
('תגיות','משחקודש, ארמית, גמרא, תלמוד, לימוד גמרא, מילים בארמית, משחק לימודי, משחק עולם פתוח, משחק בדפדפן'),
('תיאור הערוץ','משחקודש: משחק עולם פתוח שבו הארמית של הגמרא היא הכוח שלכם.\nכאן תמצאו טריילרים, חידת ארמית כל שבוע ורגעים מהמשחק.\nלשחק: {L}'),
('תגובה נעוצה','כמה מילים בארמית זיהיתם בסרטון? כתבו מספר 👇\nלשחק: {L}')],
'מודעות ממומנות':[('סקרנות','כותרת: הצפרדע הזאת כתובה בגמרא\nתיאור: ובמשחקודש היא בגודל של עיר.\nכפתור: שחקו עכשיו\nעם: הסרטון ״הצפרדע שכתובה בגמרא״'),('אתגר','כותרת: מה זה ״נהורא״? יש לכם 3 שניות\nתיאור: טסים אל המילה הנכונה. בלי התקנה.\nכפתור: שחקו עכשיו\nעם: הסרטון ״יש לכם 3 שניות״'),('פעולה','כותרת: הבוס הזה נופל רק ממילה\nתיאור: משחק עולם פתוח בארמית של הגמרא.\nכפתור: למשחק\nעם: הסרטון ״הבוס שלא נופל מחרב״'),('להורים','כותרת: הוא מבקש עוד שיעור גמרא\nתיאור: כי בשיעור הזה טסים. ארמית של הגמרא בתוך משחק.\nכפתור: להיכרות\nעם: טריילר משחק')],
'להורים, לרמי״ם ולשיתופי פעולה':[('להורים','הילד אוהב משחקים? הנה משחק שבו כדי לנצח צריך לדעת ארמית של הגמרא.\nבמשחקודש המשימות, המירוצים והקרבות עוברים דרך מילים ומושגים מהגמרא.\nכדאי להיכנס יחד לכמה דקות ולראות:\n{L}'),
('לרב או לרמ״ם','שלום הרב,\nרציתי להראות לך את ״משחקודש״: משחק שמתרגל את אוצר המילים והמושגים בארמית של הגמרא. התלמידים מסתובבים בערים כמו סורא, פומבדיתא וטבריה, פותרים משימות ומתחרים ב״קרב המילים״.\nנכנסים מטלפון או ממחשב, בלי התקנה.\nאשמח לשמוע מה דעתך, ומה חשוב לך שיהיה בו.\n{L}'),
('ליוצר תוכן','היי, אני מפתח את משחקודש, משחק עולם פתוח בארמית של הגמרא.\nיש לי רעיון לסרטון אצלך: מפילים את גולם השכחה, אבל רק עם מילים בארמית.\nאשלח צילומים מהמשחק וכל מה שצריך. מתאים לך לנסות עשר דקות?\n{L}')],
'תשובות לתגובות':[('״זה באמת כתוב בגמרא?״','כן 🙂 רבה בר בר חנה, בבא בתרא עג ע״ב: ״ההיא אקרוקתא דהויא כי אקרא דהגרוניא״.'),('״איך משחקים?״','נכנסים לקישור ומתחילים, בלי להתקין כלום: {L}'),('״מצאתי טעות״','תודה! כתבו לנו איזו מילה ואיפה, ונבדוק.'),('״צריך לדעת ארמית?״','לא. מתחילים ממילה אחת, והמשחק מלמד תוך כדי.')]}
PLAN=[('שבוע 1','פותחים חזק',[('א׳','טריילר משחק בכל הרשתות, והודעת השקה בוואטסאפ'),('ב׳','יש לכם 3 שניות'),('ג׳','חידה: ״שרגא״'),('ד׳','הצפרדע שכתובה בגמרא'),('ה׳','טריילר הסיפור ביוטיוב')]),
('שבוע 2','מגלים מה עובד',[('א׳','איזה גיבור אתם?'),('ב׳','פנייה לחמישה רמי״ם, עם הדף להדפסה'),('ג׳','חידה: ״תורא״'),('ד׳','הבוס שלא נופל מחרב'),('ה׳','בודקים: איזה סרטון החזיק את הצופים הכי הרבה')]),
('שבוע 3','מגבירים את המנצח',[('א׳','כשלומדים יותר מדי גמרא'),('ב׳','מודעה ממומנת קטנה, רק על שני הסרטונים החזקים'),('ג׳','חידה: ״חלא״'),('ד׳','אתגר בוואטסאפ: מי כבר הפיל את גולם השכחה?'),('ה׳','פנייה לשלושה יוצרי תוכן')]),
('שבוע 4','הופכים לקהילה',[('א׳','הערים שכתובות בגמרא'),('ב׳','אתם כבר יודעים ארמית'),('ג׳','חידה: ״צפרא״'),('ד׳','סרטון של שחקן אמיתי, באישורו'),('ה׳','בודקים שוב, ומתכננים את החודש הבא')])]
SRC=[('Google: מדריך ABCD לסרטוני פרסומת','https://support.google.com/google-ads/answer/14783551'),('PC Gamer: איך עושים טריילר טוב למשחק','https://www.pcgamer.com/the-art-of-making-effective-game-trailers'),('יוטיוב: ״מיועד לילדים״','https://support.google.com/youtube/answer/9527654?hl=en'),('Google: הגנות פרסום לבני נוער','https://support.google.com/adspolicy/answer/12205906?hl=en'),('Search Engine Land: מגבלות Meta לבני נוער','https://searchengineland.com/meta-introduces-new-ad-targeting-limits-for-teens-391259'),('Adaptly: אזורים בטוחים לכיתוב בסרטון','https://adaptlypost.com/en/blog/social-media-safe-zones-2026-complete-guide')]
ads=''
for i,(a,t) in enumerate(ADS):
    ads+=f'<figure class="ad"><img loading="lazy" src="i/{a}-square.jpg" alt="{e(t)}"><figcaption><b>{t}</b><div class="sz">'+''.join(dl(f'i/{a}-{k}.jpg',n) for k,n in SZ)+'</div></figcaption></figure>'
rid=''.join(f'<figure><video controls preload="none" playsinline poster="v/riddle-{i+1}.jpg" src="v/riddle-{i+1}.mp4"></video><figcaption><b>״{w}״</b><span>8 שניות</span><pre class="t">{e(f"חידת ארמית 🤔 מה זה ״{w}״?"+chr(10)+"כתבו בתגובות לפני שהזמן נגמר ⏳"+chr(10)+"{L}"+CAP)}</pre><button class="cp">העתקת הכיתוב</button>{dl(f"v/riddle-{i+1}.mp4")}</figcaption></figure>' for i,(w,h) in enumerate(R))
page=f'''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>משחקודש: ערכת שיווק</title>
<meta name="claude:search" content="קטלוג שיווק למשחק משחקודש: טריילרים, סרטונים קצרים, חידות, מודעות בכל המידות, מלל מוכן להעתקה ותוכנית פרסום לחודש. צופים, מעתיקים ומורידים כל קובץ. עיצוב כהה וצבעוני בסגנון המשחק.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;700&family=Suez+One&display=swap">
<style>
:root{{color-scheme:dark;--bg:#221034;--card:#34194c;--ink:#fff6e0;--mut:#cdbbe0;--gold:#ffc94a;--sky:#62cdf2;--deep:#170924}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-padding-top:64px}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Heebo,Arial,sans-serif;overflow-x:clip}}
h1,h2,h3{{font-family:"Suez One",Heebo,serif;font-weight:400;line-height:1.1;margin:0}}h1{{font-size:clamp(34px,6vw,52px)}}h2{{font-size:clamp(28px,4vw,40px)}}h3{{font-size:23px;margin:28px 0 10px}}p{{margin:0;max-width:68ch}}
.band{{padding:clamp(32px,5vw,64px) max(16px,calc((100vw - 1240px)/2),4vw)}}.band>p{{color:var(--mut);margin:8px 0 20px}}
.hero{{min-height:min(74vh,640px);display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(180deg,rgba(23,9,36,0) 35%,rgba(34,16,52,.96) 92%),url(i/heroes-bg.jpg) 50% 30%/cover}}
.hero img{{width:clamp(210px,30vw,340px);display:block;margin-bottom:10px}}.hero p{{color:var(--ink);font-size:18px;margin:10px 0 0}}
nav{{position:sticky;top:0;z-index:5;background:var(--deep);display:flex;gap:4px;overflow-x:auto;padding:6px max(12px,calc((100vw - 1240px)/2))}}nav a{{flex:none;color:var(--ink);text-decoration:none;padding:10px 14px;border-radius:10px}}nav a:hover{{background:var(--card)}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:18px;align-items:start}}.grid.wide{{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));margin-top:18px}}
figure{{margin:0;background:var(--card);border-radius:16px;overflow:hidden}}video,.ad img{{width:100%;display:block;background:#000}}video{{aspect-ratio:9/16}}.w video{{aspect-ratio:16/9}}
figcaption{{padding:14px;display:flex;flex-direction:column;gap:8px}}figcaption b{{font:400 20px/1.2 "Suez One",Heebo,serif}}figcaption span{{color:var(--sky);font-size:14px;margin-top:-4px}}figcaption p{{font-size:15px}}
button{{font:700 16px Heebo,Arial,sans-serif;cursor:pointer;border:0;border-radius:11px;min-height:44px;padding:6px 16px;background:var(--gold);color:#2a1040}}button.cp{{background:transparent;color:var(--gold);box-shadow:inset 0 0 0 2px var(--gold)}}button[hidden]{{display:none}}:focus-visible{{outline:3px solid var(--sky);outline-offset:2px}}
.sz{{display:grid;grid-template-columns:1fr 1fr;gap:8px}}.sz button{{font-size:14px;padding:6px}}
pre{{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:0}}figcaption pre{{font-size:15px;color:var(--mut)}}
.sky{{background:#0f5f86}}.sky>p{{color:#e2f5fd}}.sky figure{{background:#0b4866}}.sky figcaption span{{color:var(--gold)}}
.gold{{background:var(--gold);color:#2a1040}}.gold>p{{color:#4b2a10}}
.link{{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:var(--card);border-radius:14px;padding:14px;margin-bottom:8px}}.link input{{flex:1 1 280px;font:16px Heebo,Arial;min-height:44px;border-radius:10px;border:2px solid var(--gold);background:var(--deep);color:var(--ink);padding:6px 12px;direction:ltr}}
.texts{{columns:2 360px;column-gap:18px}}.txt{{break-inside:avoid;background:var(--card);border-radius:14px;padding:14px;margin-bottom:14px}}.txt header{{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:8px}}
.weeks{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:26px}}.weeks h3{{margin:0}}.weeks dl{{margin:10px 0 0;display:grid;grid-template-columns:30px 1fr;gap:8px 6px}}dt{{font-weight:700}}dd{{margin:0}}
ul{{margin:0;padding-inline-start:20px;max-width:80ch}}li{{margin-bottom:10px}}.band a{{color:var(--gold)}}
@media(max-width:600px){{.grid:not(.wide){{grid-template-columns:1fr 1fr;gap:10px}}.grid figcaption{{padding:10px}}figcaption b{{font-size:17px}}figcaption pre{{font-size:13px}}button{{padding:6px 10px;font-size:14px}}.sz{{grid-template-columns:1fr}}}}
.two{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:32px}}.idea{{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:26px;align-items:center;margin-top:20px}}@media(max-width:600px){{.idea{{grid-template-columns:1fr}}}}
</style></head><body>
<header class="band hero"><img src="i/logo.webp" alt="משחקודש"><h1>קטלוג השיווק</h1><p>21 סרטונים, 36 מודעות, מלל לכל רשת ותוכנית לחודש. בוחרים, מורידים, מפרסמים.</p></header>
<nav><a href="#main">טריילרים</a><a href="#shorts">סרטונים קצרים</a><a href="#riddles">חידות</a><a href="#ads">מודעות</a><a href="#texts">מלל</a><a href="#plan">תוכנית</a><a href="#check">לפני פרסום</a><a href="#idea">רעיון</a></nav>
<section class="band" id="main"><h2>טריילרים</h2><p>מתחילים מ״טריילר משחק״. כל התמונות צולמו בתוך המשחק, והמוזיקה נכתבה בקוד.</p><div class="grid">{''.join(vid(*m) for m in MAIN)}{vid('bumper','הבזק','6 שניות, לאורך','מודעה קצרה לסטורי, לשורטס ולרילס.')}</div><div class="grid wide">{''.join(vid(*m,w=True) for m in WIDE)}</div></section>
<section class="band sky" id="shorts"><h2>סרטונים קצרים</h2><p>לטיקטוק, לרילס, לשורטס ולסטטוס. לכל אחד פתיחה אחרת, כדי לגלות מה עוצר את האנשים.</p><div class="grid">{''.join(vid(i,t,f'{l} · {k}','',cap=c+CAP) for i,t,l,k,c in SH).replace('<p></p>','')}</div></section>
<section class="band" id="riddles"><h2>חידה כל שבוע</h2><p>אותו מבנה בכל פעם, כדי שאנשים יחכו לבאה. כל אחת מוכנה לשבוע אחר.</p><div class="grid">{rid}</div></section>
<section class="band sky" id="ads"><h2>מודעות</h2><p>שישה רעיונות, וכל אחד בשש מידות. בסטורי, בתמונה ליוטיוב ובדף להדפסה יש QR שמוביל למשחק.</p><div class="grid">{ads}</div>
<h3>לערוץ ולפרופיל</h3><div class="grid"><figure class="ad"><img loading="lazy" src="i/profile.jpg" alt="תמונת פרופיל"><figcaption><b>תמונת פרופיל</b>{dl('i/profile.jpg')}</figcaption></figure><figure class="ad"><img loading="lazy" src="i/banner-youtube.jpg" alt="באנר ליוטיוב"><figcaption><b>באנר לערוץ יוטיוב</b>{dl('i/banner-youtube.jpg')}</figcaption></figure></div></section>
<section class="band" id="texts"><h2>מלל מוכן</h2><p>כותבים כאן את הקישור פעם אחת, והוא נכנס לכל הטקסטים בעמוד.</p><div class="link"><label for="lnk">הקישור למשחק</label><input id="lnk" type="url" value="https://tymy0460.github.io/Arpiley-Tohar/games/olam-haaramit/"></div>
{''.join(f'<h3>{h}</h3><div class="texts">'+''.join(txt(*x) for x in L)+'</div>' for h,L in T.items())}</section>
<section class="band gold" id="plan"><h2>החודש הראשון</h2><p>פרסום אחד ביום, מיום ראשון עד חמישי. שתי החידות שנשארו פותחות את החודש השני.</p><div class="weeks">{''.join(f'<div><h3>{w}: {t}</h3><dl>'+''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in D)+'</dl></div>' for w,t,D in PLAN)}</div></section>
<section class="band" id="check"><h2>לפני שמפרסמים</h2><p>הסרטונים מוכנים. את הדברים האלה צריך לסגור במשחק עצמו.</p><div class="two"><ul>
<li><b>דו־קרב מילים.</b> הוא נמצא בגרסת הטיוטה, ועדיין לא במשחק הרשמי שה־QR פותח. עד שייכנס, לא לפרסם את ״הידע שלכם הוא הנשק״ (הסרטון ו־6 המודעות).</li>
<li><b>לוגו.</b> הלוגו כאן הוא החדש. במשחק הרשמי מופיע כרגע הלוגו הישן, עם סימנים של פלייסטיישן.</li>
<li><b>כתובת.</b> המשחק יושב ב־GitHub Pages, ושם לא מתירים להפעיל עסק מקוון. לפני פרסום מסחרי צריך כתובת אחרת. אם היא משתנה, גם ה־QR בסרטונים ובמודעות צריך להתחלף.</li>
<li><b>מקורות ותרגומים.</b> התרגומים במשחק של כולם נשענים על מהדורה שאסורה לשימוש מסחרי. בגרסה הנקייה התרגומים נכתבו על ידי Claude, וכדאי שתלמיד חכם יעבור עליהם.</li>
<li><b>צלילים.</b> במשחק של כולם יש עדיין צלילים ממנויים חינמיים. בסרטונים כאן אין אותם, כל המוזיקה נכתבה בקוד.</li>
<li><b>רישיונות.</b> הדגמים והתמונות שבתוך המשחק עוד לא נבדקו, והם נראים בסרטונים.</li></ul><ul>
<li><b>מחיר.</b> המלל לא מבטיח ״חינם״. אם זה נשאר חינם, כדאי להוסיף.</li>
<li><b>יוטיוב וילדים.</b> סרטון שמסומן ״מיועד לילדים״ מאבד תגובות ומסכי סיום. מסמנים לפי הקהל האמיתי ולפי כללי יוטיוב.</li>
<li><b>מודעות לבני נוער.</b> גוגל ומטא מגבילות התאמה אישית מתחת לגיל 18. כדאי לכוון את המודעות הממומנות להורים.</li>
<li><b>מה מודדים.</b> כמה נשארו אחרי 3 שניות, כמה ראו עד הסוף, וכמה נכנסו למשחק. צפיות לבדן לא מספיקות.</li></ul></div>
<h3>על מה זה מבוסס</h3><ul>{''.join(f'<li><a href="{u}">{t}</a></li>' for t,u in SRC)}</ul></section>
<section class="band sky" id="idea"><h2>רעיון למשחק: ״הרגע הגדול שלך״</h2><div class="idea"><figure><video controls preload="none" playsinline poster="v/idea.jpg" src="v/idea.mp4"></video></figure><div><p>המשחק שומר לבד את הרגע הכי יפה של כל שחקן, כמו 12 מילים ברצף, והופך אותו לסרטון קצר עם הלוגו. לחיצה אחת, והוא אצל החברים. כך כל שחקן מפרסם את המשחק.</p><br><p>זה עוד לא קיים. הסרטון מדגים איך זה ייראה.</p><br>{dl('v/idea.mp4')}</div></div></section>
<script>
{{const $$=s=>document.querySelectorAll(s),inp=document.getElementById('lnk'),pres=[...$$('.t')],raw=pres.map(p=>p.textContent);
const fill=()=>pres.forEach((p,i)=>p.textContent=raw[i].replaceAll('{{L}}',inp.value.trim()||'[קישור]'));
try{{inp.value=localStorage.getItem('mk-link')||inp.value}}catch(e){{}}
inp.addEventListener('input',()=>{{fill();try{{localStorage.setItem('mk-link',inp.value)}}catch(e){{}}}});fill();
$$('.cp').forEach(b=>{{const n=b.textContent;b.onclick=()=>{{const t=b.closest('.txt,figure').querySelector('pre');navigator.clipboard.writeText(t.textContent).then(()=>{{b.textContent='הועתק';setTimeout(()=>b.textContent=n,1800)}},()=>{{const r=document.createRange();r.selectNodeContents(t);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='מסומן, העתיקו'}})}}}});
$$('video').forEach(v=>v.addEventListener('play',()=>$$('video').forEach(o=>o!==v&&o.pause())));
window.claude?.use('downloads').then(d=>{{if(!d)return;$$('.dl').forEach(b=>{{const n=b.textContent;b.hidden=false;b.onclick=async()=>{{b.textContent='מוריד…';try{{const r=await fetch(b.dataset.f);if(!r.ok)throw 0;await d.save({{filename:'mishakodesh-'+b.dataset.f.split('/')[1],data:await r.blob()}});b.textContent=n}}catch(e){{b.textContent='לא ירד, נסו שוב'}}}}}})}})}}
</script></body></html>'''
open('index.html','w').write(page)
fs=set(re.findall(r'(?:src|poster|data-f)="([vi]/[^"]+)"',page))|{'i/heroes-bg.jpg'}
open('need.txt','w').write('\n'.join(sorted(fs)))
print(len([f for f in fs if f.endswith('mp4')]),'mp4',len(fs),'missing',len([f for f in fs if not os.path.exists(f)]))
tx=''
for h,L in list(T.items())+[('כיתובים לסרטונים הקצרים',[(t,c+CAP) for _,t,_,_,c in SH])]:
    tx+=f'===== {h} =====\n\n'+''.join(f'--- {a} ---\n{b}\n\n' for a,b in L)
open('texts.txt','w').write(tx.replace('{L}','https://tymy0460.github.io/Arpiley-Tohar/games/olam-haaramit/'))
