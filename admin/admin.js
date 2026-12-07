(function(){
'use strict';
var SB='https://kebsbuvuutilitwlvxzv.supabase.co',KEY='sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf',RK='mh.admin.refresh';
var DOMS=['frenchfries777.com','arenaclash.local','dumbduck.local'];
var tok='',uid='',base=[],rows={},busy=false,pend=null,wmMap={},wmMiss=false;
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
function start(){say('authMsg','총괄 개발자로 로그인됐어요.','ok');$('loginRow').hidden=true;$('logout').hidden=false;$('addBox').hidden=false;$('tagBox').hidden=false;$('verBox').hidden=false;$('editBox').hidden=false;return load();}
function load(){
  return Promise.all([fetch('../data/tracks.json?_='+Date.now()).then(function(r){return r.json();}),rest('mh_tracks?select=*&order=created_at.desc'),rest('mh_wm?select=id,code').catch(function(){wmMiss=true;return [];})]).then(function(a){
    base=a[0].tracks;rows={};a[1].forEach(function(r){rows[r.id]=r;});wmMap={};a[2].forEach(function(r){wmMap[r.id]=r.code;});hints();render();});
}
function view(){var out=[],seen={};
  Object.keys(rows).forEach(function(k){var r=rows[k];if(base.some(function(b){return b.id===k;}))return;out.push({id:k,title:r.title,game:r.game,desc:r.descr,genre:r.genre,moods:r.moods||[],author:r.author,inst:r.instruments||[],hidden:r.hidden,added:true,file:r.file});});
  out.sort(function(a,b){return rows[b.id].created_at<rows[a.id].created_at?-1:1;});
  base.forEach(function(b){var r=rows[b.id],t={id:b.id,title:b.title,game:b.game,desc:b.desc,genre:b.genre,moods:b.moods,author:'',inst:[],hidden:false,added:false};
    if(r){if(r.title)t.title=r.title;if(r.game)t.game=r.game;if(r.descr!=null)t.desc=r.descr;if(r.genre)t.genre=r.genre;if(r.moods)t.moods=r.moods;if(r.author)t.author=r.author;if(r.instruments)t.inst=r.instruments;t.hidden=!!r.hidden;}out.push(t);});
  out.forEach(function(t){t.moods=(t.moods||[]).slice();(t.inst||[]).concat(t.genre==='피아노'?['피아노']:[]).forEach(function(x){if(t.moods.indexOf(x)<0)t.moods.push(x);});delete t.inst;t.author=t.author||'Frenchfries777';t.genre=t.genre==='피아노'?'':(t.genre||'');});
  return out;}
function vals(k){var o={};view().forEach(function(t){if(k==='moods')(t.moods||[]).forEach(function(x){o[x]=(o[x]||0)+1;});else{var v=k==='game'?t.game:(k==='author'?t.author:t.genre);if(v)o[v]=(o[v]||0)+1;}});
  var D={genre:['클래식','네오클래식'],author:['Frenchfries777']}[k]||[];D.forEach(function(x){if(!o[x])o[x]=0;});if(k==='genre')delete o['피아노'];if(k==='genre')return D.concat(Object.keys(o).filter(function(x){return D.indexOf(x)<0;}).sort(function(x,y){return o[y]-o[x];}));return Object.keys(o).sort(function(x,y){return o[y]-o[x];});}
function inp(box){var g=box.closest('label')||box.parentNode;return g.querySelector('input');}
function sync(box){var i=inp(box),cur=box.dataset.k==='moods'?moods(i.value):[i.value.trim()];[].forEach.call(box.querySelectorAll('button'),function(b){b.classList.toggle('on',cur.indexOf(b.dataset.v)>=0);});}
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

/* 소리 안 워터마크: 곡마다 다른 번호를 새겨요(번호표는 mh_wm 표에 저장) */
function codeFor(id){if(wmMap[id])return wmMap[id];var used={};Object.keys(wmMap).forEach(function(k){used[wmMap[k]]=1;});
  for(var i=0;i<WM.CODES.length;i++)if(!used[WM.CODES[i]])return WM.CODES[i];throw new Error('워터마크 번호가 다 찼어요.');}
function wmBuf(bf,id){if(wmMiss)return Promise.reject(new Error('먼저 musichub-watermark.sql을 실행해 주세요.'));var code=codeFor(id);
  return WM.mark(bf,code,128).then(function(b){return b.arrayBuffer();}).then(function(o){return{buf:o,code:code};});}
function saveCode(id,code){if(wmMap[id]===code)return Promise.resolve();return rest('mh_wm',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:id,code:code})}).then(function(){wmMap[id]=code;});}
/* mp3 파일 정보(ID3v2.3)에 이름, 원작자, 저작권, 사이트 주소를 넣어요. 옛 ID3 머리말은 걷어 내고 새로 써요 */
var SITEURL='https://musichub.frenchfries777.com/';
function u16(str){var a=[0xFF,0xFE];for(var i=0;i<str.length;i++){var c=str.charCodeAt(i);a.push(c&255,c>>8);}return a;}
function frame(id,body){var n=body.length,h=[id.charCodeAt(0),id.charCodeAt(1),id.charCodeAt(2),id.charCodeAt(3),(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255,0,0];return h.concat(body);}
function tagMp3(buf,m){
  var u=new Uint8Array(buf),off=0;
  if(u[0]===0x49&&u[1]===0x44&&u[2]===0x33)off=10+((u[6]&127)<<21|(u[7]&127)<<14|(u[8]&127)<<7|(u[9]&127));
  var cm='Free music from Musichub ('+SITEURL+'#'+m.id+'). License: CC BY 4.0 - credit "'+m.author+'" and keep this notice.';
  var fr=[].concat(frame('TIT2',[1].concat(u16(m.title))),frame('TPE1',[1].concat(u16(m.author))),frame('TALB',[1].concat(u16('Musichub'))),
    frame('TCOP',[1].concat(u16('© 2026 Frenchfries777 · CC BY 4.0'))),
    frame('COMM',[1,101,110,103].concat(u16(''),[0,0],u16(cm))),
    frame('WOAS',Array.prototype.map.call(SITEURL+'#'+m.id,function(c){return c.charCodeAt(0);})));
  var n=fr.length,hd=[0x49,0x44,0x33,3,0,0,(n>>21)&127,(n>>14)&127,(n>>7)&127,n&127];
  return new Blob([new Uint8Array(hd.concat(fr)),u.subarray(off)],{type:'audio/mpeg'});}
function meta(id,title,author){return{id:id,title:title,author:author||'Frenchfries777'};}
window.__tagMp3=tagMp3;
function slug(s){return s.toLowerCase().replace(/\.mp3$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||('track-'+Date.now().toString(36));}
function chk(){$('aGo').disabled=busy||!(pend&&$('aTitle').value.trim()&&1);}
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
  var tg;
  say('aMsg','워터마크를 넣는 중… (곡 길이에 따라 잠시 걸려요)');var wc;f.arrayBuffer().then(function(bf){return wmBuf(bf,id);}).then(function(w){wc=w.code;tg=tagMp3(w.buf,meta(id,t,$('aAuthor').value.trim()));say('aMsg','올리는 중…');return ensure();}).then(function(){return fetch(SB+'/storage/v1/object/musichub/'+id+'.mp3',{method:'POST',headers:H({'Content-Type':'audio/mpeg','x-upsert':'false'}),body:tg});})
  .then(function(r){if(!r.ok)return r.json().then(function(j){throw new Error(j.message||('HTTP '+r.status));});})
  .then(function(){return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({id:id,title:t,game:$('aGame').value.trim()||'오리지널',descr:$('aDesc').value.trim(),genre:$('aGenre').value.trim()||null,moods:moods($('aMoods').value),author:$('aAuthor').value.trim()||'Frenchfries777',dur:pend.a.dur,size:tg.size,file:SB+'/storage/v1/object/public/musichub/'+id+'.mp3',peaks:pend.a.peaks})});})
  .then(function(){return saveCode(id,wc);})
  .then(function(){say('aMsg','올렸어요. 사이트에 바로 보여요.','ok');['aFile','aTitle','aGenre','aMoods','aDesc'].forEach(function(k){$(k).value='';});pend=null;return load();})
  .catch(function(e){say('aMsg','실패: '+(/author|schema cache/i.test(e.message)?'먼저 musichub-fields.sql을 실행해 주세요.':e.message),'err');}).then(function(){busy=false;chk();});}
