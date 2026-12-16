'use strict';
const extraTitles=[['Пакет с секретом','A bag of secrets'],['Косточки за задвижкой','The biscuit puzzle'],['Операция «Тапки»','Operation Slippers']];
function resetExtra(){
 return {time:0,progress:0,broken:false,collected:new Set(),pin:0,drag:0,chewing:0,slippers:[0,0],caught:0};
}
function extraHint(){
 const s=puzzle.extra;
 let message;
 if(room===6)message=s.broken?t('Собери рассыпавшиеся вкусняшки','Collect the scattered treats'):t('Прыгни на ящик и удерживай зубы у пакета','Jump on the crate and hold bite by the bag');
 if(room===7)message=s.pin===2?t('Косточки выпали! Подбери обе.','Both bones are free! Collect them.'):s.pin===0?t('Подпрыгни у верхней ручки, зажми зубы и тяни влево','Jump to the upper handle, hold bite and pull left'):t('Теперь потяни нижнюю ручку влево','Now pull the lower handle left');
 if(room===8)message=s.caught>0?t('Попался! Притворись, что просто проходил.','Caught! Try looking innocent.'):lookState()===2?t('Хозяйка смотрит. Отпусти зубы!','She is watching. Release bite!'):lookState()===1?t('Сейчас обернётся… Отпусти зубы!','She is turning… Release bite!'):t('Хозяйка читает. Удерживай зубы рядом с тапком.','She is reading. Hold bite beside a slipper.');
 $('#roomName').textContent=t('Глава ','Chapter ')+(room-1)+' · '+t(...extraTitles[room-6]);$('#hint').textContent=message;
}
function lookState(){if(fun.noise>75)return 2;if(fun.noise>55)return 1;const t=puzzle.extra.time%6.4;return t<3.6?0:t<4.7?1:2}
function extraFloor(px){
 if(room===6&&px>=469&&px<=756&&y<=385)return 380;
 return FLOOR;
}
function extraStep(dt,dx){
 const s=puzzle.extra; s.time+=dt;
 const bite=pressed.has('bite');if(!bite)s.grabbing=false;
 if(dx)face=dx;
 const previousY=y;
 x=Math.max(54,Math.min(905,x+dx*dt*(s.grabbing?116:205)));
 const floor=extraFloor(x);
 if(ground&&y===floor)vy=0;
 else{ground=false;vy+=1000*dt;y+=vy*dt;if(vy>=0&&previousY<=floor+7&&y>=floor){y=floor;ground=true;vy=0}}
 s.chewing=0;
 if(room===6){
  if(!s.broken&&y<=390&&Math.abs(x-634)<82&&bite){s.progress+=dt;s.chewing=1;face=x<634?1:-1;if(s.progress>=1.8){s.broken=true;s.spill=s.time;note(790,.23)}}
  if(s.broken&&s.time-s.spill>.45)[380,782,862].forEach((v,i)=>{if(Math.abs(x-v)<33&&ground&&y===FLOOR)s.collected.add(i)});
  if(s.collected.size===3)fun.tidy=true
 }else if(room===7){
  if(s.pin<2){
   const h=s.pin===0?335:393;
   if(!s.grabbing&&bite&&Math.abs(x-555)<65&&Math.abs(y-47-h)<45)s.grabbing=true;
   if(s.grabbing&&dx<0){face=1;s.drag+=116*dt;if(s.drag>=62){s.drag=0;s.pin++;s.grabbing=false;note(585,.16)}}
  }else{
   [445,722].forEach((v,i)=>{if(Math.abs(x-v)<34&&ground)s.collected.add(i)});
   if(s.collected.size===2){chapterWon();return}
  }
 }else{
  s.caught=Math.max(0,s.caught-dt);
  const target=[440,580].findIndex((pos,i)=>Math.abs(pos-x)<64&&s.slippers[i]<1);
  if(!s.caught&&bite&&ground&&target>=0){
   if(lookState()===2){fun.clean=false;s.slippers[target]=0;s.caught=1.0;x=290;note(155,.2)}
   else{face=x<[440,580][target]?1:-1;s.chewing=1;s.slippers[target]=Math.min(1,s.slippers[target]+dt*.47)}
  }
  if(s.slippers.every(a=>a>=1))fun.tidy=true
 }
 extraHint();
}
function treat(px,py,angle){
 ctx.save();ctx.translate(px,py);ctx.rotate(angle);ctx.strokeStyle='#6b431d';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.stroke();
 ctx.fillStyle='#ffcf79';ctx.fillRect(-9,-3,18,6);
 for(const side of [-1,1])for(const dy of [-3,3]){ctx.beginPath();ctx.arc(side*9,dy,4.5,0,7);ctx.fill()}ctx.restore();
}
function meter(px,py,f){
 ctx.fillStyle='#272328';ctx.fillRect(px-35,py,70,7);ctx.fillStyle='#ffc770';ctx.fillRect(px-33,py+2,66*Math.min(1,f),3)
}
function extraProps(){
 const s=puzzle.extra;
 if(room===6){
  pic('drawer',468,378,290,74);pic(s.broken?'ripped':'trash',586,268+(s.chewing?Math.sin(s.time*35)*2:0),100,112);
  if(s.broken){[380,782,862].forEach((v,i)=>{if(!s.collected.has(i)){const f=Math.min(1,(s.time-s.spill)/.65);treat(634+(v-634)*f,311+126*f*f-45*Math.sin(f*Math.PI),i*.5)}})}
  else if(s.progress)meter(640,254,s.progress/1.8)
 }else if(room===7){
  pic('dispenser',558,244,160,205);
  for(let i=0;i<2;i++){const py=[334,392][i];if(i>=s.pin){const delta=i===s.pin?s.drag:0;plank(546-delta,py,685-delta,py,7);ctx.fillStyle='#ffce55';ctx.fillRect(538-delta,py-4,17,14)}}
  if(s.pin<2){treat(623,s.pin===0?310:370,-.15);treat(666,s.pin===0?314:373,.2)}
  else [445,722].forEach((v,i)=>{if(!s.collected.has(i))treat(v,437,.18-i*.42)})
 }else{
  const state=lookState();pic(state===2?'watching':'reading',738,157,150,293);
  if(state){ctx.fillStyle=state===2?'#b4403c':'#d99d32';ctx.beginPath();ctx.arc(756,158,16,0,7);ctx.fill();ctx.font='bold 22px sans-serif';ctx.fillStyle='#fff7dd';ctx.fillText(state===2?'!':'…',state===2?752:745,165)}
  [440,580].forEach((v,i)=>{ctx.save();ctx.translate(v,449);const f=s.slippers[i];ctx.scale(1-f*.30,1-f*.49);pic('slipper',-31,-32,64,32);ctx.restore();if(f>0){for(let j=0;j<Math.ceil(f*6);j++){ctx.fillStyle=j%2?'#e7bc8c':'#9a4040';ctx.fillRect(v-36+j*14,448+(j%3)*2,5,3)}meter(v,402,f)}})
 }
}
