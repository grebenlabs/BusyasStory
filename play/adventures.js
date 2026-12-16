'use strict';
const adventures=[
 ['Только одну печеньку','Just one biscuit',6,'table'],
 ['Красный носок объявлен в розыск','The missing red sock',7,'line'],
 ['Кто пищит под диваном?','A squeak under the sofa',8,'sofa'],
 ['Банка с характером','The stubborn tin',6,'tin'],
 ['Заяц после отбоя','Bunny after bedtime',8,'bunny'],
 ['Я тут давно сплю','Already asleep',0,'nest'],
 ['Печенье прибывает на первый путь','Biscuit express',7,'train'],
 ['Концерт для Лео','A concert for Leo',8,'accordion']
];
const prompts=[
 [['У скатерти держи зубы. Отпускай, когда чашка качается.','Hold bite at the cloth. Release to steady the cup.'],['Подбери печенье слева от стола.','Collect the biscuit left of the table.']],
 [['У корзины держи зубы и двигайся вправо к верёвке.','Hold bite by the basket and push it right to pin the line.'],['Подпрыгни к красному носку и нажми зубы.','Jump by the red sock and tap bite.']],
 [['У трубки держи зубы и толкай вправо под диван.','Hold bite at the tube and push it under the sofa.'],['Догони пищалку и схвати, пока она не укатилась!','Catch the duck before it rolls away!']],
 [['Наступи на педаль у банки.','Step onto the pedal beside the tin.'],['Подтолкни кубик вправо на педаль, удерживая зубы.','Hold bite and push the block right onto the pedal.'],['Достань печенье из открытой банки кнопкой с зубами.','Tap bite at the open tin to get the biscuit.']],
 [['Подбери зайца у кровати.','Pick up the bunny by the bed.'],['Вернись влево. Перепрыгни скрипучую доску или убери тапок.','Return left. Jump the creaky board or put down the bunny and move the slipper.']],
 [['Стяни край пледа у кресла, удерживая зубы.','Hold bite to pull the blanket down beside the seat.'],['Запрыгни на подушку.','Jump onto the cushion.'],['Слышишь ложечку? Замри на подушке.','Hear the teaspoon? Stay perfectly still.']],
 [['Переведи стрелку посередине пути кнопкой с зубами.','Tap bite at the points in the middle.'],['Запусти паровоз слева кнопкой с зубами.','Tap bite by the engine on the left.'],['У ленты дёрни, когда вагон окажется под печеньем.','Pull the ribbon when the wagon is under the biscuit.'],['Забери печенье у вернувшегося паровоза.','Collect the biscuit from the returning train.']],
 [['Подойди к гармошке и нажми зубы.','Approach the accordion and tap bite.'],['Повтори подсвеченные кнопки по порядку.','Repeat the lit buttons in order.'],['Лео проснулся! Забери ёжика возле лежанки.','Leo is awake! Pick up the hedgehog by his bed.']]
];
function freshAdventure(){return {phase:0,value:0,heat:0,timer:0,bunny:true,quiet:false,loose:false,song:0,notes:0,demo:0,sounded:-1}}
function adventureHint(){
 const s=puzzle.adv,i=room-9;
 $('#roomName').textContent=t('Глава ','Chapter ')+(room-1)+' · '+t(...adventures[i]);
 $('#hint').textContent=t(...prompts[i][s.phase])
}
function stage(n){puzzle.adv.phase=n;puzzle.adv.value=0;puzzle.adv.timer=0;note(480);adventureHint()}
function nearX(pos,r=65){return Math.abs(pos-x)<r}
function adventureBite(){
 const s=puzzle.adv,n=s.phase;
 switch(room){
 case 9:if(n===1&&nearX(405))chapterWon();break;
 case 10:if(n===1&&nearX(583)&&y<405)chapterWon();break;
 case 11:if(n===1&&nearX(627+s.timer*58,70))chapterWon();break;
 case 12:if(n===2&&nearX(683))chapterWon();break;
 case 13:
  if(!n&&nearX(777)){s.bunny=true;stage(1)}
  else if(n&&nearX(530)&&!s.quiet){if(s.bunny){s.bunny=false;s.loose=x}else{s.quiet=true}}
  else if(!s.bunny&&nearX(s.loose)){s.bunny=true}
  break;
 case 15:
  if(!n&&nearX(450))stage(1);
  else if(n===1&&nearX(200))stage(2);
  else if(n===2&&nearX(645)){if(Math.abs(trainX()-625)<75)stage(3);else{fun.clean=false;stage(1);note(145)}}
  else if(n===3&&s.timer>1.3&&nearX(210))chapterWon();break;
 case 16:
  if(!n&&nearX(465)){stage(1);s.demo=.7*melody.length;s.sounded=-1}
  else if(n===2&&nearX(764))chapterWon();break;
 }
}
const songs=[[0,1,2],[2,0,1,0],[1,2,0,2,1]];let melody=songs[0];const pitches=[440,523.25,587.33];
function concertKey(k){
 const s=puzzle.adv;if(room!==16||dialog||screen!=='play'||s.phase!==1||s.demo>0)return;
 flashKey(k,k===melody[s.notes]);note(pitches[k],.26);if(k!==melody[s.notes]){fun.clean=false;s.notes=0;s.demo=.7*melody.length;s.sounded=-1;return}
 if(++s.notes===melody.length){if(s.song===2)stage(2);else{melody=songs[++s.song];s.notes=0;s.demo=.7*melody.length;s.sounded=-1}}
}
function trainX(){const s=puzzle.adv;return s.phase===2?200+Math.abs((s.timer*130)%1020-510)*-1+510:s.phase===3?Math.max(200,625-s.timer*320):200}
function adventureStep(dt,dx){
 const s=puzzle.adv,bite=pressed.has('bite');s.timer+=dt;
 const old=x;x=Math.max(52,Math.min(905,x+dx*200*dt));if(dx)face=dx;
 const floor=room===14&&s.phase>0&&x>560&&x<770&&y<=367?365:FLOOR;
 if(ground&&y===floor)vy=0;else{ground=false;vy+=1000*dt;y+=vy*dt;if(vy>=0&&y>=floor){y=floor;ground=true;vy=0}}
 switch(room){
 case 9:if(!s.phase){if(bite&&nearX(509)){s.value+=dt;s.heat+=dt;if(s.heat>1.05){fun.clean=false;s.value=0;s.heat=0;note(170)}}else s.heat=Math.max(0,s.heat-dt*2.7);if(s.value>1.85)stage(1)}break;
 case 10:case 11:case 12:{
  const index=room-10,start=[268,280,348][index],length=[182,145,185][index];
  if(room===12&&!s.phase&&nearX(584,41))stage(1);
  if(s.phase===(room===12?1:0)&&nearX(start+s.value,85)&&bite&&dx>0){s.value+=x-old;if(s.value>=length)stage(room===12?2:1)}
  if(room===11&&s.phase===1&&s.timer>4.5)stage(0);break}
 case 13:if(s.phase&&s.bunny){if(!s.quiet&&x>413&&x<468&&ground){fun.clean=false;x=530;note(155)}if(x<140)chapterWon()}break;
 case 14:if(!s.phase&&nearX(555)&&bite){s.value+=dt;if(s.value>.75)stage(1)}
  else if(s.phase===1&&ground&&floor===365){stage(2);note(880)}
  else if(s.phase===2){if(dx||bite||!ground){s.value=0;if(floor!==365)stage(1)}else if((s.value+=dt)>1.65)chapterWon()}break;
 case 16:if(s.demo>0){s.demo=Math.max(0,s.demo-dt);const k=Math.floor((.7*melody.length-s.demo)/.7);if(k<melody.length&&s.sounded!==melody[k]){note(pitches[melody[k]],.32);s.sounded=melody[k]}}break;
 }
}
function beacon(px,py){
 ctx.save();ctx.translate(px,py+Math.sin(clock*4)*3);
 ctx.fillStyle='#ffdb75';ctx.strokeStyle='#4b331e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-9,-12);ctx.lineTo(9,-12);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
function boardMarker(px,py,w){
 ctx.save();ctx.strokeStyle='#ffdb75';ctx.lineWidth=3;ctx.shadowColor='#ffbf4a';ctx.shadowBlur=8;ctx.strokeRect(px,py,w,10);ctx.restore();beacon(px+18,py-5)
}
function drawAdventure(){
 const s=puzzle.adv,n=s.phase,v=s.value;
 switch(room){
 case 9:pic('table',488,259,262,190);if(!n){treat(624-v*49,298,0);meter(536,271,s.heat);beacon(506,362)}else treat(405,432,-.2);break;
 case 10:pic('line',410,220,345,218);pic('basket',n?414:233+v,383,80,65);beacon(n?583:269+v,n?315:379);break;
 case 11:pic('sofa',425,275,288,170);plank(249+(n?145:v),436,435+(n?145:v),434,12);pic('duck',n?609+s.timer*58:567,405,41,38);break;
 case 12:pic('tin',584,313,139,135);plank(557,443,602,443,8);ctx.fillStyle='#ce975c';ctx.fillRect(n===2?560:326+v,418,34,31);if(n===2||nearX(585))treat(656,314,0);beacon(n===0?584:n===1?348+v:680,388);break;
 case 13:pic('nest',640,276,235,172);plank(406,448,480,446,6);pic('slipper',s.quiet?357:435,428,45,20);pic('bunny',!n?750:s.bunny?x+face*48-15:s.loose-16,!n?390:s.bunny?y-61:400,39,50);break;
 case 14:pic('nest',535,260,259,192);if(n===2){pic('reading',819,240,100,211);meter(689,240,v/1.65)}else beacon(572,n?323:382);break;
 case 15:plank(115,444,840,444,7);plank(445,443,602,414,5);plank(430,440,n?459:425,415,5);pic('train',trainX()-45,389,126,56);pic('cabinet',635,233,142,146);ctx.fillStyle='#be4c39';ctx.fillRect(644,331,5,71);treat(n===3?trainX()+47:658,n===3?397:314,0);beacon([450,200,645,210][n],369);break;
 case 16:pic('accordion',398,342,132,107);pic(n===2?'leoUp':'leo',696,n===2?320:351,160,n===2?130:97);pic('hedgehog',743,409,55,40);
  ctx.fillStyle='#fff0c8';ctx.font='bold 18px Georgia';ctx.fillText(t('Лео','Leo'),752,312);
  if(n!==1)beacon(n?766:465,330);break;
 }
}