function render(){var q=($('eq').value||'').trim().toLowerCase();
  if(!q){$('eList').innerHTML='<p class="small">곡 이름, 장르, 설명으로 검색하면 나타나요.</p>';return;}
  var L=view().filter(function(t){return !q||(t.title+' '+t.genre+' '+t.desc+' '+t.id).toLowerCase().indexOf(q)>=0;});
  if(!L.length){$('eList').innerHTML='<p class="small">맞는 곡이 없어요.</p>';return;}
  $('eList').innerHTML=L.map(function(t){
    return '<div class="er'+(t.hidden?' off':'')+'" data-id="'+esc(t.id)+'"><div class="hd2"><b>'+esc(t.title)+(t.hidden?' (숨김)':'')+'</b><span>'+esc(t.id)+'</span></div><div class="grid">'+
    '<label>이름<input type="text" data-f="title" value="'+esc(t.title)+'"></label>'+
    '<label>장르<input type="text" data-f="genre" value="'+esc(t.genre)+'"><span class="pk" data-k="genre"></span></label>'+
    '<label>분위기 (쉼표로 구분)<input type="text" data-f="moods" value="'+esc((t.moods||[]).join(', '))+'"><span class="pk" data-k="moods"></span></label>'+
    '<label>원작자<input type="text" data-f="author" value="'+esc(t.author)+'"><span class="pk" data-k="author"></span></label>'+
    '<label>출처 표시<input type="text" data-f="game" value="'+esc(t.game)+'"><span class="pk" data-k="game"></span></label>'+
    '<label class="wide">설명<input type="text" data-f="desc" value="'+esc(t.desc)+'"></label></div>'+
    '<div class="row cvr"><span class="cvp">'+(rows[t.id]&&rows[t.id].cover?'<img src="'+esc(rows[t.id].cover)+'" alt="">':'<em>자동 그림</em>')+'</span><label class="fl">앨범 그림 <input type="file" data-cover accept="image/*"></label>'+(rows[t.id]&&rows[t.id].cover?'<button class="btn warn" data-a="cvdel">자동 그림으로</button>':'')+'<span class="msg"></span></div>'+
    '<div class="row swp"><label class="fl">mp3 바꾸기 <input type="file" data-swap accept="audio/mpeg,.mp3"></label><span class="msg"></span></div>'+
    '<div class="row"><button class="btn dl" data-a="save">저장</button><button class="btn warn" data-a="del">'+(t.hidden?'되돌리기':(t.added?'삭제':'숨기기'))+'</button><span class="msg"></span></div></div>';}).join('');fillPk($('eList'));}
