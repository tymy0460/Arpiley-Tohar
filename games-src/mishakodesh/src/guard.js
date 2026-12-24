/* the game plays only in its own homes; pages, pictures and words are not taken from it by the usual ways */
const H=location.hostname,HOME='https://tymy0460.github.io/Arpiley-Tohar/games/olam-haaramit/';
const own=location.protocol!=='file:'&&(!/^https?:$/.test(location.protocol)||!H||H==='tymy0460.github.io'||H==='localhost'||H==='127.0.0.1'||/(^|\.)(claude\.ai|claude\.com|claudeusercontent\.com|anthropic\.com)$/.test(H));
if(!own){document.body.innerHTML=`<div style="position:fixed;inset:0;display:grid;place-items:center;background:#251534;color:#ffe9b8;font:400 24px 'Suez One',serif;text-align:center;direction:rtl"><p>זהו עותק של משחקודש.<br><br><a href="${HOME}" style="color:#ffc531">למשחק האמיתי</a></p></div>`;throw new Error('copy')}
const field=e=>e.target&&e.target.closest&&e.target.closest('input,textarea,[contenteditable]');
for(const t of['contextmenu','copy','cut','dragstart','selectstart'])document.addEventListener(t,e=>{if(!field(e))e.preventDefault()},true);
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase(),c=e.code,m=e.ctrlKey||e.metaKey;if(k==='f12'||m&&(c==='KeyS'||c==='KeyU'||c==='KeyP')||m&&(e.shiftKey||e.altKey)&&(c==='KeyI'||c==='KeyJ'||c==='KeyC')){e.preventDefault();e.stopImmediatePropagation()}},true);
const css=document.createElement('style');css.textContent='body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text;user-select:text}img,canvas{-webkit-user-drag:none}@media print{body{display:none!important}}';document.head.append(css);
export{};
