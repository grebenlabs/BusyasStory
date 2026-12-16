'use strict';
const leoNames=[['Догони Лео','Catch Leo'],['Лео на шкафу','Leo on the cupboard']];
const leoRooms=[6,7,8,7,8,0];
const leoHints=[
 ['Перепрыгни через ящик и следуй за Лео на кухне.','Jump over the crate and follow Leo through the kitchen.'],
 ['Оттяни корзину влево за ручку. Лео побежал в гостиную!','Pull the basket left by its handle. Leo ran to the living room!'],
 ['Возьми мяч зубами и поднеси Лео к креслу.','Take the ball to Leo by the armchair.'],
 ['В кладовой подбери кубик и принеси к выходу справа.','Fetch the block in the pantry and take it to the right exit.'],
 ['Подвинь ящик вправо, удерживая зубы. Он станет ступенькой.','Hold bite and slide the box right to make a step.'],
 ['Запрыгни на ящик и на шкаф. Рядом с Лео нажми зубы.','Jump onto the box and cupboard. Tap bite near Leo.']
];
function leoHint(){
 const rescue=room>=20;
 $('#roomName').textContent=t('Глава ','Chapter ')+(rescue?17:16)+' · '+t(...leoNames[rescue?1:0])+' · '+(1+(room-17)%3)+'/3';
 $('#hint').textContent=t(...leoHints[room-17]);
}
function leoBite(){
 const s=puzzle.leo;
 if(room===19&&nearX(356))s.phase=1;
 if(room===20&&nearX(565))s.phase=1;
 if(room===22&&nearX(719,80)&&y<295)chapterWon();
}
function leoStep(dt,dx){
 const s=puzzle.leo,old=x,prev=y,bite=pressed.has('bite');
 x=Math.max(52,Math.min(905,x+dx*205*dt));if(dx)face=dx;
 if(room===17&&((x>446&&x<545)||(x>719&&x<785))&&y>397)x=old;
 if(room===18&&s.drag<95&&x>510)x=old;
 if(room===18&&bite&&dx<0&&nearX(489-s.drag,85))s.drag=Math.min(95,s.drag+205*dt);
 if(room===21&&bite&&dx>0&&nearX(355+s.drag,85))s.drag=Math.min(210,s.drag+205*dt);
 let floor=room===22&&x>=605&&x<=820?270:room===22&&x>=475&&x<605?365:FLOOR;
 if(room===22&&floor<prev){x=old;floor=old>=605&&old<=820?270:old>=475&&old<605?365:FLOOR}
 if(!(ground&&prev===floor)){vy+=1000*dt;y+=vy*dt;ground=false;if(vy>=0&&y>=floor&&prev<=floor+5||y>=FLOOR){y=y>=FLOOR?FLOOR:floor;vy=0;ground=true}}
 s.run=Math.max(s.run,x);
 if(x>856&&([17,18].includes(room)||room===20&&s.phase||room===21&&s.drag>=210)){enter(room+1);return}
 if(room===19&&s.phase&&x>755)chapterWon();
}
function leoDraw(){
 const s=puzzle.leo;
 if(room===17)pic("basket",719,391,66,58);if(room===17)pic('drawer',446,391,102,58);
 if(room===18){pic('basket',486-s.drag,370,100,79);if(s.drag<95)beacon(504-s.drag,365)}
 if(room===19&&fun.open){pic('nest',759,282,150,166);pic('ball',s.phase?x+face*45:344,s.phase?y-48:425,27,25)}
 if(room===20){ctx.fillStyle='#dca36e';ctx.fillRect(s.phase?x+face*40:551,s.phase?y-46:416,31,31)}
 if(room===21){pic('drawer',345+s.drag,367,110,82);beacon(s.drag>=210?867:376+s.drag,360)}
 if(room===22){pic('cabinet',605,270,215,179);pic('drawer',475,365,130,84);beacon(713,187)}
 if((room<=19&&(room!==19||fun.open))||room===22){const px=room===22?683:room===19?780:Math.min(810,Math.max(520,s.run+150));const py=room===22?180:359;
  pic('leoUp',px,py,105,90);ctx.fillStyle='#fff0c8';ctx.font='bold 18px Georgia';ctx.fillText(t('Лео','Leo'),px+34,py-4)}
}
