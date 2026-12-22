import D from './bank.json';import {any} from './core.js';
const B=D.B,NEAR=D.NEAR;export const BY=Object.fromEntries(B.map(w=>[w.a,w]));export const ALL=B;
export const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const dis=(w,n,f='h')=>{const bad=new Set([w.a]);NEAR.forEach(s=>s.includes(w.a)&&s.forEach(x=>bad.add(x)));const P=B.filter(x=>x.l===w.l&&!bad.has(x.a)&&x.h!==w.h),o=[],hs=[];for(const x of[...sh(P.filter(x=>x.g===w.g)),...sh(P.filter(x=>x.g!==w.g))]){if(hs.includes(x.h))continue;hs.push(x.h);o.push(x);if(o.length===n)break}return o.map(x=>x[f])};
export const exp=w=>`״${w.a}״ = ${w.h}. ${w.e===w.a?'מופיע ב':'למשל: ״'+w.e+'״, '}${w.r}.`;
let S={};export const useSave=s=>S=s;
/* prefer words the player has not met or has missed */
export const words=(l,n)=>{const P=B.filter(w=>l===1?w.l===1:l===2?w.l<=2:w.l>=2);return sh(P).sort((a,b)=>score(a,l)-score(b,l)).slice(0,n)};
const score=(w,l)=>(S[w.a]||0)*1.2+Math.random()*2.2+(w.l===l?0:.7);
export const ask=(w,n=2)=>{const t=Math.random();if(t<.35)return{q:`איך אומרים בארמית ״${w.h}״?`,a:[w.a,...dis(w,n,'a')],e:exp(w),w};if(t<.6&&w.e!==w.a)return{q:`בגמרא כתוב ״${w.e}״. מה פירוש ״${w.a}״?`,a:[w.h,...dis(w,n)],e:exp(w),w};return{q:`מה פירוש ״${w.a}״?`,a:[w.h,...dis(w,n)],e:exp(w),w}};