function edit(e){var b=e.target.closest('button[data-a]');if(!b||busy)return;
  var r=b.closest('.er'),id=r.dataset.id,t=view().filter(function(x){return x.id===id;})[0],m=r.querySelector('.msg');
  function fail(er){m.textContent='실패: '+(/author|schema cache/i.test(er.message)?'먼저 musichub-fields.sql을 실행해 주세요.':er.message);m.className='msg err';}
  function post(o){o.id=id;return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(o)});}
  if(b.dataset.a==='del'){
    if(t.hidden){busy=true;post({hidden:false}).then(load).catch(fail).then(function(){busy=false;});return;}
    if(b.dataset.arm!=='1'){b.dataset.arm='1';var o=b.textContent;b.textContent='정말 '+o+'?';setTimeout(function(){b.dataset.arm='';b.textContent=o;},4000);return;}
    busy=true;m.textContent='처리하는 중…';
    (t.added?rest('mh_tracks?id=eq.'+encodeURIComponent(id),{method:'DELETE'}).then(function(){return ensure().then(function(){return fetch(SB+'/storage/v1/object/musichub/'+id+'.mp3',{method:'DELETE',headers:H({})});});})
            :post({hidden:true})).then(load).catch(fail).then(function(){busy=false;});return;}
  var v={};[].forEach.call(r.querySelectorAll('input[data-f]'),function(i){v[i.dataset.f]=i.value.trim();});
  if(!v.title){m.textContent='이름은 비울 수 없어요.';m.className='msg err';return;}
  busy=true;m.textContent='저장하는 중…';m.className='msg';
  post({title:v.title,genre:v.genre||null,moods:moods(v.moods),author:v.author||'Frenchfries777',game:v.game||'오리지널',descr:v.desc}).then(function(){m.textContent='저장했어요. 사이트에 바로 보여요.';m.className='msg ok';rows[id]=Object.assign(rows[id]||{},{title:v.title,genre:v.genre||null,moods:moods(v.moods),author:v.author||'Frenchfries777',game:v.game||'오리지널',descr:v.desc});hints();}).catch(fail).then(function(){busy=false;});}

