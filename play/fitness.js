'use strict';
const fitPath=[[715,245,825,155],[430,690,430,210],[785,160,675,325,815,155]];
function fitCount(){return puzzle.leo.phase}
function fitGoal(){return fitPath[room-32][fitCount()]||480}
function fitWidth(){return 1+.34*(1-(room-32+fitCount()/fitPath[room-32].length)/3)}
function fitHint(){
 const s=puzzle.leo;
 $('#roomName').textContent=t('21 · Бздочь берётся за форму','21 · Bzdoch Gets Fit')+'   '+(room-31)+'/3';
 $('#hint').textContent=(s.finish?t('Тренировка завершена!','Workout complete!'):room===32?t('Разминка. Беги к флажку и меняй направление.','Warm up. Run to each flag and turn back.'):room===33?t('Прыгай через обручи по стрелке.','Jump through each marked hoop.'):t('Возьми мяч зубами и отнеси Лео.','Pick up the ball with bite and deliver it to Leo.'))+'   '+fitCount()+'/'+fitPath[room-32].length
}
function fitScore(){
 const s=puzzle.leo;if(s.finish)return;
 note(440+65*s.phase,.18);if(++s.phase===fitPath[room-32].length)s.finish=1.6;
}
function fitBite(){if(room===34&&!puzzle.leo.finish&&ground&&nearX(fitGoal(),72))fitScore()}
function fitStep(dt,dx){
 const s=puzzle.leo;
 if(s.finish){s.finish-=dt;if(s.finish<=0){if(room===34){s.finish=1;chapterWon()}else enter(room+1)}return}
 if(dx)face=dx;
 x=Math.max(67,Math.min(890,x+dx*dt*(169+21*(room-32)+fitCount()*5)));
 if(!ground){vy+=1000*dt;y+=vy*dt;if(y>=FLOOR){ground=true;vy=0;y=FLOOR}}
 if(room===32&&nearX(fitGoal(),32)||room===33&&nearX(fitGoal(),47)&&y<385)fitScore()
}
function fitDraw(){
 const s=puzzle.leo,v=fitGoal(),i=fitCount();
 ctx.save();
 ctx.fillStyle='#192931ee';ctx.fillRect(276,102,408,20);ctx.fillStyle='#89d7aa';ctx.fillRect(280,106,400*(room-32+i/fitPath[room-32].length)/3,12);
 if(s.finish){const img=fitImages[1];if(img.naturalWidth)ctx.drawImage(img,405,141,150,200)}
 else {
 if(room===32){
 const img=fitImages[0];if(img.naturalWidth)ctx.drawImage(img,57,125,133,137);
 ctx.fillStyle='#f9cc75';ctx.fillRect(v-3,350,6,99);ctx.fillStyle='#dc4d3e';ctx.beginPath();ctx.moveTo(v,349);ctx.lineTo(v+50,369);ctx.lineTo(v,388);ctx.fill()
 }
 if(room===33)for(const u of [210,430,690]){ctx.lineWidth=9;ctx.strokeStyle=u===v?'#ffcf55':'#e0e6dd99';ctx.beginPath();ctx.ellipse(u,326,37,69,0,0,7);ctx.stroke()}
 if(room===34){pic('leoUp',fitPath[2][i|1]-45,373,90,76);pic('ball',i%2?x+face*48-16:v-16,i%2?y-57:415,34,34)}
 beacon(v,room===33?238:323)
 }
 ctx.restore()
}
const fitImages=['start.jpg','finish.jpg'].map(src=>{let img=new Image();img.src=src;return img})
