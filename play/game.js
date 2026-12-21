'use strict';
const $=s=>document.querySelector(s), frame=$('#frame'), menu=$('#menu'),hud=$('#hud'),modal=$('#modal'),ctx=$('canvas').getContext('2d');
let marginX=0;
function resize(){
 if(!innerHeight||!innerWidth)return;
 const scale=Math.min(innerWidth/960,innerHeight/540);
 marginX=Math.max(0,Math.ceil((innerWidth/scale-960)/2));
 const w=960+2*marginX;
 frame.style.width=w+'px';
 frame.style.setProperty('--pad',marginX+'px');
 frame.style.setProperty('--reach',Math.min(50,marginX*.55)+'px');
 frame.style.transform='translate(-50%,-50%) scale('+scale+')';
 if(ctx.canvas.width!==w){ctx.canvas.width=w;ctx.setTransform(1,0,0,1,marginX,0)}
}
onresize=resize;resize();
const prefs={get(k){try{return localStorage.getItem('paws.'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('paws.'+k,v)}catch(e){}}};
let en=prefs.get('lang')==='en',sound=prefs.get('sound')!=='off',music=prefs.get('music')!=='off',audio;
const t=(ru,eng)=>en?eng:ru;
function wake(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch(e){}}
function note(f,d=.12,volume=.06,mus=false){if(!audio||(!mus&&!sound))return;const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;o.type=mus?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.001,n);g.gain.linearRampToValueAtTime(volume,n+.015);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(audio.destination);o.start(n);o.stop(n+d+.01)}
const buffers={},positions={menu:0,play:0};
let voice=null, asleep=false;
async function prepareMusic(){
 wake();
 if(!audio)return;
 await Promise.all(Object.entries(encodedMusic).map(async ([name,data])=>{
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  const buffer=await audio.decodeAudioData(bytes.buffer);
  // Blend the tail into the extrapolated opening over the last 8 ms.
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
   const pcm=buffer.getChannelData(ch), count=Math.round(buffer.sampleRate*.008);
   for(let j=0;j<count;j++){
    const mix=(1-Math.cos(Math.PI*j/(count-1)))/2;
    const i=pcm.length-count+j;
    pcm[i]+=mix*(pcm[0]-pcm[i]);
   }
  }
  buffers[name]=buffer;syncTrack();
 }));
}
function syncTrack(){
 const name=!window.introActive&&music&&!asleep&&!document.hidden&&!(screen==='play'&&dialog)?screen:null;
 if(!audio||audio.state!=='running'||(voice&&voice.name===name))return;
 const now=audio.currentTime;
 if(voice){
  const v=voice;positions[v.name]=(now-v.start+v.offset)%v.source.buffer.duration;
  v.gain.gain.cancelScheduledValues(now);v.gain.gain.setValueAtTime(.34*Math.min(1,(now-v.start)/.09),now);
  v.gain.gain.linearRampToValueAtTime(0,now+.09);v.source.stop(now+.1);voice=null;
 }
 if(!name||!buffers[name])return;
 const source=audio.createBufferSource(),gain=audio.createGain(),offset=positions[name];
 source.buffer=buffers[name];source.loop=true;source.connect(gain);gain.connect(audio.destination);
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.34,now+.09);
 source.onended=()=>{source.disconnect();gain.disconnect()};source.start(now,offset);
 voice={name,source,gain,start:now,offset};
}
function enableAudio(){if(!document.hidden){asleep=false;wake();syncTrack()}}
document.addEventListener('pointerdown',enableAudio,{passive:true});
document.addEventListener('keydown',enableAudio);
window.gameWake=enableAudio;
const images={};const names=['menu','room0','room1','room2','dog','stride','cabinet','drawer','chair','board','leash','plaid','room4','room5','bag','keys','ball','wagon','room6','room7','room8','trash','ripped','slipper','dispenser','watching','reading','table','line','sofa','duck','tin','bunny','train','accordion','hedgehog','basket','nest','leo','leoUp'];
const ready=Promise.all(names.map(k=>new Promise((ok,fail)=>{let a=images[k]=new Image();a.onload=ok;a.onerror=fail;a.src=k+(['menu','room0','room1','room2','room4','room5','room6','room7','room8'].includes(k)?'.webp':'.png')})));
let room=0,x=120,y=449,vy=0,ground=true,face=1,pull=0,grip=false,riding=false,done=false,clock=0,roll=0,screen='menu',dialog='';
const FLOOR=449,pressed=new Set(),codes={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyE:'bite'};
const input=new Map();function down(id,a){if(input.has(id)||dialog||screen!=='play'||fun.sleep)return;input.set(id,a);pressed.add(a);if(a==='jump'&&ground&&!(room>=3&&puzzle.moving)){vy=-475;ground=false;note(310)}if(a==='bite')grab()}
function up(id){let a=input.get(id);input.delete(id);if(![...input.values()].includes(a)){pressed.delete(a);if(a==='bite'){grip=false;if(puzzle)puzzle.moving=''}}}
function clear(){input.clear();pressed.clear();grip=false;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
function point(){prefs.set('stage',room)}
function enter(n){room=n;newPuzzle();freshFun();x=n===2?90:130;y=FLOOR;vy=0;ground=true;face=1;pull=0;riding=false;roll=0;done=false;clear();screen='play';dialog='';modal.hidden=true;menu.hidden=true;hud.hidden=false;point();hint();note(440)}
function start(n){ready.then(()=>enter(n)).catch(()=>panel(t('Ошибка загрузки','Loading error'),t('Закрой и открой игру.','Close and reopen the game.'),[[t('Назад','Back'),home]]))}
function home(){clear();screen='menu';dialog='';hud.hidden=true;modal.hidden=true;menu.hidden=false;menuUI()}
function panel(title,body,buttons,id='info'){clear();dialog=id;modal.hidden=false;let p=$('.panel');p.classList.remove('chapter-grid');p.replaceChildren();let h=document.createElement('h1');h.textContent=title;p.append(h);if(body){let v=document.createElement('p');v.textContent=body;p.append(v)}for(const [label,fn] of buttons){let b=document.createElement('button');b.textContent=label;b.onclick=fn;p.append(b)}}
function resume(){dialog='';modal.hidden=true}
function pause(){if(screen==='play'&&!dialog)panel(t('Пауза','Paused'),'',[[t('Продолжить','Resume'),resume],[t('С начала комнаты','Restart room'),()=>enter(room)],[t('В главное меню','Main menu'),home]],'pause')}
window.gameBack=()=>{if(window.introActive)return true;if(dialog==='end'){home();return true}if(dialog){if(screen==='play')resume();else home();return true}if(screen==='play'){pause();return true}return false};
window.gameSleep=()=>{clear();pause();asleep=true;syncTrack();if(audio)audio.suspend().catch(()=>{})};document.addEventListener('visibilitychange',()=>{if(document.hidden)gameSleep();else enableAudio()});window.addEventListener('blur',()=>{clear();pause()});
function saved(){return Math.max(0,Math.min(34,prefs.get("stage")==="complete20"?32:prefs.get('stage')==='complete17'?23:prefs.get('stage')==='complete15'?17:prefs.get('stage')==='complete7'?9:prefs.get('stage')==='complete'?6:prefs.get('stage')==='finished'?3:Math.floor(Number(prefs.get('stage'))||0)))}
function menuUI(){
 const buttons=$('#buttons'), tools=$('#tools'), title=$('#gameTitle');
 buttons.replaceChildren();tools.replaceChildren();document.documentElement.lang=en?'en':'ru';
 title.textContent=t('История','Busya’s');
 const subtitle=document.createElement('strong');subtitle.textContent=t('Буси','Story');title.append(subtitle);document.title=t('История Буси','Busya’s Story');
 function add(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
 const cont=prefs.get('stage')!==null&&prefs.get('stage')!=='complete21';
 add(buttons,cont?t('Продолжить','Continue'):t('Играть','Play'),()=>start(cont?saved():0));
 add(buttons,t('Выбор глав','Chapters'),chooseChapter);
 add(buttons,t('Как играть','How to play'),()=>panel(t('Как играть','How to play'),t('Стрелки — идти. Кнопка с зубами — схватить. Держи её и пяться, чтобы тянуть предмет. ↗ — прыгнуть. Нос — взять след. ? — подсказка. За косточку прыгай. Тише, если растёт шкала шума! Прогресс сохраняется при входе в комнату.','Arrows to walk. Hold the teeth button and walk backwards to pull. Tap ↗ to jump. Nose to sniff, ? for help. Jump for bones. Stay quiet if noise rises. Each room is a checkpoint.'),[[t('Понятно','Got it'),home]]));
 for(const english of [false,true]){const b=add(tools,english?'EN':'RU',()=>{en=english;prefs.set('lang',en?'en':'ru');menuUI()});b.setAttribute('aria-label',english?'English':'Русский');b.setAttribute('aria-pressed',english===en)}
 add(tools,'★ '+boneCount()+'/21',wardrobe);dressMenu();add(tools,"",updates).id="news";bell();add(tools,'⚙',settings).setAttribute('aria-label',t('Настройки','Settings'))
}
function settings(){panel(t('Настройки','Settings'),'GREBEN GAMES · 0.8.3',[[t('Об игре','About'),about],[t('Звуки','Effects')+' · '+(sound?t('вкл','on'):t('выкл','off')),()=>{sound=!sound;prefs.set('sound',sound?'on':'off');note(440);settings()}],[t('Музыка','Music')+' · '+(music?t('вкл','on'):t('выкл','off')),()=>{music=!music;prefs.set('music',music?'on':'off');syncTrack();settings()}],[t('Назад','Back'),home],...(window.PawsApp?[[t('Выход','Exit'),()=>PawsApp.closeGame()]]:[])])}
function controls(){for(const [a,s,l,top] of [['left','◀',24,457],['right','▶',98,457],['bite','',800,457],['jump','↗',874,457],['pause','Ⅱ',895,12]]){
 let b=document.createElement('button');b.className='round';b.dataset.action=a;b.setAttribute('aria-label',a);b.textContent=s;if(['left','right','jump'].includes(a)){const path={left:'M27 5 8 16l19 11Z',right:'M8 5 27 16 8 27Z',jump:'M4 25Q9 6 24 12l-1-7 10 10-13 5 3-5Q13 11 7 27Z'}[a];b.innerHTML='<svg width="33" height="32" viewBox="0 0 36 32"><path fill="#ffe9bd" d="'+path+'"/></svg>'}if(a==='bite')b.innerHTML='<svg width="36" height="30" viewBox="0 0 36 30" aria-hidden="true"><path fill="#ffe9bd" d="M2 4 Q19 0 34 9 L32 13 28 11 26 16 23 10 19 9 17 14 14 8 10 7 8 12 5 7Z M5 22 9 18 12 22 16 18 19 22 23 19 26 22 32 17 31 23 Q13 33 5 25Z"/></svg>';Object.assign(b.style,{left:l+'px',top:top+'px'});if(a==='pause'){b.style.width=b.style.height='47px';b.onclick=pause}else{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');down(e.pointerId,a)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{up(e.pointerId);b.classList.remove('held')}}hud.append(b)}}
onkeydown=e=>{if(e.code==='Escape'&&!e.repeat){gameBack();return}if(screen!=='play'||dialog||!codes[e.code])return;e.preventDefault();if(!e.repeat){wake();down(e.code,codes[e.code])}};onkeyup=e=>up(e.code);
function grab(){if(funBite())return;if(room>=3){chapterBite();return}if(room<2&&!done){const target=room===0?582-pull:630-pull;if(Math.abs(x+43-target)<75&&y>FLOOR-70){grip=true;face=1;note(230)}}if(room===2&&riding&&Math.abs(x-643)<78&&y<FLOOR-48&&y>FLOOR-162)chapterWon()}
function hint(){if(room>=3){chapterHint();return}const texts=room===0?(done?[t('Запрыгни на ящик, затем на комод.','Jump onto the drawer, then onto the dresser.')]:[t('У петли зажми зубы и тяни ящик влево.','Hold bite at the loop and pull the drawer left.')]):room===1?(done?[t('Поднимись по пледу на кресло.','Walk up the blanket to the armchair.')]:[t('У кресла схвати край пледа и отступай влево.','Grab the blanket by the chair and walk left.')]):[riding?t('Под поводком прыгни и нажми зубы!','Jump under the leash and tap bite!'):t('Встань на скейт и прокатись вправо.','Step on the skateboard and roll right.')];$('#roomName').textContent=['1 / 3   ·   '+t('Комод','The dresser'),'2 / 3   ·   '+t('Кресло','The armchair'),'3 / 3   ·   '+t('Где поводок?','Where’s the leash?')][room];$('#hint').textContent=texts[0]}
function surface(px){if(room===0&&done){if(px>=600&&px<=840)return 261;if(px>=424&&px<600)return 357}if(room===1&&done&&px>=355&&px<=838)return 449-Math.min(1,(px-355)/300)*137;return FLOOR}
function step(dt){funStep(dt);if(fun.sleep)return;if(!fun.open||fun.tidy){const dir=Number(pressed.has("right"))-Number(pressed.has("left"));if(dir)face=dir;x=Math.max(52,Math.min(905,x+dir*dt*207));if(!ground){vy+=1000*dt;y+=vy*dt;if(y>=FLOOR){ground=true;y=FLOOR;vy=0}}return}let dx=Number(pressed.has('right'))-Number(pressed.has('left'));if(room>=3){chapterStep(dt,dx);return}const old=x,oldY=y;
 if(grip&&ground&&dx<0&&!done){const limit=room===0?150:275;let delta=Math.min(limit-pull,dt*142);pull+=delta;x-=delta;face=1;if(pull>=limit-.01){done=true;grip=false;note(590,.24);hint()}}
 else{if(grip&&dx>0)grip=false;if(dx)face=dx;if(riding){roll=dx?dx*245:roll*Math.exp(-1.6*dt);x+=roll*dt}else x+=dx*dt*201}
 x=Math.max(58,Math.min(904,x));if(room===0){
  if(!done&&x>552-pull&&x<600)x=old;
  if(done&&old<424&&x>=424&&y>357)x=old;
 }
 if(room===0&&x>=600&&old<600&&y>261)x=old;
 if(room===1&&!done&&x>610)x=610;
 if(room===2&&!riding&&x>=201){riding=true;note(350);hint()}
 if(pressed.has('bite')&&!grip&&!done&&room<2&&dx>=0)grab();
 let floor=surface(x);if(ground&&Math.abs(y-floor)<5)y=floor;else{ground=false;vy+=1000*dt;y+=vy*dt;if(vy>=0&&oldY<=floor+4&&y>=floor){y=floor;vy=0;ground=true}if(y>=FLOOR){y=FLOOR;vy=0;ground=true}}
 if(room===0&&done&&x>682&&y<270&&ground)enter(1);else if(room===1&&done&&x>720&&ground&&y<320)enter(2)}
function pic(k,x,y,w,h){if(k==='leo'||k==='leoUp'){const f=Math.min(90/w,76/h);x+=w*(1-f)/2;y+=h*(1-f);w*=f;h*=f}ctx.drawImage(images[k],x,y,w,h)}
function cloth(){
 const x0=630-pull,y0=done?449:420,x1=699,y1=305;
 ctx.save();ctx.transform((x1-x0)/432,(y1-y0)/432,.31,.53,x0,y0);
 pic('plaid',0,0,432,34);ctx.restore()
}
function render(){ctx.imageSmoothingEnabled=false;pic('room'+(room>=32?[0,5,4][room-32]:room>=23?duoRooms[room-23]:room>=17?leoRooms[room-17]:room>=9?adventures[room-9][2]:room===3?2:room),-marginX,0,960+marginX*2,540);
 if(room>=3&&(fun.open||room===19))chapterProps();
 if(room===0){
  pic('cabinet',585,258,261,193);
  // Reveal the side as the single drawer slides out of its empty bay.
  const progress=pull/150, frontX=628-204*progress, top=370-13*progress;
  const frontW=169-123*progress, sideW=129*progress;
  const drawer=images.drawer, seam=Math.round(drawer.width*.29);
  ctx.drawImage(drawer,0,0,seam,drawer.height,frontX,top,frontW,54);
  if(sideW>0)ctx.drawImage(drawer,seam,0,drawer.width-seam,drawer.height,frontX+frontW-1,top,sideW+1,54);
  ctx.strokeStyle='#dcb889';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(frontX+frontW*.48,top+28);
  ctx.quadraticCurveTo(548-pull,top+50,582-pull,388);ctx.stroke();
 }
 if(room===1){pic('chair',637,139,252,310);cloth()}
 if(room===2){pic('leash',620,128,48,193);pic('board',riding?x-61:174,FLOOR-9,126,27)}
 ctx.fillStyle='#221a2160';ctx.beginPath();ctx.ellipse(x,FLOOR+2,44,6,0,0,7);ctx.fill();let walk=ground&&(pressed.has('right')||pressed.has('left'))&&!riding;
 ctx.save();ctx.translate(x,y-(room===2&&riding?8:0));ctx.scale(face*1.12*(room>=32?fitWidth():1),1.12+.012*Math.sin(clock*4));if(room>=6&&puzzle.extra.chewing)ctx.rotate(.075+.035*Math.sin(clock*31));if(walk)ctx.rotate(Math.sin(clock*18)*.024);pic(grip||(walk&&Math.sin(clock*14)>0)?'stride':'dog',-57,-81-(walk?Math.abs(Math.sin(clock*13))*3:0),116,82);wear();ctx.restore();
 if(room>=3&&fun.open)carriedProp();
 if(grip){ctx.strokeStyle='#f0ce92';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+53,y-48);ctx.lineTo(room===0?582-pull:630-pull,room===0?388:420);ctx.stroke()}}
let last=0;function tick(ms){let dt=Math.min(.045,(ms-last)/1000);last=ms;clock+=dt;syncTrack();if(screen==='play'){if(!dialog){let rest=dt;while(rest>0&&!dialog){const sub=Math.min(rest,1/90);step(sub);rest-=sub}if(!dialog)funHint()}render();funDraw()}pianoUI();requestAnimationFrame(tick)}controls();setupFun();home();
async function revealMenu(){
 const mascot=new Image();mascot.src='mascot.png';
 const background=images.menu;
 try{await Promise.all([mascot,background].map(img=>img.decode?img.decode():new Promise((ok,fail)=>{if(img.complete&&img.naturalWidth)ok();else{img.addEventListener('load',ok,{once:true});img.addEventListener('error',fail,{once:true})}})))}catch(e){/* Keep menu usable if an image fails. */}
 menu.classList.replace('loading','loaded');
}
prepareMusic().catch(console.error);revealMenu();requestAnimationFrame(tick);


const piano=$('#piano');
let keyFlash=null;
function flashKey(index,correct){keyFlash={index,correct,until:clock+.23}}
function pianoUI(){
 const active=screen==='play'&&room===16&&!dialog&&puzzle.adv.phase===1;
 piano.hidden=!active;if(!active)return;
 const s=puzzle.adv, watch=s.demo>0;
 $('#piano-info').textContent=watch?t('Смотри, какие клавиши загораются','Watch the keys light up'):t('Твой ход','Your turn')+' · '+s.notes+' / '+melody.length+'   •   '+(s.song+1)+'/3';
 for(const [i,b] of [...piano.querySelectorAll('button')].entries()){
  b.disabled=watch;b.classList.toggle('lit',watch&&s.sounded===i);
  b.classList.toggle('miss',!!(keyFlash&&keyFlash.index===i&&!keyFlash.correct&&keyFlash.until>clock));
 }
}
piano.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>concertKey(i));
document.addEventListener('keydown',e=>{if(!e.repeat&&room===16&&['1','2','3'].includes(e.key))concertKey(Number(e.key)-1)});



// Keep the muzzle aligned to the forward-facing frames of the sprite.
function animateBusya(){
 const host=document.querySelector('#mascot'),sprite=host.querySelector('i');
 const mouth=document.createElement('canvas');mouth.width=280;mouth.height=360;
 mouth.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 host.append(mouth);sprite.style.animation='none';
 const c=mouth.getContext('2d');
 function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
 function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 let time=0,last=0;
 function frameAt(ms){
  requestAnimationFrame(frameAt);
  const delta=Math.min(.06,(ms-last)/1000);last=ms;
  if(menu.hidden||window.introActive||document.hidden)return;
  time+=delta;
  const z=time%19,windowAt=(a,b,d)=>ease((z-a)/d)*ease((b-z)/d);
  const pant=windowAt(1.6,7.3,.85),yawn=windowAt(11,14.4,1.35);
  const pulse=Math.sin(z*12),open=pant*(.62+.07*pulse)+yawn;
  sprite.style.backgroundPosition=z>15.7&&z<18?'100% 100%':yawn>.36||z>.8&&z<.96||z>5&&z<5.13||z>9&&z<9.18?'50% 100%':'0% 100%';
  c.clearRect(0,0,280,360);
  if(open<.002)return;
  c.save();c.translate(146,158);c.globalAlpha=ease(open*5);
  const h=12*pant+35*yawn+2*pulse*pant;
  oval(0,h*.59,19+4*yawn,6+h*.63,'#261621');
  oval(0,h*.55,16+3*yawn,4+h*.55,'#481c2b');
  const tip=pant*(32+3*pulse)+yawn*29;
  c.translate(0,5+yawn*10);c.rotate(.06*pant*Math.sin(z*6));
  c.scale(.72+.28*open,Math.min(1,open*2.2));
  c.fillStyle='#dd6f78';c.strokeStyle='#632a40';c.lineWidth=2.3;c.beginPath();
  c.moveTo(-14,4);c.quadraticCurveTo(-11,-3,0,1);c.quadraticCurveTo(13,-3,14,4);
  c.bezierCurveTo(15,tip,9,tip+3,0,tip+3);c.bezierCurveTo(-11,tip+3,-15,tip,-14,4);c.fill();c.stroke();
  oval(-1,7,1.2,6,'#ad485e');oval(7,tip-3,3,1.5,'#ffb0a1');c.restore()
 }
 requestAnimationFrame(frameAt)
}
animateBusya()
