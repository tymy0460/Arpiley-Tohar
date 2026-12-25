const r=require('./render');const J=[];
const ov=(n,h)=>J.push([`ov/${n}.png`,1080,1920,h,true]);
const cap=(t,top)=>`<div class=abs style="top:${top}px"><div class=cap>${t}</div></div>`;
ov('hook',cap('יודעים מה זה ״מלכא״?<small>בואו לשחק ולגלות</small>',1330));
ov('hit',cap('תשובה נכונה? מכה!',1450));
ov('super',cap('שלוש ברצף: מכת על',170));
ov('world',cap('עולם שלם לגלות<small>ארמית של הגמרא, תוך כדי משחק</small>',200));
ov('horse',cap('רוכבים ברחובות נהרדעא',200));
ov('camel',cap('גם בדרך לומדים<small>״גמלא״ = גמל</small>',1450));
ov('heroes',cap('15 גיבורים<small>שבע ערים, משימות ומשחקים</small>',200));
ov('end',`<div class=abs style="top:0;height:1920px;background:#1b0f2ecc"></div><div class=abs style="top:230px"><img src=logo.webp style="width:640px"><div class=ttl style="font-size:170px;margin-top:40px">משחקודש</div><div class=sub style="font-size:58px;margin-top:40px">לומדים ארמית של הגמרא<br>תוך כדי משחק</div><div class=cta style="font-size:76px;margin-top:80px">שחקו עכשיו</div><div class=sub style="font-size:44px;margin-top:60px">בטלפון ובמחשב · גם עם חברים</div></div>`);
// riddle series
const Q=[['שרגא','נר',['אש','נר','יד']],['חלא','חומץ',['חומץ','יין','מים']],['מתא','עיר',['שדה','בית','עיר']],['ידא','יד',['יד','רגל','עין']],['מלכא','מלך',['מלאך','שליח','מלך']]];
const dim=`<div class=abs style="top:0;height:1920px;background:#1b0f2e99"></div>`;
Q.forEach(([a,h,o],i)=>{for(const[s,t] of [['q3',3],['q2',2],['q1',1],['a',0]])ov(`r${i}_${s}`,dim+`<div class=abs style="top:200px"><div class=sub style="font-size:52px">חידת ארמית</div><div class=ttl style="font-size:96px;margin-top:60px">מה זה</div><div class=ttl style="font-size:190px">״${a}״?</div>${o.map(x=>`<div class="opt ${!t&&x===h?'ok':''}">${x}</div>`).join('')}<div class=ttl style="font-size:${t?180:84}px;margin-top:70px">${t||'ידעתם?'}</div></div>`)});
r(J);
