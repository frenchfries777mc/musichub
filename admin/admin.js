(function(){
'use strict';
var SB='https://kebsbuvuutilitwlvxzv.supabase.co',KEY='sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf',RK='mh.admin.refresh';
var DOMS=['frenchfries777.com','arenaclash.local','dumbduck.local'];
var tok='',uid='',base=[],rows={},busy=false,pend=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function say(id,t,c){var e=$(id);e.textContent=t||'';e.className='msg'+(c?' '+c:'');}
function H(x){var h={apikey:KEY,Authorization:'Bearer '+(tok||KEY)};for(var k in x)h[k]=x[k];return h;}
var rtok='',rp=null;
function expSoon(){try{var e=JSON.parse(atob(tok.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp;return e*1000-Date.now()<120000;}catch(x){return true;}}
function ensure(){if(!tok||!expSoon())return Promise.resolve();if(rp)return rp;
  var r=rtok;try{r=localStorage.getItem(RK)||rtok;}catch(e){}
  rp=auth({refresh_token:r},'refresh_token').then(function(x){rp=null;if(!x.ok)throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');tok=x.j.access_token;rtok=x.j.refresh_token;try{localStorage.setItem(RK,rtok);}catch(e){}},function(e){rp=null;throw e;});return rp;}
function rest(path,opt){opt=opt||{};return ensure().then(function(){opt.headers=H(opt.headers||{});return rest0(path,opt);});}
function rest0(path,opt){
  return fetch(SB+'/rest/v1/'+path,opt).then(function(r){return r.text().then(function(t){var j=t?JSON.parse(t):null;if(!r.ok){var e=new Error((j&&j.message)||('HTTP '+r.status));e.status=r.status;throw e;}return j;});});}
function auth(body,q){return fetch(SB+'/auth/v1/token?grant_type='+q,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j};});});}
function idLocal(u){return String(u).toLowerCase().replace(/[^a-z0-9_]/g,'');}
function fin(j){tok=j.access_token;rtok=j.refresh_token;uid=j.user.id;try{localStorage.setItem(RK,j.refresh_token);}catch(e){}
  return rest('ff_devs?select=role&user_id=eq.'+uid).then(function(r){if(!r||!r[0]||r[0].role!=='owner'){tok='';try{localStorage.removeItem(RK);}catch(e){}throw new Error('총괄 개발자 계정만 쓸 수 있어요.');}});}
function login(){
  var id=$('uid').value.trim(),pw=$('pw').value;if(!id||!pw){say('authMsg','아이디와 비밀번호를 넣어 주세요.','err');return;}
  say('authMsg','확인하는 중…');var l=idLocal(id),i=0;
  (function next(){if(i>=DOMS.length){say('authMsg','아이디나 비밀번호가 맞지 않아요.','err');return;}
    auth({email:l+'@'+DOMS[i++],password:pw},'password').then(function(r){if(!r.ok)return next();return fin(r.j).then(start);}).catch(function(e){say('authMsg',e.message,'err');});})();
}
function restore(){var r;try{r=localStorage.getItem(RK);}catch(e){}if(!r)return;
  auth({refresh_token:r},'refresh_token').then(function(x){if(!x.ok){try{localStorage.removeItem(RK);}catch(e){}return;}return fin(x.j).then(start);}).catch(function(){});}
function logout(){tok='';try{localStorage.removeItem(RK);}catch(e){}location.reload();}
function start(){say('authMsg','총괄 개발자로 로그인됐어요.','ok');$('loginRow').hidden=true;$('logout').hidden=false;$('addBox').hidden=false;$('editBox').hidden=false;return load();}
function load(){
  return Promise.all([fetch('../data/tracks.json?_='+Date.now()).then(function(r){return r.json();}),rest('mh_tracks?select=*&order=created_at.desc')]).then(function(a){
    base=a[0].tracks;rows={};a[1].forEach(function(r){rows[r.id]=r;});hints();render();});
}
function view(){var out=[],seen={};
  Object.keys(rows).forEach(function(k){var r=rows[k];if(base.some(function(b){return b.id===k;}))return;out.push({id:k,title:r.title,game:r.game,desc:r.descr,genre:r.genre,moods:r.moods||[],author:r.author,inst:r.instruments||[],hidden:r.hidden,added:true,file:r.file});});
  out.sort(function(a,b){return rows[b.id].created_at<rows[a.id].created_at?-1:1;});
  base.forEach(function(b){var r=rows[b.id],t={id:b.id,title:b.title,game:b.game,desc:b.desc,genre:b.genre,moods:b.moods,author:'',inst:[],hidden:false,added:false};
    if(r){if(r.title)t.title=r.title;if(r.game)t.game=r.game;if(r.descr!=null)t.desc=r.descr;if(r.genre)t.genre=r.genre;if(r.moods)t.moods=r.moods;if(r.author)t.author=r.author;if(r.instruments)t.inst=r.instruments;t.hidden=!!r.hidden;}out.push(t);});
  out.forEach(function(t){t.inst=(t.inst||[]).slice();if(t.genre==='피아노'){t.genre='';if(t.inst.indexOf('피아노')<0)t.inst.push('피아노');}t.author=t.author||'Frenchfries777';t.genre=t.genre||'';});
  return out;}
function vals(k){var o={};view().forEach(function(t){if(k==='moods'||k==='inst')(t[k==='inst'?'inst':'moods']||[]).forEach(function(x){o[x]=(o[x]||0)+1;});else{var v=k==='game'?t.game:(k==='author'?t.author:t.genre);if(v)o[v]=(o[v]||0)+1;}});
  var D={genre:['클래식','네오클래식'],inst:['피아노'],author:['Frenchfries777']}[k]||[];D.forEach(function(x){if(!o[x])o[x]=0;});return Object.keys(o).sort(function(x,y){return o[y]-o[x];});}
function inp(box){var g=box.closest('label')||box.parentNode;return g.querySelector('input');}
function sync(box){var i=inp(box),cur=(box.dataset.k==='moods'||box.dataset.k==='inst')?moods(i.value):[i.value.trim()];[].forEach.call(box.querySelectorAll('button'),function(b){b.classList.toggle('on',cur.indexOf(b.dataset.v)>=0);});}
function fillPk(root){[].forEach.call((root||document).querySelectorAll('.pk'),function(box){var L=vals(box.dataset.k);box.innerHTML=L.map(function(v){return '<button type="button" data-v="'+esc(v)+'">'+esc(v)+'</button>';}).join('');sync(box);});}
function hints(){fillPk();}
function moods(s){return s.split(/[,，、]/).map(function(x){return x.trim();}).filter(Boolean);}
function analyze(file){
  return file.arrayBuffer().then(function(buf){var AC=window.AudioContext||window.webkitAudioContext,c=new AC();
    return new Promise(function(ok,no){c.decodeAudioData(buf,ok,no);}).then(function(ab){
      var n=ab.length,ch=ab.numberOfChannels,mono=new Float32Array(n);
      for(var k=0;k<ch;k++){var d=ab.getChannelData(k);for(var i=0;i<n;i++)mono[i]+=d[i]/ch;}
      var N=120,pk=[];for(var b=0;b<N;b++){var s=Math.floor(b*n/N),e=Math.floor((b+1)*n/N),sum=0;for(var j=s;j<e;j++)sum+=mono[j]*mono[j];pk.push(Math.sqrt(sum/Math.max(1,e-s)));}
      var mx=Math.max.apply(null,pk)||1;pk=pk.map(function(v){return Math.max(4,Math.round(100*Math.pow(v/mx,.8)));});
      try{c.close();}catch(e){}return{dur:Math.round(ab.duration*10)/10,peaks:pk};});});}
function slug(s){return s.toLowerCase().replace(/\.mp3$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||('track-'+Date.now().toString(36));}
function chk(){$('aGo').disabled=busy||!(pend&&$('aTitle').value.trim()&&($('aGenre').value.trim()||$('aInst').value.trim()));}
function onFile(){var f=$('aFile').files[0];pend=null;chk();if(!f)return;
  if(!/\.mp3$/i.test(f.name)&&f.type!=='audio/mpeg'){say('aMsg','mp3 파일만 올릴 수 있어요.','err');return;}
  if(f.size>50*1024*1024){say('aMsg','파일이 너무 커요(50MB 이하).','err');return;}
  say('aMsg','파형을 만드는 중…');
  analyze(f).then(function(a){pend={file:f,a:a};if(!$('aTitle').value)$('aTitle').value=f.name.replace(/\.mp3$/i,'').replace(/[_-]+/g,' ');say('aMsg',Math.floor(a.dur/60)+':'+('0'+Math.round(a.dur%60)).slice(-2)+' · 준비됐어요','ok');chk();})
  .catch(function(){say('aMsg','이 파일은 읽을 수 없어요.','err');});}
function add(){if(!pend||busy)return;busy=true;chk();
  var f=pend.file,t=$('aTitle').value.trim(),id='original-'+slug(f.name);
  if(view().some(function(x){return x.id===id;}))id+='-'+Date.now().toString(36).slice(-4);
  say('aMsg','올리는 중…');
  ensure().then(function(){return fetch(SB+'/storage/v1/object/musichub/'+id+'.mp3',{method:'POST',headers:H({'Content-Type':'audio/mpeg','x-upsert':'false'}),body:f});})
  .then(function(r){if(!r.ok)return r.json().then(function(j){throw new Error(j.message||('HTTP '+r.status));});})
  .then(function(){return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({id:id,title:t,game:$('aGame').value.trim()||'오리지널',descr:$('aDesc').value.trim(),genre:$('aGenre').value.trim()||null,moods:moods($('aMoods').value),instruments:moods($('aInst').value),author:$('aAuthor').value.trim()||'Frenchfries777',dur:pend.a.dur,size:f.size,file:SB+'/storage/v1/object/public/musichub/'+id+'.mp3',peaks:pend.a.peaks})});})
  .then(function(){say('aMsg','올렸어요. 사이트에 바로 보여요.','ok');['aFile','aTitle','aGenre','aMoods','aInst','aDesc'].forEach(function(k){$(k).value='';});pend=null;return load();})
  .catch(function(e){say('aMsg','실패: '+(/author|instruments|schema cache/i.test(e.message)?'먼저 musichub-fields.sql을 실행해 주세요.':e.message),'err');}).then(function(){busy=false;chk();});}
function render(){var q=($('eq').value||'').trim().toLowerCase();
  if(!q){$('eList').innerHTML='<p class="small">곡 이름, 장르, 설명으로 검색하면 나타나요.</p>';return;}
  var L=view().filter(function(t){return !q||(t.title+' '+t.genre+' '+t.desc+' '+t.id).toLowerCase().indexOf(q)>=0;});
  if(!L.length){$('eList').innerHTML='<p class="small">맞는 곡이 없어요.</p>';return;}
  $('eList').innerHTML=L.map(function(t){
    return '<div class="er'+(t.hidden?' off':'')+'" data-id="'+esc(t.id)+'"><div class="hd2"><b>'+esc(t.title)+(t.hidden?' (숨김)':'')+'</b><span>'+esc(t.id)+'</span></div><div class="grid">'+
    '<label>이름<input type="text" data-f="title" value="'+esc(t.title)+'"></label>'+
    '<label>장르<input type="text" data-f="genre" value="'+esc(t.genre)+'"><span class="pk" data-k="genre"></span></label>'+
    '<label>분위기 (쉼표로 구분)<input type="text" data-f="moods" value="'+esc((t.moods||[]).join(', '))+'"><span class="pk" data-k="moods"></span></label>'+
    '<label>악기 (쉼표로 구분)<input type="text" data-f="inst" value="'+esc((t.inst||[]).join(', '))+'"><span class="pk" data-k="inst"></span></label>'+
    '<label>원작자<input type="text" data-f="author" value="'+esc(t.author)+'"><span class="pk" data-k="author"></span></label>'+
    '<label>출처 표시<input type="text" data-f="game" value="'+esc(t.game)+'"><span class="pk" data-k="game"></span></label>'+
    '<label class="wide">설명<input type="text" data-f="desc" value="'+esc(t.desc)+'"></label></div>'+
    '<div class="row swp"><label class="fl">mp3 바꾸기 <input type="file" data-swap accept="audio/mpeg,.mp3"></label><span class="msg"></span></div>'+
    '<div class="row"><button class="btn dl" data-a="save">저장</button><button class="btn warn" data-a="del">'+(t.hidden?'되돌리기':(t.added?'삭제':'숨기기'))+'</button><span class="msg"></span></div></div>';}).join('');fillPk($('eList'));}
function edit(e){var b=e.target.closest('button[data-a]');if(!b||busy)return;
  var r=b.closest('.er'),id=r.dataset.id,t=view().filter(function(x){return x.id===id;})[0],m=r.querySelector('.msg');
  function fail(er){m.textContent='실패: '+(/author|instruments|schema cache/i.test(er.message)?'먼저 musichub-fields.sql을 실행해 주세요.':er.message);m.className='msg err';}
  function post(o){o.id=id;return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(o)});}
  if(b.dataset.a==='del'){
    if(t.hidden){busy=true;post({hidden:false}).then(load).catch(fail).then(function(){busy=false;});return;}
    if(b.dataset.arm!=='1'){b.dataset.arm='1';var o=b.textContent;b.textContent='정말 '+o+'?';setTimeout(function(){b.dataset.arm='';b.textContent=o;},4000);return;}
    busy=true;m.textContent='처리하는 중…';
    (t.added?rest('mh_tracks?id=eq.'+encodeURIComponent(id),{method:'DELETE'}).then(function(){return ensure().then(function(){return fetch(SB+'/storage/v1/object/musichub/'+id+'.mp3',{method:'DELETE',headers:H({})});});})
            :post({hidden:true})).then(load).catch(fail).then(function(){busy=false;});return;}
  var v={};[].forEach.call(r.querySelectorAll('input[data-f]'),function(i){v[i.dataset.f]=i.value.trim();});
  if(!v.title||!(v.genre||moods(v.inst).length)){m.textContent='이름과, 장르나 악기 중 하나는 비울 수 없어요.';m.className='msg err';return;}
  busy=true;m.textContent='저장하는 중…';m.className='msg';
  post({title:v.title,genre:v.genre||null,moods:moods(v.moods),instruments:moods(v.inst),author:v.author||'Frenchfries777',game:v.game||'오리지널',descr:v.desc}).then(function(){m.textContent='저장했어요. 사이트에 바로 보여요.';m.className='msg ok';rows[id]=Object.assign(rows[id]||{},{title:v.title,genre:v.genre||null,moods:moods(v.moods),instruments:moods(v.inst),author:v.author||'Frenchfries777',game:v.game||'오리지널',descr:v.desc});hints();}).catch(fail).then(function(){busy=false;});}