/* 이미 올린 곡(보관함)에 표기 넣기: 파일을 받아 표기를 쓰고 새 이름으로 올린 뒤 옛 파일을 지워요 */
function tagAll(){
  if(busy)return;var pre=SB+'/storage/v1/object/public/musichub/',list=Object.keys(rows).filter(function(k){return rows[k].file&&rows[k].file.indexOf(pre)===0;});
  if(!list.length){say('tMsg','보관함에 올린 곡이 없어요.');return;}
  busy=true;var i=0,ok=0;
  (function next(){if(i>=list.length){busy=false;say('tMsg','표기를 넣었어요: '+ok+'곡','ok');return;}
    var id=list[i++],r=rows[id],vt=view().filter(function(x){return x.id===id;})[0]||{};say('tMsg',(i)+'/'+list.length+' '+(vt.title||id)+'…');
    var name=id+'-'+Date.now().toString(36)+'.mp3',url=pre+name,tg;
    var wc;fetch(r.file).then(function(x){if(!x.ok)throw new Error('받기 실패');return x.arrayBuffer();}).then(function(bf){return wmMap[id]?{buf:bf,code:wmMap[id]}:wmBuf(bf,id);}).then(function(w){wc=w.code;tg=tagMp3(w.buf,meta(id,vt.title||id,vt.author));return ensure();})
    .then(function(){return fetch(SB+'/storage/v1/object/musichub/'+name,{method:'POST',headers:H({'Content-Type':'audio/mpeg','x-upsert':'false'}),body:tg});})
    .then(function(rs){if(!rs.ok)return rs.json().then(function(j){throw new Error(j.message||('HTTP '+rs.status));});})
    .then(function(){return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:id,file:url,size:tg.size})});})
    .then(function(){return saveCode(id,wc);})
    .then(function(){var old=r.file;rows[id].file=url;rows[id].size=tg.size;ok++;fetch(SB+'/storage/v1/object/musichub/'+old.slice(pre.length),{method:'DELETE',headers:H({})}).catch(function(){});})
    .catch(function(e){say('tMsg','멈췄어요: '+(vt.title||id)+' — '+e.message,'err');i=list.length+1;})
    .then(function(){if(i<=list.length)next();else if(i>list.length+0&&ok<list.length)busy=false;});})();
}
$('tagAll').onclick=tagAll;
function verify(){var f=$('vFile').files[0];if(!f||busy)return;busy=true;say('vMsg','파일을 여는 중…');$('vOut').innerHTML='';
  var cands=Object.keys(wmMap).map(function(k){return wmMap[k];});if(!cands.length)cands=WM.CODES.slice();
  var byCode={};Object.keys(wmMap).forEach(function(k){byCode[wmMap[k]]=k;});
  f.arrayBuffer().then(function(bf){return WM.decode(bf);}).then(function(d){say('vMsg','번호를 찾는 중…');
    return new Promise(function(ok){setTimeout(function(){ok(WM.identify(d.chans,d.sr,cands,512));},30);});})
  .then(function(b){var L=Object.keys(b).map(function(c){return[+c,b[c]];}).sort(function(x,y){return y[1]-x[1];}),t=L[0],n=L[1]||[0,0];
    var name=byCode[t[0]]?((view().filter(function(x){return x.id===byCode[t[0]];})[0]||{}).title||byCode[t[0]]):'(번호표에 없음)';
    var ok=t[1]>=0.5&&t[1]>=n[1]+0.08;
    $('vOut').innerHTML=ok?'<p class="msg ok"><b>이 사이트의 곡입니다: '+esc(name)+'</b><br><span class="small">번호 '+t[0]+' · 점수 '+t[1].toFixed(2)+' (다음 후보 '+n[1].toFixed(2)+')</span></p>'
      :'<p class="msg err"><b>워터마크를 못 찾았어요.</b><br><span class="small">없거나, 너무 짧거나(약 20초 미만), 음질이 많이 깎였을 수 있어요. 가장 가까운 후보: '+esc(name)+' · 점수 '+t[1].toFixed(2)+' (다음 '+n[1].toFixed(2)+')</span></p>';
    say('vMsg','');})
  .catch(function(e){say('vMsg','실패: '+e.message,'err');}).then(function(){busy=false;});}
