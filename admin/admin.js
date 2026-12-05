(function(){
'use strict';
var REPO='frenchfries777mc/musichub',API='https://api.github.com/repos/'+REPO+'/contents/',TK='mh.admin.token';
var tok='',data=null,sha='',busy=false,pend=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function say(id,t,c){var e=$(id);e.textContent=t||'';e.className='msg'+(c?' '+c:'');}
function gh(path,opt){opt=opt||{};opt.headers={'Authorization':'Bearer '+tok,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
  return fetch(API+path,opt).then(function(r){return r.json().then(function(j){if(!r.ok){var e=new Error(j.message||('HTTP '+r.status));e.status=r.status;throw e;}return j;});});}
function u8(b64){var s=atob(b64.replace(/\n/g,'')),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new TextDecoder().decode(a);}
function b64text(t){var a=new TextEncoder().encode(t),s='';for(var i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s);}
function b64file(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]);};r.onerror=no;r.readAsDataURL(f);});}
function load(){
  return gh('data/tracks.json?ref=main&_='+Date.now()).then(function(j){sha=j.sha;data=JSON.parse(u8(j.content));});
}
function save(msg){
  return gh('data/tracks.json',{method:'PUT',body:JSON.stringify({message:msg,content:b64text(JSON.stringify(data)),sha:sha,branch:'main'})}).then(function(j){sha=j.content.sha;});
}
function login(){
  tok=$('tok').value.trim()||tok;if(!tok){say('authMsg','토큰을 넣어 주세요.','err');return;}
  say('authMsg','확인하는 중…');
  gh('').then(function(){return gh('data/tracks.json?ref=main');}).then(function(){return fetch('https://api.github.com/repos/'+REPO,{headers:{Authorization:'Bearer '+tok}}).then(function(r){return r.json();});})
  .then(function(r){if(!r.permissions||!r.permissions.push)throw new Error('이 토큰에는 쓰기 권한이 없어요.');try{localStorage.setItem(TK,tok);}catch(e){}return load();})
  .then(function(){say('authMsg','로그인됐어요. 곡 '+data.tracks.length+'개','ok');$('tok').value='';$('tok').hidden=true;$('login').hidden=true;$('logout').hidden=false;$('addBox').hidden=false;$('editBox').hidden=false;hints();render();})
  .catch(function(e){say('authMsg',(e.status===401?'토큰이 맞지 않아요.':e.message),'err');});
}
function logout(){tok='';try{localStorage.removeItem(TK);}catch(e){}location.reload();}
function hints(){
  var g={},m={};data.tracks.forEach(function(t){g[t.genre]=1;t.moods.forEach(function(x){m[x]=1;});});
  $('dlGenre').innerHTML=Object.keys(g).map(function(x){return '<option value="'+esc(x)+'">';}).join('');
  $('dlMood').innerHTML=Object.keys(m).map(function(x){return '<option value="'+esc(x)+'">';}).join('');
}
function moods(s){return s.split(/[,，、]/).map(function(x){return x.trim();}).filter(Boolean);}
/* 파일에서 길이와 파형 계산 */
function analyze(file){
  return file.arrayBuffer().then(function(buf){
    var AC=window.AudioContext||window.webkitAudioContext,c=new AC();
    return new Promise(function(ok,no){c.decodeAudioData(buf,ok,no);}).then(function(ab){
      var n=ab.length,ch=ab.numberOfChannels,mono=new Float32Array(n);
      for(var k=0;k<ch;k++){var d=ab.getChannelData(k);for(var i=0;i<n;i++)mono[i]+=d[i]/ch;}
      var N=120,pk=[];
      for(var b=0;b<N;b++){var s=Math.floor(b*n/N),e=Math.floor((b+1)*n/N),sum=0;for(var j=s;j<e;j++)sum+=mono[j]*mono[j];pk.push(Math.sqrt(sum/Math.max(1,e-s)));}
      var mx=Math.max.apply(null,pk)||1;pk=pk.map(function(v){return Math.max(4,Math.round(100*Math.pow(v/mx,.8)));});
      try{c.close();}catch(e){}
      return{dur:Math.round(ab.duration*10)/10,peaks:pk};
    });
  });
}
function slug(s){return s.toLowerCase().replace(/\.mp3$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||('track-'+Date.now().toString(36));}
function chk(){$('aGo').disabled=busy||!(pend&&$('aTitle').value.trim()&&$('aGenre').value.trim());}
function onFile(){
  var f=$('aFile').files[0];pend=null;chk();if(!f)return;
  if(!/\.mp3$/i.test(f.name)&&f.type!=='audio/mpeg'){say('aMsg','mp3 파일만 올릴 수 있어요.','err');return;}
  if(f.size>45*1024*1024){say('aMsg','파일이 너무 커요(45MB 이하).','err');return;}
  say('aMsg','파형을 만드는 중…');
  analyze(f).then(function(a){pend={file:f,a:a};if(!$('aTitle').value)$('aTitle').value=f.name.replace(/\.mp3$/i,'').replace(/[_-]+/g,' ');say('aMsg',Math.floor(a.dur/60)+':'+('0'+Math.round(a.dur%60)).slice(-2)+' · 준비됐어요','ok');chk();})
  .catch(function(){say('aMsg','이 파일은 읽을 수 없어요.','err');});
}
function add(){
  if(!pend||busy)return;busy=true;chk();
  var t=$('aTitle').value.trim(),f=pend.file,id='original-'+slug(f.name),used=data.tracks.some(function(x){return x.id===id;});
  if(used)id+='-'+Date.now().toString(36).slice(-4);
  say('aMsg','올리는 중… (파일 크기에 따라 조금 걸려요)');
  b64file(f).then(function(c){return gh('audio/'+id+'.mp3',{method:'PUT',body:JSON.stringify({message:'곡 파일 추가: '+t,content:c,branch:'main'})});})
  .then(function(){return load();})
  .then(function(){
    data.tracks.unshift({id:id,title:t,game:$('aGame').value.trim()||'오리지널',desc:$('aDesc').value.trim(),genre:$('aGenre').value.trim(),moods:moods($('aMoods').value),dur:pend.a.dur,size:f.size,file:'audio/'+id+'.mp3',peaks:pend.a.peaks});
    return save('곡 추가: '+t);})
  .then(function(){say('aMsg','올렸어요. 사이트에는 몇 분 뒤에 보여요.','ok');['aFile','aTitle','aGenre','aMoods','aDesc'].forEach(function(k){$(k).value='';});pend=null;hints();render();})
  .catch(function(e){say('aMsg','실패: '+e.message,'err');})
  .then(function(){busy=false;chk();});
}
function render(){
  var q=($('eq').value||'').trim().toLowerCase();
  $('eList').innerHTML=data.tracks.filter(function(t){return !q||(t.title+' '+t.genre+' '+t.desc).toLowerCase().indexOf(q)>=0;}).map(function(t){
    return '<div class="er" data-id="'+t.id+'"><div class="hd2"><b>'+esc(t.title)+'</b><span>'+t.id+'</span></div><div class="grid">'+
    '<label>이름<input type="text" data-f="title" value="'+esc(t.title)+'"></label>'+
    '<label>장르<input type="text" data-f="genre" list="dlGenre" value="'+esc(t.genre)+'"></label>'+
    '<label>분위기 (쉼표로 구분)<input type="text" data-f="moods" list="dlMood" value="'+esc(t.moods.join(', '))+'"></label>'+
    '<label>출처 표시<input type="text" data-f="game" value="'+esc(t.game)+'"></label>'+
    '<label class="wide">설명<input type="text" data-f="desc" value="'+esc(t.desc)+'"></label></div>'+
    '<div class="row"><button class="btn dl" data-a="save">저장</button><button class="btn warn" data-a="del">삭제</button><span class="msg"></span></div></div>';
  }).join('');
}
function edit(e){
  var b=e.target.closest('button[data-a]');if(!b||busy)return;
  var r=b.closest('.er'),t=data.tracks.filter(function(x){return x.id===r.dataset.id;})[0],m=r.querySelector('.msg');
  if(b.dataset.a==='del'){
    if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='정말 삭제?';setTimeout(function(){b.dataset.arm='';b.textContent='삭제';},4000);return;}
    busy=true;m.textContent='지우는 중…';
    load().then(function(){data.tracks=data.tracks.filter(function(x){return x.id!==t.id;});return save('곡 삭제: '+t.title);})
    .then(function(){return gh(t.file+'?ref=main').then(function(j){return gh(t.file,{method:'DELETE',body:JSON.stringify({message:'곡 파일 삭제: '+t.title,sha:j.sha,branch:'main'})});}).catch(function(){});})
    .then(function(){hints();render();})
    .catch(function(er){m.textContent='실패: '+er.message;m.className='msg err';}).then(function(){busy=false;});
    return;
  }
  var v={};[].forEach.call(r.querySelectorAll('input[data-f]'),function(i){v[i.dataset.f]=i.value.trim();});
  if(!v.title||!v.genre){m.textContent='이름과 장르는 비울 수 없어요.';m.className='msg err';return;}
  busy=true;m.textContent='저장하는 중…';m.className='msg';
  load().then(function(){var x=data.tracks.filter(function(y){return y.id===t.id;})[0];if(!x)throw new Error('곡이 이미 없어요.');
    x.title=v.title;x.genre=v.genre;x.moods=moods(v.moods);x.game=v.game||'오리지널';x.desc=v.desc;return save('곡 정보 수정: '+v.title);})
  .then(function(){m.textContent='저장했어요. 사이트에는 몇 분 뒤에 보여요.';m.className='msg ok';hints();})
  .catch(function(er){m.textContent='실패: '+er.message;m.className='msg err';}).then(function(){busy=false;});
}
$('login').onclick=login;$('logout').onclick=logout;$('tok').addEventListener('keydown',function(e){if(e.key==='Enter')login();});
$('aFile').addEventListener('change',onFile);$('aGo').onclick=add;['aTitle','aGenre'].forEach(function(k){$(k).addEventListener('input',chk);});
$('eList').addEventListener('click',edit);$('eq').addEventListener('input',function(){if(data)render();});
try{var s=localStorage.getItem(TK);if(s){tok=s;login();}}catch(e){}
})();
