'use strict';
const version='0.8.0',repoURL='https://github.com/grebenlabs/BusyasStory',siteURL='https://grebenlabs.github.io/BusyasStory/';
let remote='',statusNet='',request=0,expiry;
function validVersion(v){return typeof v==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v)}
function newer(){return validVersion(remote)&&remote.split('.').reduce((n,k,i)=>n||Number(k)-Number(version.split('.')[i]),0)>0}
function bell(){
 const b=$('#news');if(!b)return;
 b.setAttribute('aria-label',t('Обновления','Updates'));b.classList.toggle('badge',newer());
 b.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="#ffdb91"><path d="M4 17L6 14V9Q6 4 11 3V1H13V3Q18 4 18 9V14L20 17V19H4ZM9 20Q12 25 15 20Z"/></svg>'
}
function external(text,url){
 const a=document.createElement('a');a.textContent=text;a.href=url;a.rel='noopener noreferrer';a.target='_blank';
 if(window.PawsApp)a.onclick=e=>{e.preventDefault();PawsApp.openLink(url)};
 $('.panel').append(a)
}
function about(){
 panel(t('Об игре','About'),t('История Буси · 21 глава','Busya’s Story · 21 chapters')+'\nGREBEN GAMES · grebenlabs · '+version,[[t('Обновления','Updates'),updates],[t('Назад','Back'),settings]],'about');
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
 let started=false;
 btn.hidden=false;
 btn.style.cssText='position:absolute;inset:auto;display:grid;justify-items:center;gap:14px;background:none;border:0;color:#ffdea2;font:bold clamp(24px,6vmin,38px) Georgia;cursor:pointer';
 const logo=new Image();logo.src='../icon.png';logo.alt='';logo.style.cssText='width:min(26vmin,128px);border-radius:24%';
 const title=document.createElement('span');title.textContent=t('История Буси','Busya’s Story');
 const label=document.createElement('span');label.textContent=t('▶  Начать','▶  Start');label.style.cssText='font:bold 22px system-ui;background:#a33221;border:2px solid #ffc678;border-radius:12px;padding:12px 40px;color:#fff4db';
 btn.replaceChildren(logo,title,label);
 function hide(){btn.hidden=true;btn.style.display='none'}
 function play(){
  hide();started=true;v.muted=false;v.defaultMuted=false;
  if(v.error)return fallback();
  v.play().catch(()=>{if(ended||document.hidden||cover.dataset.alt)return;if(v.error)return fallback();started=false;btn.hidden=false;btn.style.display='grid';label.textContent=t('▶ Повторить','▶ Retry')})
 }
 v.onerror=()=>{if(started)fallback()};
 btn.onclick=()=>{play();enableAudio()};
 document.addEventListener('visibilitychange',()=>{if(started&&!ended&&!cover.dataset.alt){if(document.hidden)v.pause();else play()}});
 v.addEventListener('waiting',()=>setTimeout(()=>{if(started&&!ended&&!document.hidden&&v.readyState<2)fallback()},12000));
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('../sw.js').catch(()=>{})
})

