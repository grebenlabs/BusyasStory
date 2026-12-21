'use strict';
const duoNames=[['Лео играет в прятки','Hide and seek'],['Пас от Лео','Leo passes the ball'],['Два хвоста и один плед','Two tails, one blanket']];
const duoRooms=[8,7,0,4,5,8,7,6,0];
const hiding=[258,510,770];
const homeItems=['plaid','bunny','hedgehog'];
function duoHint(){
 const s=puzzle.leo,round=(room-23)%3;
 $('#roomName').textContent=t('Глава ','Chapter ')+(18+Math.floor((room-23)/3))+' · '+t(...duoNames[Math.floor((room-23)/3)])+' · '+(round+1)+'/3';
 let msg=t('У кого торчат ушки? Подойди и нажми зубы.','Spot the ears. Walk over and tap bite.');
 if(room>=26)msg=t('Перехвати мяч от Лео кнопкой с зубами. Пасов осталось ','Tap bite near the moving ball. Passes left ')+(2+round-s.phase);
 if(room>=29)msg=s.phase?t('Неси находку к Лео и нажми зубы у лежанки.','Carry it to Leo and tap bite at his bed.'):t('Лео ждёт '+['плед','зайца','ёжика'][round]+'. Подбери зубами.', 'Pick up the '+['blanket','bunny','hedgehog'][round]+' for Leo.');
 $('#hint').textContent=msg;
}
function duoNext(){
 note(740,.19);
 if((room-23)%3===2)chapterWon();else enter(room+1)
}
function ballPosition(){
 const speed=176+(room-26)*34;
 return 55+Math.abs(745-(puzzle.leo.run*speed)%1490)
}
function duoBite(){
 const s=puzzle.leo;
 if(room<26){
  if(s.phase)return;
  if(nearX(hiding[s.secret],62)){s.phase=1;s.run=0;note(620)}
  else {fun.clean=false;note(165)};
 }else if(room<29){
  if(s.run>=0&&Math.abs(x-ballPosition())<70&&nearX(zone(),104)&&(highPass()?!ground:ground)){
   s.phase++;s.run=-.35;note(645);
   if(s.phase===room-24)duoNext();else duoHint()
  }
 }else if(!s.phase&&nearX([610,732,692][room-29])&&ground){
  s.phase=1;note(490);duoHint()
 }else if(s.phase&&nearX(161)){if(room===31)fun.tidy=true;else duoNext()}
}
function duoStep(dt,dx){
 const s=puzzle.leo;s.run+=dt;
 if(room<26&&s.phase&&s.run>.85){duoNext();return}
 if(dx)face=dx;
 const before=x;x=Math.max(52,Math.min(905,x+dx*dt*207));
 if(room>=29&&Math.abs(x-418)<38&&y>397&&Math.abs(before-418)>=38)x=before;
 const floor=room>=29&&Math.abs(x-418)<38?397:FLOOR;
 if(y!==floor||!ground){
  ground=false;vy+=1000*dt;y+=vy*dt;
  if(y>=floor&&vy>=0){ground=true;y=floor;vy=0}
 }
}
function duoDraw(){
 const s=puzzle.leo;
 if(room<26){
  const px=hiding[s.secret];
  pic('leoUp',px-52,s.phase?274:room===23?292:332+6*Math.cos(s.run*4),112,113);
  hiding.forEach((v,i)=>pic(['basket','drawer','basket'][i],v-73,359+(room>23&&i===s.secret?5*Math.sin(s.run*10):0),146,90));
  if(s.phase)beacon(px,270);
 }else if(room<29){
  pic('leoUp',777,327,121,122);
  const ballX=s.run<0?790:ballPosition();
  pic('ball',ballX-17,highPass()?324:410-16*Math.abs(Math.sin(s.run*5)),35,35);
  if(nearX(ballX))beacon(ballX,376)
 }else{
  pic('nest',54,295,185,159);pic(room===31?'leo':'leoUp',91,305,123,101);
  pic('drawer',380,397,76,53);
  const item=homeItems[room-29],pos=fun.tidy?125:s.phase?x+face*48:[610,732,692][room-29];
  pic(item,pos-25,s.phase?y-53:407,51,item==='plaid'?22:41);
  if(!fun.tidy)beacon(s.phase?152:pos,s.phase?295:394)
 }
}

