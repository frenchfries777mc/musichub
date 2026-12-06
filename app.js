(function(){
'use strict';
var D=null, T=[], view=[], cur=-1, au=new Audio(), sel={mood:null,genre:null,inst:null,game:null}, q='', sort='dl';
au.preload='none';
function $(i){return document.getElementById(i);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fm(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
function credit(t){var u=location.origin&&location.origin!=='null'?location.origin+'/#'+t.id:'';return '♪ "'+t.title+'" by '+(t.author||'Frenchfries777')+(u?' · '+u:'')+' · CC BY 4.0';}
function fname(t){return ('Frenchfries777 - '+t.title).replace(/[\\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim()+'.mp3';}
var SBU='https://kebsbuvuutilitwlvxzv.supabase.co',SBK='sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf';
/* 관리 페이지에서 고친 이름·장르·설명과 새로 올린 곡 (없거나 못 불러오면 기본 목록만 써요) */
function extra(){var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort();},4000);
  return fetch(SBU+'/rest/v1/mh_tracks?select=*&order=created_at.desc',{headers:{apikey:SBK,Authorization:'Bearer '+SBK},signal:ac?ac.signal:undefined}).then(function(r){clearTimeout(tm);return r.ok?r.json():[];}).catch(function(){return[];});}
function merge(base,rows){var by={};base.forEach(function(t){by[t.id]=t;});var add=[];
  rows.forEach(function(r){var t=by[r.id];
    if(t){if(r.hidden){t._hide=1;return;}if(r.title)t.title=r.title;if(r.game)t.game=r.game;if(r.descr!=null)t.desc=r.descr;if(r.genre)t.genre=r.genre;if(r.moods&&r.moods.length)t.moods=r.moods;if(r.author)t.author=r.author;if(r.instruments&&r.instruments.length)t.inst=r.instruments;if(r.file&&r.peaks){t.file=r.file;t.peaks=r.peaks;if(Number(r.dur))t.dur=Number(r.dur);if(r.size)t.size=r.size;}}
    else if(!r.hidden&&r.file&&r.peaks)add.push({at:Date.parse(r.created_at)||0,id:r.id,title:r.title,game:r.game||'오리지널',desc:r.descr||'',genre:r.genre||'',moods:r.moods||[],author:r.author||'',inst:r.instruments||[],dur:Number(r.dur)||0,size:r.size,file:r.file,peaks:r.peaks});});
  var out=add.concat(base.filter(function(t){return !t._hide;}));
  out.forEach(function(t){t.inst=(t.inst||[]).slice();if(t.genre==='피아노'){t.genre='';if(t.inst.indexOf('피아노')<0)t.inst.push('피아노');}t.author=t.author||'Frenchfries777';});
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
  chips('fGenre','장르','genre',uniq(function(t){return t.genre||[];}).sort(function(a,b){return b[1]-a[1];}));
  chips('fInst','악기','inst',uniq(function(t){return t.inst;}).sort(function(a,b){return b[1]-a[1];}));
  document.addEventListener('click',onClick);
  $('q').addEventListener('input',function(){q=this.value.trim().toLowerCase();render();});
  var sb=$('sortBtn'),sl=$('sortList');
  function sclose(){sl.hidden=true;sb.setAttribute('aria-expanded','false');}
  sb.onclick=function(e){e.stopPropagation();sl.hidden=!sl.hidden;sb.setAttribute('aria-expanded',String(!sl.hidden));};
  sl.onclick=function(e){var li=e.target.closest('li');if(!li)return;sort=li.dataset.v;$('sortLbl').textContent=li.textContent;[].forEach.call(sl.children,function(x){x.classList.toggle('on',x===li);});sclose();render();};
  document.addEventListener('click',function(e){if(!e.target.closest('.sortw'))sclose();});
  sl.children[0].classList.add('on');
  au.addEventListener('timeupdate',tick);au.addEventListener('ended',function(){go(1);});
  au.addEventListener('play',paint);au.addEventListener('pause',paint);au.addEventListener('loadedmetadata',tick);
  $('pPlay').onclick=function(){if(cur<0){if(view.length)play(view[0]);}else toggle();};
  $('pNext').onclick=function(){go(1);};
  $('pSeek').addEventListener('input',function(){if(au.duration)au.currentTime=au.duration*this.value/1000;});
  render();
  var h=decodeURIComponent((location.hash||'').slice(1));
  if(h){var t=T.filter(function(x){return x.id===h;})[0];if(t){var el=$('t-'+t.id);if(el)el.scrollIntoView({block:'center'});}}
}
function match(t){
  if(sel.mood&&t.moods.indexOf(sel.mood)<0)return false;
  if(sel.genre&&t.genre!==sel.genre)return false;
  if(sel.inst&&t.inst.indexOf(sel.inst)<0)return false;
  if(q){var s=(t.title+' '+t.game+' '+t.genre+' '+t.inst.join(' ')+' '+t.author+' '+t.moods.join(' ')+' '+t.desc).toLowerCase();if(s.indexOf(q)<0)return false;}
  return true;
}
function render(){
  view=T.filter(match);
  var ord=T.map(function(t,i){return i;});
  view.sort(function(a,b){
    if(sort==='new')return (b.at||0)-(a.at||0)||T.indexOf(a)-T.indexOf(b);
    if(sort==='dl')return (b.dl||0)-(a.dl||0)||T.indexOf(a)-T.indexOf(b);
    if(sort==='title')return a.title.localeCompare(b.title,'ko');
    if(sort==='dur-d')return b.dur-a.dur;
    if(sort==='dur-a')return a.dur-b.dur;
    return T.indexOf(a)-T.indexOf(b);
  });
  $('count').textContent=view.length+'곡'+(view.length!==T.length?' / 전체 '+T.length+'곡':'');
  $('empty').hidden=view.length>0;
  var h='';
  view.forEach(function(t){
    h+='<li class="tr" id="t-'+t.id+'" data-id="'+t.id+'"><button type="button" class="pb" data-a="play" aria-label="재생">▶</button>'+
    '<div class="hd"><div class="nm">'+esc(t.title)+'</div><div class="sub"><em>'+esc(t.game)+'</em> · '+esc(t.desc)+' · 원작자 '+esc(t.author)+'</div></div><div class="rt"><div class="tm">'+fm(t.dur)+'</div><div class="dc" title="다운로드 수">⬇ <span>'+(t.dl||0)+'</span></div></div>'+
    '<div class="wf" data-a="seek"><canvas></canvas><div class="hov"></div></div>'+
    '<div class="cr"><b>표기</b> <span>'+esc(credit(t))+'</span></div><div class="act">'+t.moods.map(function(m){return '<button type="button" class="tag" data-k="mood" data-v="'+esc(m)+'">#'+esc(m)+'</button>';}).join('')+
    t.inst.map(function(m){return '<button type="button" class="tag" data-k="inst" data-v="'+esc(m)+'">#'+esc(m)+'</button>';}).join('')+
    (t.genre?'<button type="button" class="tag" data-k="genre" data-v="'+esc(t.genre)+'">#'+esc(t.genre)+'</button>':'')+'<span class="sp"></span>'+
    '<button type="button" class="btn" data-a="copy">표기 복사</button><a class="btn dl" href="'+t.file+'" download="'+esc(fname(t))+'">mp3 받기</a></div></li>';
  });
  $('list').innerHTML=h;
  [].forEach.call(document.querySelectorAll('.chip'),function(c){c.classList.toggle('on',sel[c.dataset.k]===c.dataset.v);});
  [].forEach.call(document.querySelectorAll('.tr'),function(r){draw(r);});
  paint();
}
function byId(id){return T.filter(function(t){return t.id===id;})[0];}
function draw(r,p){
  var t=byId(r.dataset.id),c=r.querySelector('canvas'),w=c.clientWidth||600,h=c.clientHeight||46,dpr=Math.min(2,window.devicePixelRatio||1);
  if(c.width!==w*dpr){c.width=w*dpr;c.height=h*dpr;}
  var x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
  var n=t.peaks.length,bw=w/n,pp=p||0;
  for(var i=0;i<n;i++){
    var v=t.peaks[i]/100*(h-4)/1,bh=Math.max(2,v),done=(i+.5)/n<=pp;
    x.fillStyle=done?'#ffd54a':'#3a3a3a';
    var rx=i*bw+bw*.18,rw=Math.max(1,bw*.64);
    x.fillRect(rx,(h-bh)/2,rw,bh);
  }
}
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
  $('pTitle').textContent=t.title;$('pGame').textContent=t.game+' · '+t.author;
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
    r.querySelector('.pb').textContent=on&&!au.paused?'❚❚':'▶';
    if(!on){var tt=byId(r.dataset.id);r.querySelector('.tm').textContent=fm(tt.dur);draw(r,0);}
  });
  $('pPlay').textContent=cur&&!au.paused?'❚❚':'▶';
}
function tick(){
  var d=au.duration||0,p=d?au.currentTime/d:0;
  $('pSeek').value=Math.round(p*1000);$('pTime').textContent=fm(au.currentTime)+' / '+fm(d);
  var r=document.getElementById('t-'+cur);if(r){draw(r,p);r.querySelector('.tm').textContent=fm(au.currentTime)+' / '+fm(d);}
}
window.addEventListener('resize',function(){[].forEach.call(document.querySelectorAll('.tr'),function(r){draw(r,r.dataset.id===cur&&au.duration?au.currentTime/au.duration:0);});});
})();