$('login').onclick=login;$('logout').onclick=logout;$('pw').addEventListener('keydown',function(e){if(e.key==='Enter')login();});
$('aFile').addEventListener('change',onFile);$('aGo').onclick=add;['aTitle','aGenre','aInst'].forEach(function(k){$(k).addEventListener('input',chk);});
document.addEventListener('click',function(e){var b=e.target.closest('.pk button');if(!b)return;var box=b.parentNode,i=inp(box),v=b.dataset.v;
  if(box.dataset.k==='moods'||box.dataset.k==='inst'){var m=moods(i.value),x=m.indexOf(v);if(x>=0)m.splice(x,1);else m.push(v);i.value=m.join(', ');}else i.value=v;
  sync(box);i.dispatchEvent(new Event('input',{bubbles:true}));});
document.addEventListener('input',function(e){var l=e.target.closest&&e.target.closest('label');if(l){var bx=l.querySelector('.pk');if(bx)sync(bx);}});
$('eList').addEventListener('click',edit);
$('eList').addEventListener('change',function(e){var inp=e.target.closest('input[data-swap]');if(!inp||busy)return;
  var f=inp.files[0],r=inp.closest('.er'),id=r.dataset.id,m=r.querySelector('.swp .msg');if(!f)return;
  function bad(t){m.textContent=t;m.className='msg err';inp.value='';}
  if(!/\.mp3$/i.test(f.name)&&f.type!=='audio/mpeg')return bad('mp3 파일만 올릴 수 있어요.');
  if(f.size>50*1024*1024)return bad('파일이 너무 커요(50MB 이하).');
  busy=true;m.className='msg';m.textContent='파형을 만드는 중…';
  var name=id+'-'+Date.now().toString(36)+'.mp3',url=SB+'/storage/v1/object/public/musichub/'+name,old=rows[id]&&rows[id].file,a;
  analyze(f).then(function(x){a=x;m.textContent='올리는 중…';return ensure();})
  .then(function(){return fetch(SB+'/storage/v1/object/musichub/'+name,{method:'POST',headers:H({'Content-Type':'audio/mpeg','x-upsert':'false'}),body:f});})
  .then(function(rs){if(!rs.ok)return rs.json().then(function(j){throw new Error(j.message||('HTTP '+rs.status));});})
  .then(function(){return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:id,file:url,dur:a.dur,size:f.size,peaks:a.peaks})});})
  .then(function(){rows[id]=Object.assign(rows[id]||{id:id},{file:url,dur:a.dur,size:f.size,peaks:a.peaks});
    var pre=SB+'/storage/v1/object/public/musichub/';
    if(old&&old.indexOf(pre)===0)fetch(SB+'/storage/v1/object/musichub/'+old.slice(pre.length),{method:'DELETE',headers:H({})}).catch(function(){});
    m.textContent='바꿨어요('+Math.floor(a.dur/60)+':'+('0'+Math.round(a.dur%60)).slice(-2)+'). 사이트에 바로 보여요.';m.className='msg ok';inp.value='';})
  .catch(function(er){bad('실패: '+er.message);}).then(function(){busy=false;});});$('eq').addEventListener('input',function(){if(base.length)render();});
restore();
})();
