'use strict';
let fun, sniffUntil=0, explainUntil=0;
const chapterIndex=()=>chapterStarts.filter(n=>n<=room).length-1;
const quietRoom=()=>[6,8,13,14].includes(room);
const zone=()=>[555,235,485,205][puzzle.leo.phase%4];
const highPass=()=>room===28&&puzzle.leo.phase%2===1;
const jobs={
3:['Найди, в какой корзинке спрятана застёжка сумки.','Find the basket with the bag clasp.',[255,550,795],'basket'],
5:['Отнеси приманку к корзине слева, пока птица не добралась до корзины.','Take the bait to the basket on the left.',[745,105],'ball'],
7:['Разблокируй ручки по рисунку слева направо.','Unlock the handles following the pattern from left to right.',[715,258,480],'switch'],
10:['Найди носок с запахом Лео. Остальные ему не интересны.','Sniff out the sock that smells like Leo.',[200,525,790],'slipper'],
11:['Где пищит утёнок? Проверь укрытия.','Where is the squeak? Check the hiding places.',[200,505,805],'basket'],
12:['Подбери упор и поставь его справа от банки.','Fetch the stopper and wedge it to the right of the tin.',[180,820],'drawer'],
14:['Убери игрушки в корзину, пока хозяйка не вернулась.','Put both toys in the basket before she returns.',[700,280,485,280],'toys'],
15:['Включи сигналы по порядку, чтобы открыть путь.','Set the signals in order to clear the track.',[720,308,525],'switch'],
19:['Лео меняет направление! Перехвати его дважды.','Leo is turning! Catch him twice.',[0,0],'leoUp']
};
function freshFun(){
 const id=chapterIndex(),start=chapterStarts[id]===room;
 fun={id,clean:start||prefs.get('clean'+id)!=='0',noise:0,age:0,last:'',msg:'',until:0,t:0,open:!jobs[room],i:0,chosen:Math.floor(Math.random()*3),tidy:false,bone:!!+prefs.get('bone'+id),spot:180+(id*139)%610};
 if(start)prefs.set('clean'+id,1);
 sniffUntil=explainUntil=0;melody=songs[0];
}
function finishFun(){
 const key='stars'+fun.id,n=1+Number(fun.bone)+Number(fun.clean);
 prefs.set(key,Math.max(n,+prefs.get(key)));return '★'.repeat(n)+'☆'.repeat(3-n)
}
function say(msg){fun.msg=msg;fun.until=clock+1.6}
function target(){if(room>=32)return fitGoal();
 if(fun.tidy)return room===31?810:room===6?630:245;
 if(!fun.open){const a=jobs[room][2];return room===19?480+300*Math.sin(fun.t*1.35):a[[3,10,11].includes(room)?fun.chosen:fun.i]}
 if(room>=23&&room<=25)return hiding[puzzle.leo.secret];
 if(room>=26&&room<=28)return zone();
 if(room>=29)return puzzle.leo.phase?161:[610,732,692][room-29];
 if(!fun.bone)return fun.spot;
 const s=puzzle.adv,e=puzzle.extra,l=puzzle.leo;
 return [done?700:582-pull,done?730:630-pull,643,puzzle.phase<2?puzzle.bag:puzzle.holding?858:puzzle.key,
 [210+puzzle.plank,puzzle.ball,700,626+puzzle.plank,puzzle.holding?85:puzzle.ball][puzzle.phase],
 puzzle.phase===1?534+puzzle.ramp:puzzle.cart+94,
 e.broken?[380,782,862].find((v,i)=>!e.collected.has(i)):634,
 e.pin<2?555:[445,722].find((v,i)=>!e.collected.has(i)),e.slippers[0]<1?440:580,
 s.phase?405:509,s.phase?583:268+s.value,s.phase?627+s.timer*58:280+s.value,[584,348+s.value,683][s.phase],
 s.phase?(s.bunny?110:s.loose):777,s.phase?655:555,[450,200,645,210][s.phase],s.phase===2?764:465,
 860,l.drag<95?489-l.drag:865,l.phase?790:356,l.phase?870:565,l.drag>=210?865:355+l.drag,fun.lure?460:719][room]||480
}
function funBite(){
 if(fun.tidy){if(nearX(target(),78)&&ground){if(room===31){fun.sleep=2;clear();x=220;y=449;face=-1}else chapterWon()}return true}
 if(!fun.open){
  const job=jobs[room],search=[3,10,11].includes(room);
  if(nearX(target(),72)&&(!fun.cool||clock>fun.cool)){
   if(room===19){fun.cool=clock+1;fun.t+=Math.PI/1.35}
   if(search||++fun.i>=job[2].length){fun.open=true;fun.age=0;say(t('Получилось!','Got it!'))}
   note(660)
  }else if(job[2].some(v=>nearX(v,65))){fun.clean=false;note(170);say(t('Попробуй ещё раз','Try again'))}
  return true
 }
 if(room===22&&nearX(212)&&!fun.lure){fun.lure=true;say(t('Пошурши кормом у шкафа','Rustle the food by the cupboard'));return true}
 if(room===22&&fun.lure&&nearX(460,72)&&ground){chapterWon();return true}
 return false
}
function funStep(dt){
 const f=fun;if(f.sleep){f.sleep-=dt;if(f.sleep<=0){f.sleep=0;chapterWon()}return}f.t+=dt;f.age+=dt;
 if(!f.clean&&!f.recorded){prefs.set('clean'+f.id,0);f.recorded=true}
 if(!f.bone&&nearX(f.spot,39)&&y<FLOOR-58){f.bone=true;prefs.set('bone'+f.id,1);note(960);say(t('Золотая косточка!','Golden bone!'))}
 if(room===11&&!f.open&&nearX(target(),80)&&Math.floor(f.t*2)!==f.beep){f.beep=Math.floor(f.t*2);note(980,.08)}
 if(quietRoom()){
  const loud=pressed.has('bite')||!ground;
  const rate=room===8?29:43;
  f.noise=Math.max(0,Math.min(100,f.noise+dt*(loud?rate:-48)));
  if(f.noise>=100){f.clean=false;f.noise=30;note(129);clear();x=130;y=FLOOR;ground=true;vy=0;say(t('Слишком шумно! Тише…','Too loud! Easy…'))}
 }
 if(room===25&&!puzzle.leo.phase&&clock>sniffUntil&&Math.floor(f.t/4)>(f.move||0)){f.move=Math.floor(f.t/4);puzzle.leo.secret=(puzzle.leo.secret+1)%3}
}
function funHint(){if(room>=32)return fitHint();
 const f=fun,a=puzzle.adv,s=puzzle.leo,h=$('#hint');
 const key=[f.i,f.open,f.tidy,puzzle.phase,a.phase,s.phase,puzzle.extra.pin,done].join();
 if(key!==f.last){f.age=0;f.last=key}
 hint();let msg=h.textContent;
 const help=clock<explainUntil||f.age>40;
 if(!f.open)msg=t(...jobs[room].slice(0,2))+(help?t(' У метки нажми зубы.',' Tap bite at the marker.'):'');
 else if(f.tidy)msg=room===31?t('Выключи свет справа кнопкой с зубами.','Tap bite at the light switch on the right.'):room===6?t('Спрячь обрывки у ящика кнопкой с зубами.','Tap bite at the crate to hide the scraps.'):t('Спрячь тапки в корзине слева кнопкой с зубами.','Tap bite by the basket on the left.');
 else if(room>=26&&room<=28)msg=(highPass()?t('Прыжок и зубы в золотой зоне','Jump and bite in the gold zone'):t('Лови мяч зубами в золотой зоне','Bite the ball in the gold zone'))+'   '+s.phase+'/'+(room-24);
 else if(room===24||room===25)msg=t('Следи за дрожанием корзин. Нюх поможет найти Лео.','Watch for a wobble. Sniff to find Leo.');
 else if(room===22&&f.lure)msg=t('Неси корм к ящику у шкафа и нажми зубы.','Bring food to the step and tap bite.');
 else if(!help&&f.age<20&&room>=3&&room<23&&room!==8&&room!==16){
 const goals=['Осмотри сумку и доставь ключи к двери','Спаси мяч и вернись сухой','Довези тележку до пикника','Добудь три угощения и не шуми','Достань обе косточки','', 'Стяни печенье, не урони чашку','Дотянись до красного носка','Выкати утёнка из-под дивана','Открой банку с помощью педали','Верни зайца к лежанке тихо','Устройся на подушке и замри','Доставь печенье на поезде','','Перепрыгни препятствия и догони Лео','Освободи проход','Принеси Лео мяч','Захвати кубик по пути к выходу','Сделай ступеньку из ящика','Поднимись к Лео или вымани его кормом'];
 const en=['Check the bag and bring keys to the door','Bring the ball back dry','Get the wagon to the picnic','Find three treats quietly','Free both bones','','Get the biscuit without tipping the cup','Reach the red sock','Roll the duck out','Use the pedal to open the tin','Bring bunny home quietly','Freeze on the cushion','Deliver the biscuit by train','','Jump the obstacles and chase Leo','Clear the way','Bring Leo the ball','Take the block to the exit','Make a step out of the box','Climb up or lure Leo with food'];
 msg=t(goals[room-3],en[room-3])+'   ·   ?'
 }
 h.textContent=f.until>clock?f.msg:msg
}
function funDraw(){
 const f=fun;if(!f)return;
 ctx.save();ctx.textAlign='center';ctx.font='bold 17px sans-serif';
 function tag(px,py,str){const w=ctx.measureText(str).width+22;ctx.fillStyle='#192832ee';ctx.fillRect(px-w/2,py-21,w,30);ctx.fillStyle='#ffda87';ctx.fillText(str,px,py)}
 if(!f.bone){
 const px=f.spot,py=FLOOR-105+4*Math.sin(clock*4);
 ctx.save();ctx.translate(px,py);ctx.rotate(-.43);ctx.fillStyle='#ffd454';ctx.shadowColor='#994015';ctx.shadowBlur=5;ctx.fillRect(-14,-4,28,8);
 for(const u of [-14,14])for(const v of [-4,4]){ctx.beginPath();ctx.arc(u,v,6,0,7);ctx.fill()}ctx.restore()
 }
 if(!f.open){
 const [,,arr,k]=jobs[room];
 if(room===5){
 const u=f.i?Math.max(164,745-f.t*26):645;
 ctx.save();ctx.translate(u,290+7*Math.sin(clock*5));ctx.fillStyle='#18202a';ctx.beginPath();ctx.ellipse(0,0,24,14,-.3,0,7);ctx.fill();ctx.beginPath();ctx.arc(-17,-13,12,0,7);ctx.fill();ctx.fillRect(15,-8,24,6);ctx.fillStyle='#f6c55c';ctx.fillRect(-38,-13,12,4);ctx.fillStyle='white';ctx.fillRect(-23,-19,4,4);ctx.restore();pic('basket',56,378,98,71)
 }
 if(k==='switch'){tag(480,134,arr.map((v,i)=>i<f.i?'✓':['◆','●','▲'][[...arr].sort((a,b)=>a-b).indexOf(v)]).join('   →   '));[...arr].sort((a,b)=>a-b).forEach((v,i)=>tag(v,393,['◆','●','▲'][i]))}
 else if(k==='toys'){pic('basket',230,363,100,86);if(!f.i)pic('duck',665,390,70,59);if(f.i<3)pic('bunny',450,383,70,66)}
 else if(room===19)pic(k,target()-45,370,90,78);
 else if(room===10)arr.forEach((v,i)=>{ctx.save();ctx.translate(v,406);ctx.rotate(.3);ctx.fillStyle=['#b44039','#9d323e','#da4531'][i];ctx.fillRect(-10,-20,22,44);ctx.fillRect(-26,8,32,16);ctx.fillStyle='#fff4bc';ctx.fillRect(-10,-19,22,6);ctx.restore()})
 else if([3,11].includes(room))arr.forEach(v=>pic(k,v-48,378,96,71));
 else {pic(k,(f.i?x:arr[0])-24,f.i?y-78:400,48,42);beacon(arr[1],388)}
 if(f.age>40||clock<explainUntil)beacon(target(),317)
 }
 if(room===22&&f.lure){pic("bag",x+face*38-18,y-53,36,39);beacon(460,350)}else if(room===22)pic('bag',180,381,64,68);
 if(f.sleep||room===31&&dialog==="end"){ctx.fillStyle="#10133899";ctx.fillRect(0,0,960,540);tag(189,300+Math.sin(clock*3)*6,"Z z z");ctx.restore();return}if(f.tidy){if(room===8)pic('basket',195,359,100,90);if(room===31)tag(810,316,'☼');beacon(target(),345)}
 if(room>=26&&room<=28){ctx.fillStyle='#ffcd4b66';ctx.fillRect(zone()-104,438,208,10);tag(zone(),272,highPass()?'↗':'▼')}
 if(quietRoom()){tag(115,120,t('Шум','Noise'));meter(115,142,f.noise/100)}
 if(clock<sniffUntil){const end=target();ctx.fillStyle=room>=23||room===10?'#ff963e':'#ffe582';for(let j=1;j<=14;j++){ctx.beginPath();ctx.arc(x+(end-x)*j/14,355+14*Math.sin(clock*6+j),4,0,7);ctx.fill()}beacon(end,318)}
 tag(480,504,(f.bone?'★':'☆')+'  '+t('Косточка','Bone')+'    '+(f.clean?'★':'☆')+'  '+t('Без ошибок','No mistakes'));ctx.restore()
}
function setupFun(){
 for(const [left,label,action] of [[185,'?',()=>explainUntil=clock+10],[678,'',()=>sniffUntil=clock+4]]){
 const el=document.createElement('button');el.className='round '+(label?'help':'nose');el.style.left=left+'px';el.style.top='457px';el.textContent=label;
 if(!label)el.innerHTML='<svg width="35" height="35" viewBox="0 0 40 40"><path fill="#ffe1aa" d="M3 11Q20 4 37 11Q35 25 20 30Q5 25 3 11"/><path d="M11 16L15 20M29 16L25 20M20 27V36" stroke="#402c2c" stroke-width="4" stroke-linecap="round"/></svg>';
 el.onclick=action;hud.append(el)
 }}
