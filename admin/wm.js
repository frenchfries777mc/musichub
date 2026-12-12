/* Musichub 워터마크 (소리 안에 곡 번호를 새기고 읽는 도구). 새 곡을 올릴 때와 번호 확인 때만 써요. */
(function(root){
'use strict';
var N=2048,H=1024,SEG=30,MAGIC=0xF777;
var PN=[1, 1, 1, -1, 1, 1, 1, 1, 1, -1, 1, 1, -1, -1, -1, 1, -1, 1, -1, -1, 1, 1, -1, -1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, 1, 1, -1, -1, -1, -1, -1, -1, 1, 1, -1, -1, -1, 1, -1, -1, -1, 1, 1, 1, -1, 1, -1, -1, -1, 1, -1, -1, 1, 1, -1, 1, -1, 1, 1, -1, 1, -1, -1, -1, -1, -1, -1, 1, -1, 1, -1, 1, -1, 1, -1, -1, 1, 1, 1, -1, -1, 1, -1, 1, 1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1, 1, 1, 1, -1, 1, 1, -1, -1, 1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1, 1, -1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, -1, 1, 1, 1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1, 1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, -1, -1, 1, -1, -1, -1, 1, -1, -1, -1, -1, -1, 1, -1, 1, 1, 1, 1, -1, 1, -1, 1, 1, 1, -1, -1, -1, -1, 1, -1, -1, -1, 1, -1, -1, 1, -1, -1, -1, 1, -1, -1, -1, 1, -1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1, -1, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, -1, 1, 1, 1, 1, -1, -1, -1, -1, -1, 1, 1, 1, -1, 1, -1, 1, 1, 1, -1, 1, -1, 1, -1, 1, -1, 1, 1, 1, -1, 1, 1, 1, -1, -1, -1, -1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1, -1, 1, -1, 1, -1, -1, -1, 1];
var CODES=[4702, 35219, 26417, 15863, 39560, 27036, 23695, 38497, 50229, 50026, 53677, 55686, 24654, 10531, 21065, 13972, 47728, 7515, 27990, 20954, 13864, 34800, 20284, 46308, 28313, 32418, 16544, 9661, 50571, 41617, 42363, 57274, 4501, 21683, 37239, 38675, 42546, 63321, 3498, 60519, 30149, 22315, 18513, 31696, 7928, 51738, 31340, 3840, 42719, 8423, 333, 35881, 29494, 6246, 10948, 41812, 17159, 56566, 8219, 15692, 7709, 59583, 47879, 54274, 35023, 59080, 39224, 4783, 19369, 33944, 53221, 48363, 63839, 53959, 13282, 627, 55052, 10126, 15409, 62110, 59850, 40385, 28709, 28611, 41398, 36686, 57600, 22781, 11866, 26866, 11129, 34820, 18397, 60948, 37950, 1218, 23904, 51572, 20206, 17528, 9301, 45629, 33516, 18322, 55985, 3252, 63399, 62896, 7076, 31251, 43820, 30985, 3623, 29435, 48126, 44156, 62830, 63530, 47317, 57449, 12488, 17988, 41899, 46029, 45123, 48274];
var WIN=new Float64Array(N);for(var i=0;i<N;i++)WIN[i]=Math.sqrt(0.5-0.5*Math.cos(2*Math.PI*i/N));
var COS=new Float64Array(N/2),SIN=new Float64Array(N/2);for(i=0;i<N/2;i++){COS[i]=Math.cos(2*Math.PI*i/N);SIN[i]=-Math.sin(2*Math.PI*i/N);}
var REV=new Uint16Array(N);for(i=0;i<N;i++){var r=0,x=i;for(var b=0;b<11;b++){r=(r<<1)|(x&1);x>>=1;}REV[i]=r;}
function fft(re,im,inv){
  for(var i=0;i<N;i++){var j=REV[i];if(j>i){var t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
  for(var len=2;len<=N;len<<=1){var h=len>>1,st=N/len;
    for(var s=0;s<N;s+=len){for(var k=0;k<h;k++){var wr=COS[k*st],wi=inv?-SIN[k*st]:SIN[k*st];
      var a=s+k,b=a+h,xr=re[b]*wr-im[b]*wi,xi=re[b]*wi+im[b]*wr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;}}}
}
function band(sr){var lo=Math.floor(1000*N/sr),hi=Math.floor(9000*N/sr),v=new Float64Array(hi-lo);for(var i=0;i<v.length;i++)v[i]=PN[i>>1];return{lo:lo,hi:hi,v:v};}
function bitsOf(code){var b=[],i;for(i=15;i>=0;i--)b.push((MAGIC>>i)&1);for(i=15;i>=0;i--)b.push((code>>i)&1);return b;}
/* chans: Float32Array 여러 개. 메모리를 아끼려고 같은 배열 안에서 고쳐 쓰고(제자리), 그 배열을 돌려줘요.
   onp(0~1)를 주면 진행률을 알리고 가끔 화면에 숨 쉴 틈을 줘서 긴 곡에서도 멈추지 않아요 */
function embedAsync(chans,sr,code,a,onp){
  a=a||0.10;var bits=bitsOf(code),bd=band(sr),len=chans[0].length,nf=1+Math.ceil((len-N)/H),nc=chans.length,c=0,t=0;
  var re=new Float64Array(N),im=new Float64Array(N),carry=new Float64Array(H),x=chans[0];
  return new Promise(function(done){
    function step(){var end=Math.min(nf,t+120);
      for(;t<end;t++){var o=t*H,s=bits[Math.floor(t/SEG)%32]?1:-1;
        for(var i=0;i<N;i++){var p=o+i;re[i]=(p<len?x[p]:0)*WIN[i];im[i]=0;}
        fft(re,im,false);
        for(var k=bd.lo;k<bd.hi;k++){var g=1+a*s*bd.v[k-bd.lo];re[k]*=g;im[k]*=g;if(k>0&&k<N/2){re[N-k]*=g;im[N-k]*=g;}}
        fft(re,im,true);
        for(i=0;i<H;i++){var q=o+i;if(q<len)x[q]=carry[i]+re[i]/N*WIN[i];}
        for(i=0;i<H;i++)carry[i]=re[H+i]/N*WIN[H+i];}
      if(onp)onp((c+t/nf)/nc);
      if(t<nf){setTimeout(step,0);return;}
      var o2=nf*H;for(var j=0;j<H;j++){var q2=o2+j;if(q2<len)x[q2]=carry[j];}
      c++;if(c<nc){x=chans[c];t=0;carry.fill(0);setTimeout(step,0);}else done(chans);}
    step();});
}
function embed(chans,sr,code,a){var res=null;embedAsync(chans,sr,code,a).then(function(r){res=r;});return res;}
function stat(chans,off,sr){
  var bd=band(sr),len=chans[0].length-off,nf=Math.floor((len-N)/H)+1;if(nf<1)return new Float64Array(0);
  var re=new Float64Array(N),im=new Float64Array(N),n=bd.hi-bd.lo,L=new Float64Array(n),R=new Float64Array(n),res=new Float64Array(nf),nc=chans.length;
  for(var t=0;t<nf;t++){var o=off+t*H;
    for(var i=0;i<N;i++){var m=0;for(var c=0;c<nc;c++)m+=chans[c][o+i];re[i]=m/nc*WIN[i];im[i]=0;}
    fft(re,im,false);
    for(i=0;i<n;i++){var k=bd.lo+i;L[i]=Math.log(Math.sqrt(re[k]*re[k]+im[k]*im[k])+1e-9);}
    var mean=0,cnt=0,sum=0,sq=0,w=0;
    for(i=5;i<n-5;i++){var sm=0;for(var d=-4;d<=4;d++)sm+=L[i+d];sm/=9;var rr=L[i]-sm;sum+=rr;sq+=rr*rr;w+=rr*bd.v[i];cnt++;}
    mean=sum/cnt;var sd=Math.sqrt(Math.max(0,sq/cnt-mean*mean));res[t]=(w/cnt)/(sd+1e-9);}
  return res;
}
/* codes: 후보 번호 배열. {번호:점수} 를 돌려줘요 */
function identify(chans,sr,codes,step,onp){
  step=step||512;var best={},cw={},ci,i;
  for(ci=0;ci<codes.length;ci++){best[codes[ci]]=0;cw[codes[ci]]=bitsOf(codes[ci]).map(function(b){return b?1:-1;});}
  for(var sh=0;sh<H;sh+=step){var c=stat(chans,sh,sr);if(onp)onp(sh/H);
    for(var so=0;so<SEG;so+=2){var nseg=Math.floor((c.length-so)/SEG);if(nseg<17)continue;
      var sums=new Float64Array(nseg),nn=0;for(i=0;i<nseg;i++){var s=0;for(var j=0;j<SEG;j++)s+=c[so+i*SEG+j];sums[i]=s;nn+=s*s;}
      var nrm=Math.sqrt(nn)*Math.sqrt(nseg)+1e-12;
      for(var cyc=0;cyc<32;cyc++){for(ci=0;ci<codes.length;ci++){var cd=codes[ci],w=cw[cd],acc=0;
        for(i=0;i<nseg;i++)acc+=sums[i]*w[(i+cyc)%32];acc=Math.abs(acc)/nrm;if(acc>best[cd])best[cd]=acc;}}}}
  return best;
}
/* mp3 머리에서 표본 속도 읽기 */
function mp3Rate(buf){var u=new Uint8Array(buf),i=0;
  if(u[0]===0x49&&u[1]===0x44&&u[2]===0x33)i=10+((u[6]&127)<<21|(u[7]&127)<<14|(u[8]&127)<<7|(u[9]&127));
  for(;i<u.length-4;i++){if(u[i]===0xFF&&(u[i+1]&0xE0)===0xE0){var ver=(u[i+1]>>3)&3,sr=(u[i+2]>>2)&3;if(ver===1||sr===3)continue;
    var t=[44100,48000,32000];var r=t[sr];return ver===3?r:(ver===2?r/2:r/4);}}
  return 44100;}
function decode(buf){var sr=mp3Rate(buf),AC=root.AudioContext||root.webkitAudioContext,c;
  try{c=new AC({sampleRate:sr});}catch(e){c=new AC();}
  return c.decodeAudioData(buf.slice(0)).then(function(ab){var ch=[];for(var i=0;i<ab.numberOfChannels;i++)ch.push(ab.getChannelData(i));try{c.close();}catch(e){}return{chans:ch,sr:ab.sampleRate};});}
function toInt16(f,s,e){var o=new Int16Array(e-s);for(var i=s;i<e;i++){var v=Math.max(-1,Math.min(1,f[i]));o[i-s]=v<0?v*32768:v*32767;}return o;}
function encode(chans,sr,kbps,onp){var L=root.lamejs;if(!L)return Promise.reject(new Error('mp3 만드는 도구를 못 받았어요.'));
  var nc=chans.length>1?2:1,enc=new L.Mp3Encoder(nc,sr,kbps||128),out=[],B=1152*20,n=chans[0].length,i=0;
  return new Promise(function(ok,no){
    function step(){try{var end=Math.min(n,i+B*8);
      for(;i<end;i+=B){var e=Math.min(n,i+B),l=toInt16(chans[0],i,e),d=nc>1?enc.encodeBuffer(l,toInt16(chans[1],i,e)):enc.encodeBuffer(l);if(d.length)out.push(new Uint8Array(d));}
      if(onp)onp(Math.min(1,i/n));
      if(i<n){setTimeout(step,0);return;}
      var f=enc.flush();if(f.length)out.push(new Uint8Array(f));ok(new Blob(out,{type:'audio/mpeg'}));}catch(e){no(e);}}
    step();});}
/* 곡 하나를 풀 때 필요한 메모리(MB)와, 이 기기에서 안전한 한도(MB) */
function memNeed(dur,sr,ch){return Math.round(dur*sr*ch*4/1048576);}
function memLimit(){var d=(typeof navigator!=='undefined'&&navigator.deviceMemory)||0;return d?d*256:1200;}
/* 풀어 둔 소리 d({chans,sr}) 에 워터마크를 넣어 mp3(Blob)로. d 는 제자리에서 바뀌어요 */
function markDec(d,code,kbps,onp){return embedAsync(d.chans,d.sr,code,0.10,function(p){if(onp)onp(p*0.5);}).then(function(){return encode(d.chans,d.sr,kbps||128,function(p){if(onp)onp(0.5+p*0.5);});});}
function mark(buf,code,kbps,onp){return decode(buf).then(function(d){return markDec(d,code,kbps,onp);});}
root.WM={CODES:CODES,embed:embed,embedAsync:embedAsync,identify:identify,decode:decode,encode:encode,mark:mark,markDec:markDec,memNeed:memNeed,memLimit:memLimit,stat:stat};
if(typeof module!=='undefined')module.exports=root.WM;
})(typeof window!=='undefined'?window:globalThis);
