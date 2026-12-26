/* which of the worlds of Mishakodesh is loaded */
const q=new URLSearchParams(location.search).get('world');let s=null;try{s=localStorage.getItem('mk-world')}catch(e){}
export const WS_IDS=['ara','hum','nev','hal','msh'],WID=window.__pub?(WS_IDS.includes(s)?s:'ara'):WS_IDS.includes(q)?q:WS_IDS.includes(s)?s:'ara',ARA=WID==='ara',WB=ARA?'w/':'w_'+WID+'/';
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
 neh:st(['#dfe5ff','#c4cffc','#f4f0ff'],['#33429e','#2a3790','#4354b4'],['#ffc531','#33429e'],['#ffb03a','#2a3790'],'#ffc531')},
hum:{
 yav:st(['#fff6d8','#f4f0c4','#fffbe8'],['#3fae5a','#2f9a4c','#5cc06a'],['#ff8fa8','#ffc531'],['#ff7a8a','#ffffff'],'#ff8fa8','#3fae5a'),
 sur:st(['#ffe8c8','#f6d8a8','#fff4e0'],['#c9502a','#b8421f','#e0683c'],['#2f86dc','#ffc531'],['#8a4a2c','#2f86dc'],'#2f86dc','#c9502a'),
 neh:st(['#ffe9b8','#ffdc94','#fff4d8'],['#d98a34','#c87a28','#eaa04c'],['#3f9c6a','#ffc531'],['#3f9c6a','#a4542a'],'#3f9c6a','#d98a34'),
 mah:st(['#ffdf9c','#f6cc7c','#ffecbc'],['#2f86dc','#2874c4','#4c9cec'],['#ffc531','#17a99f'],['#17a99f','#e2583a'],'#17a99f','#2f86dc'),
 tzi:st(['#ffd9b4','#f4c094','#ffeacf'],['#c8502a','#b04020','#dc6a40'],['#ffc531','#fff4d8'],['#8a3a24','#ffc531'],'#ffc531','#c8502a'),
 fog:st(['#fff0cc','#ffe4a4','#fff8e4'],['#8a3ab0','#c8323a','#2f63c8'],['#c8323a','#2f63c8'],['#2f63c8','#8a3ab0'],'#c8323a','#8a3ab0'),
 tib:st(['#fff2c4','#f8e4a0','#fffae0'],['#7a4fa8','#6a4096','#9464c0'],['#8fc43a','#ffc531'],['#7a4fa8','#4f9c3a'],'#8fc43a','#7a4fa8'),
 pum:st(['#fbe4c0','#f4d4a0','#fff2dc'],['#e06a3a','#cc5a2c','#f08450'],['#2a9a9a','#ffc531'],['#2a9a9a','#a4442a'],'#2a9a9a','#e06a3a')},
nev:{
 fog:st(['#f4f2d8','#e4eac0','#fffbe8'],['#3f8a4c','#347a40','#55a05e'],['#ff9a3a','#fff4d8'],['#8a4a2c','#ff9a3a'],'#ff9a3a','#3f8a4c'),
 tib:st(['#e4f6f0','#d0eee4','#f6fffa'],['#2a9ab0','#2088a0','#44b0c4'],['#ffc531','#ff7a4a'],['#ff7a4a','#1f7a94'],'#ffc531','#2a9ab0'),
 tzi:st(['#fff0d4','#ffe2b4','#fff8ea'],['#7a9c34','#6a8a28','#90b04a'],['#c8502a','#ffc531'],['#c8502a','#5a7a24'],'#c8502a','#7a9c34'),
 yav:st(['#fff4dc','#f8e4c0','#fffaf0'],['#8a4ab0','#783c9c','#a060c4'],['#d42a3a','#2f63c8'],['#2f63c8','#d42a3a'],'#d42a3a','#8a4ab0'),
 pum:st(['#f8d0a0','#f0bc84','#ffe2c0'],['#d8582c','#c44820','#ec7040'],['#e8203a','#ffc531'],['#a43a1c','#ffc531'],'#e8203a','#d8582c'),
 sur:st(['#fff1cc','#ffe4a4','#fff8e4'],['#c9502a','#2a9a9a','#7a4fd0'],['#2f86dc','#ffc531'],['#2f86dc','#c9502a'],'#2f86dc','#2a9a9a'),
 neh:st(['#fffaf0','#f6ecd4','#fff4e0'],['#e0a43a','#d0942c','#f0b850'],['#2f63c8','#ffc531'],['#2f63c8','#a4702a'],'#2f63c8','#e0a43a'),
 mah:st(['#e8f0ff','#d4e2fa','#f6faff'],['#2f6fc8','#2560b4','#4a88dc'],['#ff7a4a','#ffc531'],['#ff7a4a','#1f509c'],'#ff7a4a','#2f6fc8')},
