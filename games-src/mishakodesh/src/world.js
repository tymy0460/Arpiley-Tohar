/* which of the worlds of Mishakodesh is loaded */
const q=new URLSearchParams(location.search).get('world');let s=null;try{s=localStorage.getItem('mk-world')}catch(e){}
export const WS_IDS=['ara','hum','nev','hal','msh'],WID=window.__pub?(s==='hal'?'hal':'ara'):WS_IDS.includes(q)?q:WS_IDS.includes(s)?s:'ara',ARA=WID==='ara',WB=ARA?'w/':'w_'+WID+'/';
/* roofs, walls and cloth of each place */
const st=(w,tl,cl,dr,sh,dm)=>({w,r:'tile',tl,cl,dr,sh,dm});
export const WST={hal:{
 sur:st(['#ffe3cc','#ffd0b8','#fff2dc'],['#ff7f70','#f2685e','#ff9a86'],['#ff8a5a','#ffc531'],['#d8453f','#2f86dc'],'#ff8a5a'),
 yav:st(['#ffffff','#e6fbf4','#d4f4ec'],['#2fb8b8','#25a4a8','#4accc4'],['#17a99f','#ffffff'],['#1590a0','#2f6fd0'],'#17a99f'),
 tzi:st(['#ffffff','#eef5ff','#dfeafb'],['#3f7fe0','#336fd0','#5a98ee'],['#2f6fd0','#ffffff'],['#2f5fc0','#6aa4f0'],'#2f6fd0'),
 fog:st(['#fff2cc','#ffe4a4','#fff8e0'],['#ee9a34','#e08a28','#f8ae4c'],['#3a2748','#ffc531'],['#3a2748','#a4542a'],'#a4542a'),
 mah:st(['#fff4dc','#ffe6bc','#fffaf0'],['#e2703a','#d4602e','#f08650'],['#2f86dc','#ffc531'],['#2f86dc','#c8502a'],'#2f86dc'),
 tib:st(['#fff6d8','#f4f0c4','#fffbe8'],['#e8503c','#d8402e','#f46a50'],['#4fae5a','#ea4a3c'],['#3f9c4a','#c8402e'],'#4fae5a'),
 pum:st(['#fbe8fc','#f2d4f6','#fff4ee'],['#a04cc0','#8e3eae','#b464d0'],['#ff8a5a','#a04cc0'],['#7a30a0','#ea6a4c'],'#a04cc0'),
 neh:st(['#dfe5ff','#c4cffc','#f4f0ff'],['#33429e','#2a3790','#4354b4'],['#ffc531','#33429e'],['#ffb03a','#2a3790'],'#ffc531')}}[WID];
export const WTL={hal:{sur:'#ff7f70',yav:'#2fb8b8',tzi:'#3f7fe0',fog:'#ee9a34',mah:'#e2703a',tib:'#e8503c',pum:'#a04cc0',neh:'#33429e'}};
