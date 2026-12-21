'use strict';
const version='0.8.5',repoURL='https://github.com/grebenlabs/BusyasStory',siteURL='https://grebenlabs.github.io/BusyasStory/';
let remote='',statusNet='',request=0,expiry;
function validVersion(v){return typeof v==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v)}
function newer(){return validVersion(remote)&&remote.split('.').reduce((n,k,i)=>n||Number(k)-Number(version.split('.')[i]),0)>0}
function bell(){
 const b=$('#news');if(!b)return;
 b.setAttribute('aria-label',t('Обновления','Updates'));b.classList.toggle('badge',newer());
 b.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="#ffdb91"><path d="M4 17L6 14V9Q6 4 11 3V1H13V3Q18 4 18 9V14L20 17V19H4ZM9 20Q12 25 15 20Z"/></svg>';b.append(document.createTextNode(t('Обновления','Updates')));b.style.cssText='gap:6px;padding:0 12px;font-size:16px;'+(newer()?'background:#a63123':'')
}
function external(text,url){
 const a=document.createElement('a');a.textContent=text;a.href=url;a.rel='noopener noreferrer';a.target='_blank';
 if(window.PawsApp)a.onclick=e=>{e.preventDefault();PawsApp.openLink(url)};
 $('.panel').append(a)
}
function about(){
 panel(t('Об игре','About'),t('История Буси · 21 глава','Busya’s Story · 21 chapters')+'\nGREBEN GAMES · grebenlabs · '+version,[[t('Обновления','Updates'),updates],[t('Назад','Back'),settings]],'about');
 external(t('Обратная связь','Feedback')+' ↗',siteURL+'feedback.html?platform='+(window.PawsApp?'android':'web')+'&lang='+t('ru','en'))
 external('GitHub · grebenlabs/BusyasStory ↗',repoURL)
}
function updates(){
 const failed=statusNet==='fail'||navigator.onLine===false;
 let text=t('Версия ','Version ')+version;
 if(newer())text+=t(' · Доступна ',' · Available ')+remote;
 if(failed)text+=t('\nНет связи с сервером. Можно продолжать играть.','\nServer unavailable. You can keep playing.')+(newer()?t(' Данные прошлой проверки.',' Last known release.'):'');
 else if(statusNet==='busy')text+=t('\nПроверяем…','\nChecking…');
 else if(!newer()&&statusNet==='ok')text+=t('\nУстановлена последняя версия.','\nUp to date.');
 panel(t('Обновления','Updates'),text,[[failed?t('Повторить','Retry'):t('Проверить обновления','Check for updates'),checkVersion],[t('Назад','Back'),home]],'updates');
 if(newer()&&!failed&&statusNet==='ok')external(window.PawsApp?t('Скачать APK','Download APK'):t('Обновить игру','Update game'),window.PawsApp?siteURL+'BusyasStory-'+remote+'.apk':siteURL+'play/?v='+remote);
 external('GitHub ↗',repoURL)
}
window.versionResult=(id,v)=>{
 if(id!==request||statusNet!=='busy')return;
 clearTimeout(expiry);statusNet=validVersion(v)?'ok':'fail';
 if(statusNet==='ok'){remote=v;prefs.set('release',v)}
 bell();if(dialog==='updates')updates()
};
function checkVersion(){
 if(statusNet==='busy')return;
 const id=++request;statusNet='busy';if(dialog==='updates')updates();
 if(navigator.onLine===false)return versionResult(id,'');
 expiry=setTimeout(()=>versionResult(id,''),5900);
 if(window.PawsApp){try{PawsApp.check(id)}catch(e){versionResult(id,'')}return}
 const abort=new AbortController();setTimeout(()=>abort.abort(),4800);
 fetch(siteURL+'version.json?t='+Date.now(),{cache:'no-store',signal:abort.signal}).then(r=>r.ok?r.json():{}).then(o=>versionResult(id,o.version)).catch(()=>versionResult(id,''))
}
addEventListener('offline',()=>{statusNet='busy';versionResult(request,'')});
addEventListener('online',checkVersion);
addEventListener('DOMContentLoaded',()=>{
 remote=prefs.get('release')||'';bell();
 const cover=$('#intro'),v=cover.querySelector('video'),btn=cover.querySelector('button');
 frame.inert=true;frame.style.visibility='hidden';
 let ended=false;
 function finish(){
 if(ended)return;ended=true;cover.remove();frame.inert=false;frame.style.visibility='';window.introActive=false;enableAudio();checkVersion()
 }
 v.onended=finish;
 function fallback(){if(ended||cover.dataset.alt)return;cover.dataset.alt='1';v.hidden=true;btn.hidden=true;const b=document.createElement('strong');b.textContent='GREBEN GAMES';b.style.cssText='color:#ffcb33;font:bold 9vmin sans-serif';cover.append(b);setTimeout(finish,6230)}
 v.style.visibility='hidden';let started=false;
 btn.hidden=false;
 btn.style.cssText='position:absolute;inset:auto;display:grid;justify-items:center;gap:14px;background:none;border:0;color:#ffdea2;font:bold clamp(24px,6vmin,38px) Georgia;cursor:pointer';
 const logo=new Image();logo.src='../icon.png';logo.alt='';logo.style.cssText='width:min(26vmin,128px);border-radius:24%';
 const title=document.createElement('span');title.textContent=t('История Буси','Busya’s Story');
 const label=document.createElement('span');label.textContent=t('▶  Начать','▶  Start');label.style.cssText='font:bold 22px system-ui;background:#a33221;border:2px solid #ffc678;border-radius:12px;padding:12px 40px;color:#fff4db';
 const launch=document.createElement('section');
 launch.id='launch';
 const style=document.createElement('style');
 style.textContent=`
 #launch{position:absolute;inset:0;overflow:auto;touch-action:pan-y;background:linear-gradient(#0b152186,#101c2bdd 67%,#0b1521),url(menu.webp) 63% center/cover;color:#ffedcf;text-align:center;font:600 16px/1.35 system-ui}
 #launch *{touch-action:pan-y}
 #launch article{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(7px,1.8vh,19px);padding:max(15px,env(safe-area-inset-top)) 12px max(16px,env(safe-area-inset-bottom))}
 #launch small{letter-spacing:.3em;color:#ffcf86;font-weight:800}
 #launch img{width:min(33vw,19vh,154px);border:3px solid #ffdc95;border-radius:25%;box-shadow:0 10px 32px #0007}
 #launch strong{font:bold clamp(28px,9vw,54px)/1 Georgia;color:#ffe0a2;text-shadow:0 4px #673220}
 #launch button{position:static;background:linear-gradient(#c54b30,#992b1c);color:#fff3dd;font:bold 23px system-ui;border:2px solid #ffc678;box-shadow:0 5px #61261b;width:min(86vw,350px);padding:13px}
 #launch div{max-width:460px}#launch a{display:inline-block;padding:6px 8px;color:#ffebc8;text-underline-offset:4px}
 #launch aside{color:#ffda8b;font-size:14px}
 @media(orientation:landscape) and (max-height:520px){
 #launch article{display:grid;grid-template-columns:25% 65%;grid-template-rows:auto auto auto auto auto auto;gap:5px 16px;justify-items:center}
 #launch img{grid-area:1/1/7/2;width:min(20vw,42vh)}
 #launch strong{font-size:30px}#launch button{padding:7px;width:75%}#launch{font-size:14px}}
 @media(orientation:landscape){#launch aside{display:none}}
 `;
 launch.innerHTML='<article><small>GREBEN GAMES</small><img src="../icon.png" alt=""><strong>'+title.textContent+'</strong><div>'+t('Помоги Бусе достать вкусняшки и поймать рыжего Лео!','Help Busya find treats and catch Leo the ginger cat!')+'</div><footer>0.8.5　·　WEB　·　RU / EN</footer><div><a href="../#install">'+t('Как установить','Installation')+'</a><a href="../BusyasStory-0.8.5.apk" download>'+t('Скачать APK','Get APK')+'</a><a href="https://github.com/grebenlabs/BusyasStory">GitHub</a><br><a href="../feedback.html?lang='+t('ru','en')+'">'+t('Обратная связь','Feedback')+'</a><a href="../feedback.html?lang='+t('ru','en')+'#bug">'+t('Сообщить об ошибке','Report a bug')+'</a></div><aside>↻ '+t('Поверните телефон горизонтально','Turn your phone sideways')+'</aside></article>';
 document.head.append(style);cover.append(launch);
 btn.style.cssText='';btn.textContent=label.textContent;
 launch.querySelector('footer').before(btn);
 function hide(){launch.style.display='none';btn.hidden=true;window.dispatchEvent(new Event('resize'))}
 function play(){
  hide();v.style.visibility='visible';started=true;v.muted=false;v.defaultMuted=false;
  if(v.error)return fallback();
  v.play().catch(()=>{if(ended||document.hidden||cover.dataset.alt)return;if(v.error)return fallback();started=false;btn.hidden=false;launch.style.display='';window.dispatchEvent(new Event('resize'));btn.textContent=t('▶ Повторить','▶ Retry')})
 }
 v.onerror=()=>{if(started)fallback()};
 btn.onclick=()=>{play();enableAudio()};
 document.addEventListener('visibilitychange',()=>{if(started&&!ended&&!cover.dataset.alt){if(document.hidden)v.pause();else play()}});
 v.addEventListener('waiting',()=>setTimeout(()=>{if(started&&!ended&&!document.hidden&&v.readyState<2)fallback()},12000));
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('../sw.js').catch(()=>{})
})



addEventListener('DOMContentLoaded',()=>{
 const tip=document.getElementById('rotate');
 const portrait=matchMedia('(orientation:portrait)');
 function orient(){
  tip.style.cssText='position:fixed;bottom:max(5vh,env(safe-area-inset-bottom));left:5%;width:90%;z-index:20000;pointer-events:none;text-align:center;display:'+(portrait.matches&&!document.querySelector('#launch')?.offsetWidth?'block':'none');
  tip.innerHTML='<div style="display:inline-flex;gap:12px;align-items:center;padding:12px 18px;border:2px solid #ffc777;border-radius:16px;background:#172534fa;color:#fff4db;font:bold clamp(15px,4vw,21px) system-ui;box-shadow:0 4px 20px #0008"><span style="font-size:36px;color:#ffca66">↻</span><span>'+t('Поверните телефон<br>горизонтально','Turn your phone<br>sideways')+'</span></div>'
 }
 orient();portrait.addListener(orient);addEventListener('resize',orient);
 new MutationObserver(orient).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})

