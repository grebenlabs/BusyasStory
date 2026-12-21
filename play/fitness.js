'use strict';
const fitPath=[[715,245,825,155],[430,690,430,210],[785,160,675,325,815,155]];
function fitCount(){return puzzle.leo.phase}
function fitGoal(){const i=fitCount();return (fitPath[room-32][i]||480)+(room===34&&i%2===0&&i<6?50*Math.sin((puzzle.leo.elapsed||0)*2.1):0)}
function fitWidth(){return 1+.34*(1-(room-32+fitCount()/fitPath[room-32].length)/3)}
function fitHint(){
 const s=puzzle.leo;
 $('#roomName').textContent=t('21 · Бздочь берётся за форму','21 · Bzdoch Gets Fit')+'   '+(room-31)+'/3';
 $('#hint').textContent=(s.finish?t('Тренировка завершена!','Workout complete!'):room===32?t('Разминка. Беги к флажку и меняй направление.','Warm up. Run to each flag and turn back.'):room===33?t('Прыгай с жёлтой метки в обруч.','Jump from a yellow mark into the hoop.'):fitCount()%2?t('Беги к Лео и нажми зубы, чтобы отдать мяч.','Run to Leo and bite to pass the ball.'):t('Подбеги к мячу и нажми зубы.','Run to the ball and bite.'))+'   '+fitCount()+'/'+fitPath[room-32].length
}
function fitScore(){
 const s=puzzle.leo;if(s.finish)return;
 note(440+65*s.phase,.18);if(++s.phase===fitPath[room-32].length)s.finish=room===34?4.8:1.6;
}
function fitBite(){
 if(room!==34||puzzle.leo.finish||!ground)return;
 if(nearX(fitGoal(),63))fitScore()
}
function fitStep(dt,dx){
 const s=puzzle.leo;
 s.elapsed=(s.elapsed||0)+dt;
 if(s.finish){s.finish-=dt;if(s.finish<=0){if(room===34){s.finish=1;chapterWon()}else enter(room+1)}return}
 if(dx)face=dx;
 const carrying=room===34&&s.phase%2;
 const speed=carrying?178:185+8*s.phase;
 s.speed=(s.speed||0)+(dx*speed-(s.speed||0))*Math.min(1,dt*(dx?10:21));
 x=Math.max(67,Math.min(890,x+s.speed*dt));
 if(!ground){vy+=1000*dt;y+=vy*dt;if(y>=FLOOR){ground=true;vy=0;y=FLOOR}}
 if(room===32&&nearX(fitGoal(),32)&&ground||room===33&&nearX(fitGoal(),36)&&y<376&&y>304)fitScore()
}
function photoCard(img,cx,angle,label,alpha){
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,233+20*(1-alpha));ctx.rotate(angle);
 ctx.shadowColor='#08081299';ctx.shadowBlur=14;ctx.shadowOffsetY=6;
 ctx.fillStyle='#ffecc7';ctx.fillRect(-85,-90,170,192);ctx.shadowBlur=ctx.shadowOffsetY=0;
 if(img.naturalWidth){
  const k=Math.max(154/img.width,150/img.height),w=154/k,h=150/k;
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(img,(img.width-w)/2,(img.height-h)*.42,w,h,-77,-82,154,150)
 }
 ctx.fillStyle='#ae4636';ctx.fillRect(-23,-95,46,12);
 ctx.textAlign='center';ctx.font='bold 21px Georgia';ctx.fillStyle='#683b31';ctx.fillText(label,0,92);ctx.restore()
}
function fitDraw(){
 const s=puzzle.leo,v=fitGoal(),i=fitCount();
 ctx.save();ctx.textAlign='center';
 ctx.fillStyle='#192931ee';ctx.fillRect(276,102,408,20);ctx.fillStyle='#89d7aa';ctx.fillRect(280,106,400*(room-32+i/fitPath[room-32].length)/3,12);
 for(const u of [412,546]){ctx.fillStyle='#17222a';ctx.fillRect(u,104,4,16)}
 if(s.finish){
  if(room===34){
   const q=4.8-s.finish;
   photoCard(fitImages[0],374,-.075,t('До','Before'),Math.min(1,q*3));
   photoCard(fitImages[1],586,.075,t('После','After'),Math.max(0,Math.min(1,(q-.4)*3)));
   pic('leoUp',735,373,90,76)
  }else{
   ctx.fillStyle='#1b283bee';ctx.fillRect(315,176,330,62);ctx.fillStyle='#ffda89';ctx.font='bold 24px Georgia';
   ctx.fillText(room===32?t('Разминка пройдена!','Warm-up complete!'):t('Все обручи пройдены!','Hoops complete!'),480,215)
  }
 }else{
 if(room===32){
  ctx.fillStyle='#f9cc75';ctx.fillRect(v-3,350,6,99);ctx.fillStyle='#dc4d3e';ctx.beginPath();ctx.moveTo(v,349);ctx.lineTo(v+50,369+4*Math.sin(clock*6));ctx.lineTo(v,388);ctx.fill();
  for(let n=1;n<5;n++){ctx.fillStyle='#ffda8999';ctx.font='bold 23px sans-serif';ctx.fillText(x<v?'›':'‹',x+(v-x)*n/5,447)}
 }
 if(room===33)for(const u of [210,430,690]){
  ctx.lineWidth=9;ctx.strokeStyle=u===v?'#ffcf55':'#e0e6dd88';ctx.beginPath();ctx.ellipse(u,326,37,69,0,0,7);ctx.stroke();
  if(u===v){ctx.fillStyle='#ffda89';for(const sign of [-1,1])ctx.fillRect(u+sign*84-17,443,34,6)}
 }
 if(room===34){pic('leoUp',fitPath[2][i|1]-45,373,90,76);pic('ball',i%2?x+face*48-16:v-16,i%2?y-57:415,34,34)}
 beacon(v,room===33?238:323)
 }
 ctx.restore()
}
const fitImages=['start.jpg','finish.jpg'].map(src=>{let img=new Image();img.src=src;return img})
