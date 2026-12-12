/* 색: frenchfries777.com 의 화면 설정(쿠키 ffth)을 그대로 따라요. */
(function(){try{
  var T=['dark','light','yellow','red','blue'],v='';
  try{v=localStorage.getItem('ff.theme')||'';}catch(e){}
  if(T.indexOf(v)<0){var m=document.cookie.match(/(?:^|; )ffth=([a-z]+)/);v=m?m[1]:'';}
  if(T.indexOf(v)<0)v='dark';
  var h=document.documentElement,lt=(v==='light'||v==='yellow');
  h.setAttribute('data-st',lt?'light':'dark');
  if(v==='yellow'||v==='red'||v==='blue')h.setAttribute('data-sa',v);else h.removeAttribute('data-sa');
  window.addEventListener('DOMContentLoaded',function(){var mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=lt?'#f6f3ec':'#0e0e0e';});
}catch(e){}})();