function boneCount(){return chapterStarts.filter((_,i)=>+prefs.get('bone'+i)).length}
function wardrobe(){
 const n=boneCount(),names=[t('Без украшений','None'),t('Алый ошейник','Red collar'),t('Синяя бандана','Blue bandana'),t('Корона','Crown')];
 panel(t('Наряды Буси','Dress up')+' · '+n+'/21',t('Прыгай за золотыми косточками. В каждой главе спрятана одна.','Jump for golden bones. Find one in each chapter.'),[...[0,1,6,12].map((v,i)=>[names[i]+(n<v?' · '+v+' ★':prefs.get('wear')==i?' ✓':''),()=>{if(n>=v){prefs.set('wear',i);home()}else note(150)}]),[t('Назад','Back'),home]])
}
function wear(){
 const i=+prefs.get('wear');if(!i)return;
 ctx.save();ctx.translate(23,-42);
 if(i===3){ctx.translate(10,-35);ctx.fillStyle='#ffce4d';ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(-15,-14);ctx.lineTo(-6,-8);ctx.lineTo(0,-18);ctx.lineTo(6,-8);ctx.lineTo(15,-14);ctx.lineTo(12,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#703914';ctx.stroke()}
 else {ctx.rotate(.55);ctx.fillStyle=i===1?'#cc3238':'#3e94cb';ctx.fillRect(-14,-3,31,6);if(i===2){ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(0,16);ctx.lineTo(16,0);ctx.fill()}else{ctx.fillStyle='#ffd451';ctx.fillRect(6,2,6,6)}}
 ctx.restore()
}
function dressMenu(){
 const i=+prefs.get('wear'),el=$('#mascot');el.querySelector('span')?.remove();if(!i)return;
 const b=document.createElement('span');el.append(b);b.style.cssText='position:absolute;left:30%;top:54%;width:40%;height:4%;border:2px solid #6c3426;background:#c73135;border-radius:20px';
 if(i===2)b.style.cssText+=';background:#378dca;height:15%;clip-path:polygon(0 0,100% 0,50% 100%)';
 if(i===3)b.style.cssText+=';left:36%;width:28%;top:1%;height:14%;background:#ffcf42;clip-path:polygon(0 15%,28% 42%,50% 0,72% 42%,100% 15%,90% 100%,10% 100%)'
}