msh:{
 neh:st(['#fffaf0','#fff0d0','#fff'],['#ffb82e','#f4a820','#ffcc58'],['#8a5ae0','#ffc531'],['#8a5ae0','#ffb82e'],'#8a5ae0','#ffb82e'),
 fog:st(['#f4eeff','#e4d8ff','#fff'],['#7a4fd0','#6a40c0','#9468e4'],['#ffc531','#ff9ac0'],['#ffb82e','#6a40c0'],'#ffc531','#7a4fd0'),
 tzi:st(['#eaf8ff','#d0eeff','#fff'],['#2f8fe0','#2480d0','#50a8f0'],['#ffc531','#fff'],['#ffb82e','#1f6fc0'],'#ffc531','#2f8fe0'),
 mah:st(['#fff8e4','#ffeec4','#fff'],['#f08a3a','#e07a2c','#ffa256'],['#2fb8b8','#ffc531'],['#2fb8b8','#c8602a'],'#2fb8b8','#f08a3a'),
 yav:st(['#fff0f6','#ffdcea','#fff'],['#f0609c','#e0508c','#ff80b4'],['#4fc88a','#ffc531'],['#4fae7a','#d0407c'],'#4fc88a','#f0609c'),
 sur:st(['#eafff8','#d0f6ea','#fff'],['#2ab094','#20a084','#48c8ac'],['#8a5ae0','#ffc531'],['#8a5ae0','#188a70'],'#8a5ae0','#2ab094'),
 tib:st(['#e6fbff','#ccf2fc','#fff'],['#20a8d0','#1898c0','#40c0e4'],['#ff9ac0','#fff'],['#ff80b4','#1888b0'],'#ff9ac0','#20a8d0'),
 pum:st(['#fff0f4','#ffd8e4','#fff'],['#b04a9c','#a03c8c','#c864b4'],['#ffc531','#7ac8f8'],['#ffb82e','#8a2f78'],'#ffc531','#b04a9c')}}[WID];
export const WTL={hal:{sur:'#ff7f70',yav:'#2fb8b8',tzi:'#3f7fe0',fog:'#ee9a34',mah:'#e2703a',tib:'#e8503c',pum:'#a04cc0',neh:'#33429e'},hum:{yav:'#3fae5a',sur:'#c9502a',neh:'#d98a34',mah:'#2f86dc',tzi:'#c8502a',fog:'#8a3ab0',tib:'#7a4fa8',pum:'#e06a3a'},nev:{fog:'#3f8a4c',tib:'#2a9ab0',tzi:'#7a9c34',yav:'#8a4ab0',pum:'#d8582c',sur:'#c9502a',neh:'#e0a43a',mah:'#2f6fc8'},msh:{neh:'#ffb82e',fog:'#7a4fd0',tzi:'#2f8fe0',mah:'#f08a3a',yav:'#f0609c',sur:'#2ab094',tib:'#20a8d0',pum:'#b04a9c'}};
