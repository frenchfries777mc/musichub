(function(){
'use strict';
var D=null, T=[], view=[], cur=-1, au=new Audio(), sel={mood:null,genre:null,game:null,author:null}, q='', sort='dl', rep=false;
au.preload='none';
function $(i){return document.getElementById(i);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fm(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
var IC={play:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M6.5 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L8 4.64A1 1 0 0 0 6.5 5.5z"/></svg>',pause:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',loop:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2.5l3 3-3 3"/><path d="M4 11v-1.5a4 4 0 0 1 4-4h12"/><path d="M7 21.5l-3-3 3-3"/><path d="M20 13v1.5a4 4 0 0 1-4 4H4"/></svg>'};
function credit(t){var u=location.origin&&location.origin!=='null'?location.origin+'/#'+t.id:'';return '♪ "'+t.title+'" by '+(t.author||'Frenchfries777')+(u?' · '+u:'')+' · CC BY 4.0';}
function fname(t){return ('Frenchfries777 - '+t.title).replace(/[\\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim()+'.mp3';}
var SBU='https://kebsbuvuutilitwlvxzv.supabase.co',SBK='sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf';
/* 관리 페이지에서 고친 이름·장르·설명과 새로 올린 곡 (없거나 못 불러오면 기본 목록만 써요) */
function extra(){var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort();},4000);
  return fetch(SBU+'/rest/v1/mh_tracks?select=*&order=created_at.desc',{headers:{apikey:SBK,Authorization:'Bearer '+SBK},signal:ac?ac.signal:undefined}).then(function(r){clearTimeout(tm);return r.ok?r.json():[];}).catch(function(){return[];});}
function merge(base,rows){var by={};base.forEach(function(t){by[t.id]=t;});var add=[];
  rows.forEach(function(r){var t=by[r.id];
    if(t){if(r.hidden){t._hide=1;return;}if(r.title)t.title=r.title;if(r.game)t.game=r.game;if(r.descr!=null)t.desc=r.descr;if(r.genre)t.genre=r.genre;if(r.moods&&r.moods.length)t.moods=r.moods;if(r.author)t.author=r.author;if(r.cover)t.cover=r.cover;if(r.loop)t.loop=true;if(r.instruments&&r.instruments.length)t.inst=r.instruments;if(r.file&&r.peaks){t.file=r.file;t.peaks=r.peaks;if(Number(r.dur))t.dur=Number(r.dur);if(r.size)t.size=r.size;}}
    else if(!r.hidden&&r.file&&r.peaks)add.push({at:Date.parse(r.created_at)||0,id:r.id,title:r.title,game:r.game||'오리지널',desc:r.descr||'',genre:r.genre||'',moods:r.moods||[],author:r.author||'',cover:r.cover||'',loop:!!r.loop,inst:r.instruments||[],dur:Number(r.dur)||0,size:r.size,file:r.file,peaks:r.peaks});});
  var out=add.concat(base.filter(function(t){return !t._hide;}));
  out.forEach(function(t){t.moods=(t.moods||[]).slice();(t.inst||[]).concat(t.genre==='피아노'?['피아노']:[]).forEach(function(x){if(t.moods.indexOf(x)<0)t.moods.push(x);});delete t.inst;if(t.genre==='피아노')t.genre='';t.author=t.author||'Frenchfries777';});
  return out;}
function counts(){var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort();},4000);
  return fetch(SBU+'/rest/v1/mh_downloads?select=*',{headers:{apikey:SBK,Authorization:'Bearer '+SBK},signal:ac?ac.signal:undefined}).then(function(r){clearTimeout(tm);return r.ok?r.json():[];}).catch(function(){return[];});}
Promise.all([fetch('data/tracks.json').then(function(r){return r.json();}),extra(),counts()]).then(function(a){D=a[0];T=merge(a[0].tracks,a[1]);var m={};a[2].forEach(function(x){m[x.track_id]=Number(x.n)||0;});T.forEach(function(t){t.dl=m[t.id]||0;});init();}).catch(function(){$('count').textContent='곡 목록을 불러오지 못했어요.';});
function uniq(f){var o={},a=[];T.forEach(function(t){[].concat(f(t)).forEach(function(v){if(!o[v]){o[v]=0;a.push(v);}o[v]++;});});return a.map(function(v){return[v,o[v]];});}
function chips(id,label,key,list){
  var h='<span class="lb">'+label+'</span><div class="cw">';
  list.forEach(function(p){h+='<button type="button" class="chip" data-k="'+key+'" data-v="'+esc(p[0])+'">'+esc(p[0])+' <small>'+p[1]+'</small></button>';});
  $(id).innerHTML=h+'</div>';
}
function init(){
  var total=T.reduce(function(a,t){return a+t.dur;},0);
  $('stats').innerHTML='<span><b>'+T.length+'</b>곡</span><span>총 <b>'+Math.round(total/60)+'</b>분</span><span><b>mp3</b> 무료 다운로드</span>';
  chips('fMood','분위기','mood',uniq(function(t){return t.moods;}).sort(function(a,b){return b[1]-a[1];}));
  var GL=uniq(function(t){return t.genre||[];}).filter(function(p){return p[0]!=='피아노';}),FIX=['클래식','네오클래식'];
  var gm={};GL.forEach(function(p){gm[p[0]]=p[1];});
  chips('fGenre','장르','genre',FIX.map(function(g){return[g,gm[g]||0];}).concat(GL.filter(function(p){return FIX.indexOf(p[0])<0;}).sort(function(a,b){return b[1]-a[1];})));
  chips('fAuthor','원작자','author',uniq(function(t){return t.author||[];}).sort(function(a,b){return b[1]-a[1];}));
  document.addEventListener('click',onClick);
  $('q').addEventListener('input',function(){q=this.value.trim().toLowerCase();render();});
  var sb=$('sortBtn'),sl=$('sortList');
  function sclose(){sl.hidden=true;sb.setAttribute('aria-expanded','false');}
  sb.onclick=function(e){e.stopPropagation();sl.hidden=!sl.hidden;sb.setAttribute('aria-expanded',String(!sl.hidden));};
  sl.onclick=function(e){var li=e.target.closest('li');if(!li)return;sort=li.dataset.v;$('sortLbl').textContent=li.textContent;[].forEach.call(sl.children,function(x){x.classList.toggle('on',x===li);});sclose();render();};
  document.addEventListener('click',function(e){if(!e.target.closest('.sortw'))sclose();});
  sl.children[0].classList.add('on');
  au.addEventListener('timeupdate',tick);au.addEventListener('ended',function(){if(rep){au.currentTime=0;au.play().catch(function(){});}else go(1);});
  au.addEventListener('error',function(){if(cur)$('pGame').textContent='이 곡을 불러오지 못했어요. 다음 곡으로 넘어가 보세요.';});au.addEventListener('play',paint);au.addEventListener('pause',paint);au.addEventListener('loadedmetadata',tick);
  $('pPlay').onclick=function(){if(cur<0){if(view.length)play(view[0]);}else toggle();};
  $('pNext').onclick=function(){go(1);};
  $('pPrev').onclick=function(){go(-1);};
  $('pRep').onclick=function(){rep=!rep;this.classList.toggle('on',rep);this.setAttribute('aria-pressed',String(rep));try{localStorage.setItem('mh.rep',rep?'1':'');}catch(e){}};
  try{rep=!!localStorage.getItem('mh.rep');}catch(e){}$('pRep').classList.toggle('on',rep);$('pRep').setAttribute('aria-pressed',String(rep));
  $('pSeek').addEventListener('input',function(){if(au.duration)au.currentTime=au.duration*this.value/1000;});
  render();
  var h=decodeURIComponent((location.hash||'').slice(1));
  if(h){var t=T.filter(function(x){return x.id===h;})[0];if(t){var el=$('t-'+t.id);if(el)el.scrollIntoView({block:'center'});}}
}
function match(t){
  if(sel.mood&&t.moods.indexOf(sel.mood)<0)return false;
  if(sel.genre&&t.genre!==sel.genre)return false;
  if(sel.author&&t.author!==sel.author)return false;
  if(q){var s=(t.title+' '+t.game+' '+t.genre+' '+t.author+' '+t.moods.join(' ')+' '+t.desc).toLowerCase();if(s.indexOf(q)<0)return false;}
  return true;
}
var WEEK=7*86400000;function isNew(t){return !!t.at&&Date.now()-t.at<WEEK;}
function render(){
  view=T.filter(match);

  var ord=T.map(function(t,i){return i;});
  view.sort(function(a,b){
    if(sort==='new')return (b.at||0)-(a.at||0)||T.indexOf(a)-T.indexOf(b);
    if(sort==='dl'){var na=isNew(a),nb=isNew(b);if(na!==nb)return na?-1:1;if(na)return (b.at||0)-(a.at||0);return (b.dl||0)-(a.dl||0)||T.indexOf(a)-T.indexOf(b);}
    if(sort==='title')return a.title.localeCompare(b.title,'ko');
    if(sort==='dur-d')return b.dur-a.dur;
    if(sort==='dur-a')return a.dur-b.dur;
    return T.indexOf(a)-T.indexOf(b);
  });
  $('count').textContent=view.length+'곡'+(view.length!==T.length?' / 전체 '+T.length+'곡':'');
  $('empty').hidden=view.length>0;
  var h='';
  view.forEach(function(t){
    h+='<li class="tr" id="t-'+t.id+'" data-id="'+t.id+'"><div class="cvw" data-a="play">'+(t.cover?'<img class="cv" src="'+esc(t.cover)+'" alt="" loading="lazy" decoding="async">':'<canvas class="cv" width="288" height="288"></canvas>')+'<button type="button" class="pb" aria-label="재생">'+IC.play+'</button>'+(t.loop?'<span class="lp" title="곡 끝과 처음이 자연스럽게 이어져요">'+IC.loop+'루프</span>':'')+'</div>'+
    '<div class="hd"><div class="nm">'+esc(t.title)+'</div><div class="sub"><em>'+esc(t.game)+'</em> · '+esc(t.desc)+' · 원작자 '+esc(t.author)+'</div></div><div class="rt"><div class="tm">'+fm(t.dur)+'</div><div class="dc" title="다운로드 수">⬇ <span>'+(t.dl||0)+'</span></div></div>'+
    '<div class="wf" data-a="seek"><canvas></canvas><div class="hov"></div></div>'+
    '<div class="cr"><b>표기</b> <span>'+esc(credit(t))+'</span></div><div class="act">'+t.moods.map(function(m){return '<button type="button" class="tag" data-k="mood" data-v="'+esc(m)+'">#'+esc(m)+'</button>';}).join('')+
    (t.genre?'<button type="button" class="tag" data-k="genre" data-v="'+esc(t.genre)+'">#'+esc(t.genre)+'</button>':'')+'<span class="sp"></span>'+
    '<button type="button" class="btn" data-a="copy">표기 복사</button><a class="btn dl" href="'+t.file+'" download="'+esc(fname(t))+'">mp3 받기</a></div></li>';
  });
  $('list').innerHTML=h;
  [].forEach.call(document.querySelectorAll('.chip'),function(c){c.classList.toggle('on',sel[c.dataset.k]===c.dataset.v);});
  [].forEach.call(document.querySelectorAll('.tr'),function(r){draw(r);var cc=r.querySelector('canvas.cv');if(cc)art(cc,byId(r.dataset.id),288);});
  paint();
}
function byId(id){return T.filter(function(t){return t.id===id;})[0];}
function draw(r,p){
  var t=byId(r.dataset.id),c=r.querySelector('.wf canvas'),w=c.clientWidth||600,h=c.clientHeight||46,dpr=Math.min(2,window.devicePixelRatio||1);
  if(c.width!==w*dpr){c.width=w*dpr;c.height=h*dpr;}
  var x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
  var n=t.peaks.length,bw=w/n,pp=p||0,cs=getComputedStyle(document.documentElement),c1=cs.getPropertyValue('--gold').trim()||'#ffd54a',c0=cs.getPropertyValue('--wf-off').trim()||'#3a3a3a';
  for(var i=0;i<n;i++){
    var v=t.peaks[i]/100*(h-4)/1,bh=Math.max(2,v),done=(i+.5)/n<=pp;
    x.fillStyle=done?c1:c0;
    var rx=i*bw+bw*.18,rw=Math.max(1,bw*.64);
    x.fillRect(rx,(h-bh)/2,rw,bh);
  }
}
/* 곡 그림: 총괄 개발자가 정한 이미지가 없으면 파형, 분위기, 장르로 자동으로 그려요 */
var HUE={'경쾌':45,'잔잔':200,'긴장':355,'평화':150,'웅장':270,'신비':300,'모험':22,'어두움':245,'쓸쓸':215,'차분함':190,'아름다움':330};
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){var a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function pal(t){var m=t.moods&&t.moods.length?t.moods:['잔잔'],h1=HUE[m[0]]!=null?HUE[m[0]]:200,h2=m[1]&&HUE[m[1]]!=null?HUE[m[1]]:(h1+50)%360;
  var dark=m.some(function(x){return x==='어두움'||x==='쓸쓸';}),sat=m[0]==='쓸쓸'?30:(m[0]==='경쾌'||m[0]==='모험'?85:65);return{h1:h1,h2:h2,s:sat,l:dark?26:46,dark:dark};}
function col(h,s,l,a){return'hsla('+h+','+s+'%,'+l+'%,'+(a==null?1:a)+')';}
function art(cv,t,S){
  var P=pal(t),R=rng(hash(t.id)),g=t.genre||'',c=cv.getContext('2d'),px=g==='칩튠',W=px?32:S,pk=t.peaks||[50];
  var off=document.createElement('canvas');off.width=off.height=W;var x=off.getContext('2d');
  function sm(n,sh){var o=[];for(var i=0;i<n;i++){var f=(i/(n-1))*(pk.length-1),a=Math.floor(f),b=Math.min(pk.length-1,a+1),u=f-a;o.push((pk[(a+sh)%pk.length]*(1-u)+pk[(b+sh)%pk.length]*u)/100);}return o;}
  var bg=x.createLinearGradient(0,0,W*(.3+R()*.7),W);bg.addColorStop(0,col(P.h1,P.s,P.dark?8:20));bg.addColorStop(1,col(P.h2,P.s,P.dark?14:30));x.fillStyle=bg;x.fillRect(0,0,W,W);
  if(g==='신스'){var sun=x.createLinearGradient(0,W*.2,0,W*.62);sun.addColorStop(0,col(P.h2,95,62));sun.addColorStop(1,col(P.h1,95,52));x.fillStyle=sun;x.beginPath();x.arc(W*(.35+R()*.3),W*.4,W*.2,0,7);x.fill();x.fillStyle=col(P.h1,40,6);for(var k=0;k<7;k++)x.fillRect(0,W*(.3+k*.05),W,W*.012*(k+1)*.6);}
  if(g==='앰비언트'||g==='환경음'){for(var k=0;k<5;k++){var gr=x.createRadialGradient(W*R(),W*R(),0,W*R(),W*R(),W*.6);gr.addColorStop(0,col(R()<.5?P.h1:P.h2,P.s,P.l+14,.5));gr.addColorStop(1,col(P.h1,P.s,P.l,0));x.fillStyle=gr;x.fillRect(0,0,W,W);}}
  var L=g==='오케스트라'?6:(g==='앰비언트'||g==='환경음'?3:5),N=px?32:90;
  for(var l=0;l<L;l++){var p2=sm(N,Math.floor(R()*pk.length)),by=W*(.38+l*(.5/L)),amp=W*(.34-l*.03)*(.5+R()*.5),h=l%2?P.h2:P.h1;
    x.beginPath();x.moveTo(0,W);for(var i=0;i<N;i++)x.lineTo(i/(N-1)*W,by-p2[i]*amp+(g==='어쿠스틱'?Math.sin(i*.35+l)*W*.012:0));x.lineTo(W,W);x.closePath();x.fillStyle=col(h,P.s,P.l+l*5-6,.78-l*.05);x.fill();
    if(g!=='앰비언트'&&g!=='환경음'){x.lineWidth=Math.max(1,W*.006);x.strokeStyle=col(h,P.s,P.l+30,.55);x.stroke();}}
  if(g==='징글'||g==='어쿠스틱'){for(var k=0;k<(g==='징글'?16:7);k++){x.fillStyle=col(R()<.5?P.h1:P.h2,60,80,g==='징글'?.9:.2);var rr=g==='징글'?W*(.006+R()*.012):W*(.04+R()*.08);x.beginPath();x.arc(W*R(),W*R()*(g==='징글'?.6:1),rr,0,7);x.fill();}}
  c.imageSmoothingEnabled=!px;c.clearRect(0,0,S,S);c.drawImage(off,0,0,W,W,0,0,S,S);
}
/* 재생 중 배경 빛: 곡 색으로 천천히 숨 쉬어요(크기는 파형 값으로만 읽어 부드러워요) */
var E=0,ambI=null,still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function ambColors(t){if(!ambI)ambI=document.querySelectorAll('.amb i');if(!ambI.length)return;var P=pal(t);
  ambI[0].style.background=col(P.h1,P.s,P.dark?30:50);ambI[1].style.background=col(P.h2,P.s,P.dark?28:48);ambI[2].style.background=col((P.h1+P.h2)/2,P.s,P.dark?24:42);}
function ambFrame(ts){requestAnimationFrame(ambFrame);if(!ambI)ambI=document.querySelectorAll('.amb i');if(!ambI.length)return;
  var t=cur?byId(cur):null,on=t&&!au.paused&&t.peaks&&au.duration,e=0;
  if(on){var f=au.currentTime/au.duration*(t.peaks.length-1);e=t.peaks[Math.max(0,Math.min(t.peaks.length-1,Math.round(f)))]/100;}
  E+=((on?e:0)-E)*.02;var ph=ts/1000,m=still?0:1;
  ambI[0].style.opacity=on?.22+.2*E:0;ambI[1].style.opacity=on?.2+.18*E:0;ambI[2].style.opacity=on?.18+.18*E:0;
  ambI[0].style.transform='translate('+Math.sin(ph*.08)*6*m+'vw,'+Math.cos(ph*.07)*5*m+'vh) scale('+(1+E*.1*m)+')';
  ambI[1].style.transform='translate('+Math.cos(ph*.07)*7*m+'vw,'+Math.sin(ph*.09)*6*m+'vh) scale('+(1+E*.1*m)+')';
  ambI[2].style.transform='translate('+Math.sin(ph*.06)*8*m+'vw,'+Math.cos(ph*.06)*4*m+'vh) scale('+(1+E*.1*m)+')';}
requestAnimationFrame(ambFrame);

function curTrack(){return cur<0?null:byId(cur);}
function onClick(e){
  var ch=e.target.closest('[data-k]');
  if(ch&&(ch.classList.contains('chip')||ch.classList.contains('tag'))){var k=ch.dataset.k,v=ch.dataset.v;sel[k]=sel[k]===v?null:v;render();return;}
  var r=e.target.closest('.tr');if(!r)return;
  var t=byId(r.dataset.id),a=e.target.closest('[data-a]');
  var dl=e.target.closest('a.dl');
  if(dl)countDl(t,r);
  if(dl&&/^https?:/.test(t.file)){e.preventDefault();fetch(t.file).then(function(x){return x.blob();}).then(function(bl){var u=URL.createObjectURL(bl),l=document.createElement('a');l.href=u;l.download=fname(t);document.body.appendChild(l);l.click();document.body.removeChild(l);setTimeout(function(){URL.revokeObjectURL(u);},4000);}).catch(function(){window.open(t.file,'_blank');});return;}
  if(!a)return;
  if(a.dataset.a==='play'){if(cur===t.id)toggle();else play(t);}
  else if(a.dataset.a==='seek'){
    var b=a.getBoundingClientRect(),f=Math.min(1,Math.max(0,(e.clientX-b.left)/b.width));
    if(cur!==t.id){play(t,f);}else if(au.duration){au.currentTime=au.duration*f;if(au.paused)au.play();}
  }else if(a.dataset.a==='copy'){
    var txt=credit(t),ok=function(){a.textContent='복사됨 ✓';a.classList.add('ok');setTimeout(function(){a.textContent='표기 복사';a.classList.remove('ok');},1600);};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,function(){fb(txt,ok);});else fb(txt,ok);
  }
}
function fb(txt,ok){var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');ok();}catch(e){}document.body.removeChild(ta);}
function countDl(t,r){var k='mh.dl.'+t.id,seen=false;try{seen=!!localStorage.getItem(k);}catch(e){}
  if(seen)return;try{localStorage.setItem(k,'1');}catch(e){}
  t.dl=(t.dl||0)+1;var sp=r.querySelector('.dc span');if(sp)sp.textContent=t.dl;
  fetch(SBU+'/rest/v1/rpc/mh_dl',{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify({p_id:t.id}),keepalive:true}).catch(function(){});}
function play(t,f){
  cur=t.id;au.src=t.file;
  var go=function(){if(f!=null&&au.duration)au.currentTime=au.duration*f;au.play().catch(function(){});};
  if(f!=null)au.addEventListener('loadedmetadata',function h(){au.removeEventListener('loadedmetadata',h);go();});else go();
  if(f!=null)au.load();
  ambColors(t);$('pTitle').textContent=t.title;$('pGame').textContent=t.game+' · '+t.author;
  try{history.replaceState(null,'','#'+t.id);}catch(e){}
  paint();
}
function toggle(){if(au.paused)au.play().catch(function(){});else au.pause();}
function go(d){
  if(!view.length)return;
  var i=view.map(function(t){return t.id;}).indexOf(cur);
  var n=view[(i+d+view.length)%view.length];if(i<0)n=view[0];play(n);
}
function paint(){
  [].forEach.call(document.querySelectorAll('.tr'),function(r){
    var on=r.dataset.id===cur;r.classList.toggle('cur',on);
    var pb=r.querySelector('.pb'),pl=on&&!au.paused;if(pb.dataset.s!==String(pl)){pb.innerHTML=pl?IC.pause:IC.play;pb.dataset.s=String(pl);pb.setAttribute('aria-label',pl?'일시정지':'재생');}
    if(!on){var tt=byId(r.dataset.id);r.querySelector('.tm').textContent=fm(tt.dur);draw(r,0);}
  });
  var pp=$('pPlay'),pq=!!(cur&&!au.paused);if(pp.dataset.s!==String(pq)){pp.innerHTML=pq?IC.pause:IC.play;pp.dataset.s=String(pq);pp.setAttribute('aria-label',pq?'일시정지':'재생');}
}
function tick(){
  var d=au.duration||0,p=d?au.currentTime/d:0;
  $('pSeek').value=Math.round(p*1000);$('pTime').textContent=fm(au.currentTime)+' / '+fm(d);
  var r=document.getElementById('t-'+cur);if(r){draw(r,p);r.querySelector('.tm').textContent=fm(au.currentTime)+' / '+fm(d);}
}
window.addEventListener('resize',function(){[].forEach.call(document.querySelectorAll('.tr'),function(r){draw(r,r.dataset.id===cur&&au.duration?au.currentTime/au.duration:0);});});
})();
