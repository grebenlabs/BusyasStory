'use strict';
const chapterStarts=[0,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,20,23,26,29,32];
const chapterNames=[
 ['Где поводок?','Where’s the leash?'],['А ключи где?','Where are the keys?'],
 ['Лапы будут мокрые','Wet paws ahead'],['Пикник на коротких лапах','A short-pawed picnic'],...extraTitles,...adventures.map(a=>a.slice(0,2)),...leoNames,...duoNames,["Бздочь берётся за форму","Bzdoch Gets Fit"]
];
let puzzle;
function chooseChapter(){
 const current=chapterStarts.filter(n=>n<=saved()).length-1;
 const active=prefs.get('stage')!==null&&prefs.get('stage')!=='complete21';
 function show(page){
  panel(t('Выбор глав','Chapters'),'',[],'chapters');
  const box=$('.panel');box.classList.add('chapter-grid');
  function button(parent,label,action){
   const el=document.createElement('button');el.textContent=label;el.onclick=action;parent.append(el);return el
  }
  const tabs=document.createElement('nav');box.append(tabs);
  for(let i=0;i<5;i++){
   const tab=button(tabs,i===4?'21':(1+5*i)+'–'+(5+5*i),()=>show(i));
   tab.setAttribute('aria-pressed',String(page===i))
  }
  for(let i=page*5;i<Math.min(21,page*5+5);i++){
   const resume=active&&i===current;
   const el=button(box,(i+1)+'. '+t(...chapterNames[i]),()=>start(resume?saved():chapterStarts[i]));
   el.className='chapter-row';if(+prefs.get('stars'+i))el.textContent+='  '+ '★'.repeat(+prefs.get('stars'+i));
   if(resume){el.classList.add('current');el.dataset.label=t('Продолжить','Resume')}
  }
  button(box,t('Назад','Back'),home).className='return-menu'
 }
 show(active?Math.floor(current/5):prefs.get('stage')==='complete21'?4:0)
}
function newPuzzle(){
 puzzle={leo:{secret:Math.floor(Math.random()*3),phase:0,run:0,drag:0},adv:freshAdventure(),extra:resetExtra(),phase:0,holding:'',moving:'',bag:522,key:0,plank:0,ball:810,cart:155,ramp:0,splash:0};
}
function chapterWon(){if(dialog)return;const stars=finishFun();
 const next=room+1;
 prefs.set('stage',room===34?'complete21':next);
 const headlines={2:['Поводок найден!','Leash found!'],3:['Ключи у двери!','Keys delivered!'],4:['Мяч спасён!','Ball rescued!'],5:['Пикник готов!','Picnic is ready!']};
 const endings={2:['«Так… а ключи где?»','“Right… where are my keys?”'],3:['Замок щёлкнул. Во дворе дождь, но красный мяч уже укатился за лужу.','The lock clicks. Outside, a red ball rolls across the rainy yard.'],4:['Хозяин убирает мяч в корзину. «До парка довезёшь?»','The ball goes into the basket. “Can you take it to the park?”'],5:['Хозяин достаёт из корзинки миску. На этот раз — с добавкой!','Out comes your usual bowl. This time you get seconds!']};
 Object.assign(headlines,{6:['Вкусняшки найдены!','Snack time!'],7:['Обе косточки твои!','Both bones are yours!'],8:['Кто грыз тапки?','Who chewed the slippers?']});
 Object.assign(endings,{6:['А в кладовой что-то гремит…','Something rattles in the pantry…'],7:['Ужин добыт. Осталось проверить новые тапки.','Dinner secured. Time to inspect the slippers.'],8:['Бульдог зевает. Хозяйка смотрит на тапки. Никто ничего не видел.','The dog yawns. She looks at her slippers. Nobody saw a thing.']});
 if(room>=9&&room<=16){headlines[room]=adventures[room-9].slice(0,2);endings[room]=[
 ['Печенье у Буси, чашка на столе!','Biscuit secured, cup still standing!'],['Второй носок уже под подушкой.','The other sock is under the pillow.'],['Пищалка спасена!','Squeaky duck rescued!'],['Буся проверяет, осталось ли ещё печенье.','Busya checks for seconds.'],['Заяц добрался до лежанки.','Bunny made it home.'],['Хозяйка укрывает Бусю пледом.','She tucks Busya in.'],['Поезд доставил вкусный груз.','The biscuit train has arrived.'],['Лео потянулся. Буся забрала ёжика и свернулась рядом.','Leo stretches. Busya takes her hedgehog and curls up beside him.']][room-9]}
 if(room>=17){headlines[room]=leoNames[room>=20?1:0];endings[room]=room===19?['Лео пойман! Он тут же нашёл новый путь — наверх.','Got you, Leo! He promptly finds a new route: up.']:['Лео спустился и устроился рядом с Бусей.','Leo climbs down and settles beside Busya.']}
 if(room===34){headlines[room]=chapterNames[20];endings[room]=["Буся снова в форме! А Лео теперь прячет кроссовки.","Busya is fit again! Leo is hiding the trainers."]}else if(room>=23){
  const idx=Math.floor((room-23)/3);
  headlines[room]=duoNames[idx];
  endings[room]=[['Лео выдали уши. Теперь его очередь искать мяч!','His ears gave him away! Time for a ball game.'],['Последний пас! Пора устраиваться на ночлег.','Last pass! Time to get cozy.'],['Лео свернулся рядом с Бусей. Пледа хватило на двоих.','Leo curls up beside Busya. The blanket fits them both.']][idx]
 }
 const first=room===34?[t('Играть снова','Play again'),()=>enter(0)]:[t('Следующая глава','Next chapter'),()=>enter(next)];
 note(760,.4);panel(t(...headlines[room]),t(...endings[room])+'  '+stars,[first,[t('В главное меню','Main menu'),home]],'end');
}
function chapterHint(){if(room>=32)return fitHint();if(room>=23){duoHint();return}if(room>=17){leoHint();return}if(room>=9){adventureHint();return}if(room>=6){extraHint();return}
 const p=puzzle;
 const steps=room===3?[
 ['Подойди к красной сумке. Что там звенит?','Nudge the red bag. What’s jingling inside?'],
 ['Зажми зубы у ручки и тяни сумку влево.','Hold bite by the handle and pull left.'],
 ['Подбери выпавшие ключи кнопкой с зубами.','Tap bite by the fallen keys.'],
 ['Отнеси ключи к двери справа.','Carry the keys to the door on the right.']
 ]:room===4?[
 ['У доски зажми зубы и двигайся вправо до края лужи.','Hold bite by the plank and slide it right to the puddle.'],
 ['Перейди по мостику и подбери красный мяч.','Cross the plank and tap bite by the ball.'],
 ['Доска съехала! На правом берегу нажми зубы, чтобы положить мяч.','The plank slipped! Tap bite on the right bank to put down the ball.'],
 ['У конца доски зажми зубы и потяни вправо.','Hold bite near the plank tip and pull right.'],
 ['Подбери мяч и вернись с ним к левому краю двора.','Pick up the ball and bring it back to the left gate.']
 ]:[
 ['Возьми верёвку справа от тележки. Держи зубы и иди вправо.','Hold bite at the wagon rope and walk right.'],
 ['Отпусти верёвку. У дощечки зажми зубы и сдвинь её вправо к бордюру.','Release the rope. Hold bite by the board and slide it right to the curb.'],
 ['Вернись к верёвке и докати тележку до пледа.','Grab the rope again and bring the wagon to the blanket.']
 ];
 $('#roomName').textContent=t('Глава ','Chapter ')+(room-1)+' · '+t(...chapterNames[room-2]);
 $('#hint').textContent=t(...steps[p.phase]);
}
function advance(phase){puzzle.phase=phase;puzzle.moving='';note(560,.18);chapterHint()}
function chapterBite(){if(room>=32)return fitBite();if(room>=23){duoBite();return}if(room>=17){leoBite();return}if(room>=9){adventureBite();return}if(room>=6)return;
 if(!ground)return;
 const p=puzzle, near=(target,dist=66)=>Math.abs(x-target)<dist;
 if(room===3){
  if(p.phase===1&&near(p.bag))p.moving='bag';
  if(p.phase===2&&near(p.key)){p.holding='keys';advance(3)}
 }else if(room===4){
  if(p.phase===0&&near(210+p.plank))p.moving='plank';
  else if(p.phase===3&&near(626+p.plank,78))p.moving='repair';
  else if(p.holding==='ball'&&x>=640){p.holding='';p.ball=x+18;if(p.phase===2)advance(3)}
  else if(!p.holding&&(p.phase===1||p.phase===4)&&near(p.ball)){
   p.holding='ball';if(p.phase===1){p.plank=0;advance(2)}
  }
 }else{
  if(p.phase===1&&near(534+p.ramp,68))p.moving='ramp';
  else if(p.phase!==1&&near(p.cart+94))p.moving='cart';
 }
 if(p.moving)note(245,.08);
}
function chapterStep(dt,dx){if(room>=32)return fitStep(dt,dx);if(room>=23){duoStep(dt,dx);return}if(room>=17){leoStep(dt,dx);return}if(room>=9){adventureStep(dt,dx);return}if(room>=6){extraStep(dt,dx);return}
 const p=puzzle;
 if(!pressed.has('bite'))p.moving='';
 const old=x;
 x=Math.max(52,Math.min(906,x+dx*dt*(p.moving?135:207)));
 const delta=x-old;
 if(room===3){
  if(fun.open&&p.phase===0&&Math.abs(x-p.bag)<70){advance(1);note(1060,.23)}
  if(p.moving==='bag'){
   if(delta>0)p.moving='';
   else{face=1;p.bag=Math.max(405,p.bag+delta);if(p.bag<=405){p.keyTime=clock;p.key=p.bag+109;advance(2)}}
  }
  if(p.holding==='keys'&&x>844){chapterWon();return}
 }else if(room===4){
  if(p.moving==='plank'||p.moving==='repair'){
   if(delta<0)p.moving='';
   else{p.plank+=delta;const repairing=p.phase===3;
    if(p.plank>=(repairing?72:148)){p.plank=0;advance(repairing?4:1)}
   }
  }
  if(p.holding==='ball'&&p.phase===4&&x<111){chapterWon();return}
 }else if(p.moving==='cart'){
  const limit=p.phase===0?425:785;
  if(delta<0)p.moving='';
  else{p.cart=Math.min(limit,p.cart+delta);if(p.cart>=limit){if(p.phase===0)advance(1);else{chapterWon();return}}}
 }else if(p.moving==='ramp'){
  if(delta<0)p.moving='';
  else{p.ramp+=delta;if(p.ramp>=72){p.ramp=72;advance(2)}}
 }
 if(dx&&!p.moving)face=dx;
 const floor=room===5?FLOOR-curbRise(x):FLOOR;
 if(ground)y=floor;else{vy+=1000*dt;y+=vy*dt;if(y>=floor){y=floor;vy=0;ground=true}}
 if(room===4&&ground&&x>371&&x<632&&![1,4].includes(p.phase)){
  fun.clean=false;p.splash=clock+.55;x=p.phase===0?330:671;y=FLOOR;p.moving='';note(125,.15);
 }
}
function curbRise(pos){return Math.min(30,Math.max(0,(pos-555)*.34))}
function plank(ax,ay,bx,by,width){
 ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(by-ay,bx-ax));
 const len=Math.hypot(bx-ax,by-ay);ctx.fillStyle='#4a2c20';ctx.fillRect(0,0,len,width);
 ctx.fillStyle='#c3844b';ctx.fillRect(0,1,len,width*.58);ctx.fillStyle='#f4bc76';ctx.fillRect(0,0,len,2);
 for(let i=12;i<len;i+=43){ctx.fillStyle='#613e2d';ctx.fillRect(i,4,3,3)}ctx.restore();
}
function chapterProps(){if(room>=32)return fitDraw();if(room>=23){duoDraw();return}if(room>=17){leoDraw();return}if(room>=9){drawAdventure();return}if(room>=6){extraProps();return}
 const p=puzzle;
 if(room===3){
  ctx.save();ctx.translate(p.bag,449);ctx.rotate(-(522-p.bag)*.0018);pic('bag',-57,-110,120,110);ctx.restore();
  if(p.phase>=2&&!p.holding){const f=Math.min(1,(clock-p.keyTime)*2.4);pic('keys',p.key-16-54*(1-f),421-59*(1-f*f)-12*Math.sin(f*Math.PI),38,26)}
 }else if(room===4){
  ctx.fillStyle='#365367';ctx.beginPath();ctx.ellipse(499,452,139,9,0,0,Math.PI*2);ctx.fill();
  let left=p.phase===0?192+p.plank:340,right=p.phase===0?507+p.plank:655;
  if(p.phase===2||p.phase===3){left=312+p.plank*28/72;right=583+p.plank}
  plank(left,445,right,p.phase===2||p.phase===3?455:445,10);
  if(p.phase===0||p.phase===3)boardMarker(p.phase===0?left:right-30,443,32);
  if(!p.holding)pic('ball',p.ball-15,419,30,30);
  if(clock<p.splash){ctx.fillStyle='#9bdaf3';for(let i=0;i<7;i++)ctx.fillRect(x+(i-3)*10,432-10*Math.sin(i+clock*12),4,7)}
 }else{
  ctx.fillStyle='#805a42';ctx.fillRect(645,419,315,31);ctx.fillStyle='#c9986d';ctx.fillRect(645,419,315,5);
  ctx.save();ctx.translate(745,417);ctx.scale(1,.32);pic('plaid',0,-40,180,50);ctx.restore();
  const a=p.phase===2?550:473+p.ramp;plank(a,446,a+96,p.phase===2?419:446,9);
  if(p.phase===1)boardMarker(a,444,94);
  const cy=FLOOR-curbRise(p.cart);pic('wagon',p.cart-53,cy-84,110,84);
  ctx.strokeStyle='#52749e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(p.cart+46,cy-25);ctx.lineTo(p.moving==='cart'?x-42:p.cart+94,p.moving==='cart'?y-48:cy-13);ctx.stroke()
 }
}
function carriedProp(){
 if(puzzle.holding==='keys')pic('keys',x+face*53-13,y-49,30,24);
 if(puzzle.holding==='ball')pic('ball',x+face*51-13,y-53,26,26)
}