$('vGo').onclick=verify;
$('login').onclick=login;$('logout').onclick=logout;$('pw').addEventListener('keydown',function(e){if(e.key==='Enter')login();});
$('aFile').addEventListener('change',onFile);$('aGo').onclick=add;['aTitle','aGenre'].forEach(function(k){$(k).addEventListener('input',chk);});
document.addEventListener('click',function(e){var b=e.target.closest('.pk button');if(!b)return;var box=b.parentNode,i=inp(box),v=b.dataset.v;
  if(box.dataset.k==='moods'){var m=moods(i.value),x=m.indexOf(v);if(x>=0)m.splice(x,1);else m.push(v);i.value=m.join(', ');}else i.value=v;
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
  var tg,vt=view().filter(function(x){return x.id===id;})[0]||{};
  var wc;analyze(f).then(function(x){a=x;m.textContent='워터마크를 넣는 중…';return f.arrayBuffer();}).then(function(bf){return wmBuf(bf,id);}).then(function(w){wc=w.code;tg=tagMp3(w.buf,meta(id,vt.title||id,vt.author));m.textContent='올리는 중…';return ensure();})
  .then(function(){return fetch(SB+'/storage/v1/object/musichub/'+name,{method:'POST',headers:H({'Content-Type':'audio/mpeg','x-upsert':'false'}),body:tg});})
  .then(function(rs){if(!rs.ok)return rs.json().then(function(j){throw new Error(j.message||('HTTP '+rs.status));});})
  .then(function(){return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:id,file:url,dur:a.dur,size:tg.size,peaks:a.peaks})});})
  .then(function(){return saveCode(id,wc);})
  .then(function(){rows[id]=Object.assign(rows[id]||{id:id},{file:url,dur:a.dur,size:tg.size,peaks:a.peaks});
    var pre=SB+'/storage/v1/object/public/musichub/';
    if(old&&old.indexOf(pre)===0)fetch(SB+'/storage/v1/object/musichub/'+old.slice(pre.length),{method:'DELETE',headers:H({})}).catch(function(){});
    m.textContent='바꿨어요('+Math.floor(a.dur/60)+':'+('0'+Math.round(a.dur%60)).slice(-2)+'). 사이트에 바로 보여요.';m.className='msg ok';inp.value='';})
  .catch(function(er){bad('실패: '+er.message);}).then(function(){busy=false;});});$('eq').addEventListener('input',function(){if(base.length)render();});
/* 앨범 그림: 가운데를 정사각형으로 잘라 600px JPG로 줄여 올려요 (총괄 개발자만 저장돼요) */
function squareJpg(f){return new Promise(function(ok,no){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var m=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement('canvas');c.width=c.height=600;
  c.getContext('2d').drawImage(im,(im.naturalWidth-m)/2,(im.naturalHeight-m)/2,m,m,0,0,600,600);URL.revokeObjectURL(u);c.toBlob(function(b){b?ok(b):no(new Error('그림을 바꾸지 못했어요.'));},'image/jpeg',.86);};im.onerror=function(){no(new Error('이미지를 읽을 수 없어요.'));};im.src=u;});}
function cvErr(e){return /cover|schema cache|mime/i.test(e.message)?'먼저 musichub-covers.sql을 실행해 주세요.':e.message;}
$('eList').addEventListener('change',function(e){var inp=e.target.closest('input[data-cover]');if(!inp||busy)return;
  var f=inp.files[0],r=inp.closest('.er'),id=r.dataset.id,m=r.querySelector('.cvr .msg');if(!f)return;
  if(!/^image\//.test(f.type)){m.textContent='이미지 파일만 올릴 수 있어요.';m.className='msg err';inp.value='';return;}
  busy=true;m.className='msg';m.textContent='올리는 중…';
  var name='covers/'+id+'-'+Date.now().toString(36)+'.jpg',url=SB+'/storage/v1/object/public/musichub/'+name,old=rows[id]&&rows[id].cover;
  squareJpg(f).then(function(b){return ensure().then(function(){return fetch(SB+'/storage/v1/object/musichub/'+name,{method:'POST',headers:H({'Content-Type':'image/jpeg','x-upsert':'false'}),body:b});});})
  .then(function(rs){if(!rs.ok)return rs.json().then(function(j){throw new Error(j.message||('HTTP '+rs.status));});})
  .then(function(){return rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:id,cover:url})});})
  .then(function(){rows[id]=Object.assign(rows[id]||{id:id},{cover:url});var pre=SB+'/storage/v1/object/public/musichub/';if(old&&old.indexOf(pre)===0)fetch(SB+'/storage/v1/object/musichub/'+old.slice(pre.length),{method:'DELETE',headers:H({})}).catch(function(){});
    var cp=r.querySelector('.cvp');cp.innerHTML='<img src="'+esc(url)+'" alt="">';m.textContent='그림을 바꿨어요. 사이트에 바로 보여요.';m.className='msg ok';inp.value='';})
  .catch(function(er){m.textContent='실패: '+cvErr(er);m.className='msg err';}).then(function(){busy=false;});});
$('eList').addEventListener('click',function(e){var b=e.target.closest('button[data-a="cvdel"]');if(!b||busy)return;e.stopPropagation();
  var r=b.closest('.er'),id=r.dataset.id,m=r.querySelector('.cvr .msg'),old=rows[id]&&rows[id].cover;if(!old)return;
  if(b.dataset.arm!=='1'){b.dataset.arm='1';var o=b.textContent;b.textContent='정말 지울까요?';setTimeout(function(){b.dataset.arm='';b.textContent=o;},4000);return;}
  busy=true;m.textContent='처리하는 중…';m.className='msg';
  rest('mh_tracks',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:id,cover:null})})
  .then(function(){var pre=SB+'/storage/v1/object/public/musichub/';if(old.indexOf(pre)===0)fetch(SB+'/storage/v1/object/musichub/'+old.slice(pre.length),{method:'DELETE',headers:H({})}).catch(function(){});rows[id].cover=null;r.querySelector('.cvp').innerHTML='<em>자동 그림</em>';b.remove();m.textContent='자동 그림으로 돌렸어요.';m.className='msg ok';})
  .catch(function(er){m.textContent='실패: '+cvErr(er);m.className='msg err';}).then(function(){busy=false;});},true);
restore();
})();
