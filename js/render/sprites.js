// Dessins des personnages, des sbires et des armes (formes vectorielles, sans images).
import { WPN } from '../config.js';
import { S } from '../state.js';
import { rr } from './canvas.js';

// Dessine un héros : origine au centre, en haut de la boîte (pieds à y=30), tourné vers la droite.
export function drawHero(c,id,o){
  const F=(col,f)=>{c.fillStyle=col;f()}, R=(x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
  const A=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  const E=(x,y,rx,ry,col,rot=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill()};
  const l1=o.air?-4:Math.sin(o.ph)*5, l2=o.air?3:-Math.sin(o.ph)*5, arm=o.air?-6:Math.sin(o.ph)*4;
  const legs=(a,b)=>{c.fillStyle=a;c.fillRect(-6+l1,22,6,8);c.fillRect(1+l2,22,6,8);c.fillStyle=b;c.fillRect(-7+l1,28,8,3);c.fillRect(l2,28,8,3)};
  const gun=()=>{if(o.ammo>0){c.fillStyle='#3c5a66';c.fillRect(4,14,14,5);c.fillStyle='#5cf2c8';c.fillRect(15,15,4,3);c.fillRect(6,18,3,4)}};
  if(o.dash>0){c.globalAlpha=.35;c.fillStyle='#ffd34d';c.fillRect(-26,8,18,14);c.globalAlpha=1}
  if(id===0){ // Nova
    legs('#d9d6ea','#ff7a1a');
    R(-13,9,8,13,3);F('#7d7898',()=>c.fill());R(-8,9,16,15,5);F('#fff',()=>c.fill());
    c.fillStyle='#ff7a1a';c.fillRect(-2,13,7,5);c.fillStyle='#5cf2c8';c.fillRect(0,14,2,2);
    gun();R(3,11+(o.ammo>0?0:arm*.3),5,10,2);F('#f1eefc',()=>c.fill());
    A(1,4,10,'#fff');c.strokeStyle='#cfcbe3';c.lineWidth=1.5;c.stroke();
    R(-1,-1,11,9,4);F('#3a8ef0',()=>c.fill());c.fillStyle='#bff4ff';c.fillRect(2,0,3,2);
    c.fillStyle='#ff7a1a';c.fillRect(-3,-7,2,4);A(-2,-8,2,'#ff7a1a');
  }else if(id===1){ // Bolt
    c.fillStyle='#3c4a5e';c.fillRect(-8+l1*.5,22,7,8);c.fillRect(1+l2*.5,22,7,8);
    R(-11,8,22,16,3);F('#8aa0b8',()=>c.fill());c.fillStyle='#5a6c84';c.fillRect(-7,12,13,6);A(3,15,2,'#ffd34d');
    gun();R(5,11,6,10,2);F('#5a6c84',()=>c.fill());
    R(-9,-7,18,15,3);F('#a9bccf',()=>c.fill());c.fillStyle='#13283a';c.fillRect(-6,-2,15,5);c.fillStyle='#5cf2c8';c.fillRect(3,-1,4,3);
    c.fillStyle='#5a6c84';c.fillRect(-1,-13,2,6);A(0,-14,2.5,'#ff3b5c');
    if(o.shield){c.strokeStyle='#5cf2c8aa';c.lineWidth=2;c.beginPath();c.arc(0,12,22,0,7);c.stroke();c.fillStyle='#5cf2c814';c.fill()}
  }else if(id===2){ // Zia
    if(o.glide){c.fillStyle='#c6ff4d99';c.beginPath();c.moveTo(-6,11);c.lineTo(-24,8);c.lineTo(-20,18);c.lineTo(-6,20);c.fill();c.beginPath();c.moveTo(6,11);c.lineTo(22,6);c.lineTo(18,17);c.lineTo(6,20);c.fill()}
    legs('#7b3fc4','#3a1f73');
    R(-7,9,14,15,5);F('#9b5de5',()=>c.fill());c.fillStyle='#ffd34d';c.fillRect(-7,18,14,2);
    gun();R(3,11+(o.ammo>0?0:arm*.3),4,9,2);F('#6ee07a',()=>c.fill());
    c.strokeStyle='#6ee07a';c.lineWidth=2;c.beginPath();c.moveTo(-3,-4);c.lineTo(-7,-13);c.moveTo(4,-4);c.lineTo(7,-13);c.stroke();
    A(-7,-13,2.5,'#c6ff4d');A(7,-13,2.5,'#c6ff4d');
    E(1,2,10,9,'#6ee07a');E(-1,2,3,4.5,'#14081f',-.2);E(6,2,3,4.5,'#14081f',.2);A(0,0,1,'#fff');A(7,0,1,'#fff');
  }else if(id===3){ // Rex
    c.strokeStyle='#8a5020';c.lineWidth=3;c.beginPath();c.moveTo(-8,15);c.quadraticCurveTo(-14,12,-14,4+Math.sin(S.t*12)*2);c.stroke();
    c.fillStyle='#8a5020';c.fillRect(-7+l1*.6,22,5,8);c.fillRect(3+l2*.6,22,5,8);
    R(-10,12,20,12,5);F('#d98c45',()=>c.fill());c.fillStyle='#ff3b5c';c.fillRect(-4,10,10,4);
    gun();
    E(3,3,9,8,'#d98c45');E(10,6,5,4,'#f0c08a');A(14,5,2,'#2a1408');A(5,1,1.8,'#14081f');E(-3,5,3,7,'#8a5020',-.3);
    c.strokeStyle='#bfe9ffaa';c.lineWidth=1.5;c.beginPath();c.arc(4,3,13,0,7);c.stroke();c.fillStyle='#bfe9ff18';c.fill();
  }else if(id===4){ // Luma
    A(0,10,18,'rgba(255,233,160,.18)');
    c.fillStyle='#fff3c2';c.fillRect(-5+l1*.5,25,5,5);c.fillRect(1+l2*.5,25,5,5);
    c.fillStyle='#b9a6ff';c.beginPath();c.moveTo(-10,27);c.lineTo(-5,8);c.lineTo(6,8);c.lineTo(11,27);c.fill();
    c.fillStyle='#ffd34d';c.fillRect(-10,25,21,2);
    gun();R(3,11+(o.ammo>0?0:arm*.3),4,9,2);F('#fff3c2',()=>c.fill());
    A(1,2,8,'#fff3c2');A(0,2,1.4,'#3a2a7a');A(5,2,1.4,'#3a2a7a');A(6,5,1.5,'#ffb0c0');
    c.fillStyle='#ffd34d';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+S.t,rad=i%2?2.5:6;c.lineTo(1+Math.cos(a)*rad,-9+Math.sin(a)*rad)}c.fill();
  }else if(id===5){ // Kiko
    c.strokeStyle='#8a5a2b';c.lineWidth=3;c.beginPath();c.moveTo(-6,20);c.quadraticCurveTo(-17,16,-13,6);c.stroke();
    legs('#8a5a2b','#ff7a1a');
    R(-7,10,14,14,5);F('#a8703a',()=>c.fill());E(1,17,4,5,'#f0d0a0');
    gun();R(3,11+(o.ammo>0?0:arm*.3),4,10,2);F('#a8703a',()=>c.fill());
    A(-8,4,3.5,'#a8703a');A(10,4,3.5,'#a8703a');A(10,4,1.8,'#f0d0a0');
    A(1,4,9,'#a8703a');E(3,6,6,5,'#f0d0a0');A(1,4,1.6,'#14081f');A(6,4,1.6,'#14081f');
    c.fillStyle='#ff7a1a';c.beginPath();c.arc(1,2,9.5,Math.PI,2*Math.PI);c.fill();c.fillStyle='#ffb37a';c.fillRect(-2,-6,6,2);
  }else if(id===6){ // Orion
    c.fillStyle='#c62f4a';c.beginPath();c.moveTo(-6,9);c.lineTo(-14,26+Math.sin(S.t*8)*2);c.lineTo(-2,24);c.fill();
    legs('#9aa4b8','#5a6478');
    R(-8,9,16,15,4);F('#c8d0e0',()=>c.fill());c.fillStyle='#ffd34d';c.fillRect(-2,13,5,5);
    if(o.slash>0){c.strokeStyle='#e8f6ff';c.lineWidth=4;c.beginPath();c.arc(6,12,24,-1.3+(.2-o.slash)*8,-.1+(.2-o.slash)*8);c.stroke();
      c.strokeStyle='#e8f6ff55';c.lineWidth=10;c.stroke()}
    else{c.fillStyle='#e8f6ff';c.fillRect(7,-2,3,16);c.fillStyle='#ffd34d';c.fillRect(4,13,9,2);c.fillStyle='#6a4020';c.fillRect(7,15,3,4)}
    gun();R(3,12,5,9,2);F('#dfe6f2',()=>c.fill());
    R(-7,-6,15,15,6);F('#dfe6f2',()=>c.fill());c.fillStyle='#1a2030';c.fillRect(0,0,8,3);
    c.fillStyle='#ff3b5c';c.beginPath();c.moveTo(-1,-6);c.quadraticCurveTo(-6,-15,-13,-9);c.quadraticCurveTo(-7,-10,-4,-4);c.fill();
  }else{ // Octo
    c.strokeStyle='#ff6b9e';c.lineWidth=4;c.lineCap='round';
    for(let i=0;i<4;i++){const bx=-7+i*5;c.beginPath();c.moveTo(bx,16);c.quadraticCurveTo(bx+Math.sin(S.t*10+i)*4,24,bx+Math.sin(S.t*10+i+1)*3,29);c.stroke()}
    c.lineCap='butt';gun();
    E(1,8,11,11,'#ff6b9e');A(-5,4,2,'#ff9dc0');A(-3,12,1.5,'#ff9dc0');
    E(0,8,3,3.5,'#fff');E(6,8,3,3.5,'#fff');A(1,8.5,1.6,'#14081f');A(7,8.5,1.6,'#14081f');
    c.strokeStyle='#bfe9ff99';c.lineWidth=1.5;c.beginPath();c.arc(1,7,14,0,7);c.stroke();
  }
}

// Sbire Glorb. Options : armored (casque), sc (taille, 2.6 pour le boss), angry (œil rouge),
// flash (touché), body (couleur du corps), feet (pieds visibles), tip (bout de l'antenne).
export function drawGlorb(ctx,dir,phase,o={}){
  const {armored=false,sc=1,angry=false,flash=false,body=null,feet=true,tip='#c6ff4d'}=o;
  ctx.save();ctx.scale(sc,sc);
  const w=Math.sin(S.t*10+phase)*2,d=dir,col=body||(sc>1?'#6a2fd0':'#8f4dff');
  if(feet){ctx.fillStyle='#3a1f73';ctx.fillRect(-10+w,-4,7,4);ctx.fillRect(3-w,-4,7,4)}
  ctx.fillStyle=flash?'#ffffff':col;ctx.beginPath();ctx.moveTo(-13,-3);ctx.quadraticCurveTo(-15,-26,0,-26);ctx.quadraticCurveTo(15,-26,13,-3);ctx.closePath();ctx.fill();
  ctx.fillStyle=body?'#ffffff40':'#b07cff';ctx.beginPath();ctx.ellipse(-5,-18,4,6,-.4,0,7);ctx.fill();
  if(armored){ctx.fillStyle='#aab4c8';ctx.beginPath();ctx.moveTo(-14,-17);ctx.quadraticCurveTo(-14,-30,0,-30);ctx.quadraticCurveTo(14,-30,14,-17);ctx.closePath();ctx.fill();
    ctx.fillStyle='#e6ecf5';ctx.fillRect(-8,-27,6,3)}
  else{ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-25);ctx.quadraticCurveTo(d*4,-33,d*7,-36);ctx.stroke();
    ctx.fillStyle=tip;ctx.beginPath();ctx.arc(d*7,-37,3+Math.sin(S.t*6)*.8,0,7);ctx.fill()}
  if(sc>1){ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.moveTo(-9,-26);ctx.lineTo(-7,-34);ctx.lineTo(-3,-29);ctx.lineTo(0,-36);ctx.lineTo(3,-29);ctx.lineTo(7,-34);ctx.lineTo(9,-26);ctx.fill()}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(d*2,-14,7,7.5,0,0,7);ctx.fill();
  ctx.fillStyle=angry?'#ff3b5c':'#1b9e4b';ctx.beginPath();ctx.arc(d*4,-14,4,0,7);ctx.fill();
  ctx.fillStyle='#0b0520';ctx.beginPath();ctx.arc(d*5,-14,2,0,7);ctx.fill();
  ctx.strokeStyle='#2a0f5c';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(d*-5,-24+(armored?3:0));ctx.lineTo(d*9,-21+(armored?2:0));ctx.stroke();
  ctx.fillStyle='#2a0f5c';ctx.fillRect(-4+d*2,-6,8,2);ctx.fillStyle='#fff';ctx.fillRect(-2+d*2,-6,2,2);ctx.fillRect(2+d*2,-6,2,2);
  ctx.restore();
}

// Glorb ailé : corps bleu, sans pieds, deux ailes qui battent.
export function drawFlyer(c,e){
  const flap=Math.sin(S.t*22+e.x)*.55;
  c.fillStyle='#d8f1ffcc';
  for(const s of[-1,1]){c.save();c.translate(s*8,-17);c.rotate(s*(flap-.35));c.beginPath();c.ellipse(s*10,0,12,5,0,0,7);c.fill();c.restore()}
  drawGlorb(c,e.dir,e.x,{body:'#3fa9f5',feet:false,tip:'#ffffff'});
}

// Glorb ressort : corps rose posé sur un ressort qui s'écrase à chaque atterrissage.
export function drawBouncer(c,e){
  const sq=e.squash>0?e.squash/.12:0, h=11-sq*7;
  c.strokeStyle='#c8d0e0';c.lineWidth=2.5;c.lineJoin='round';c.beginPath();c.moveTo(-6,0);
  for(let i=1;i<=4;i++)c.lineTo(i%2?6:-6,-h*i/4);
  c.stroke();
  c.save();c.translate(0,-h);c.scale(1+sq*.18,1-sq*.18);
  drawGlorb(c,e.dir,e.x,{body:'#ff5fa2',feet:false,tip:'#ffd34d'});
  c.restore();
}

// Glorb cracheur : corps orange, antenne en flamme, bouche qui rougeoie avant de tirer.
export function drawSpitter(c,e){
  const ch=e.charge||0;
  drawGlorb(c,e.dir,e.x,{body:'#ff6a2a',tip:Math.floor(S.t*12)%2?'#ffd34d':'#ff3b1a',angry:ch>0});
  if(ch>0){c.fillStyle=`rgba(255,211,77,${.4+.6*ch})`;c.beginPath();c.arc(e.dir*6,-6,3+ch*4,0,7);c.fill()}
}

// Boule de feu des Glorbs cracheurs
// Champi cosmique (centré sur l'origine) : chapeau violet à taches turquoise lumineuses, pied clair
export function drawMushroom(c,s=1){
  c.save();c.scale(s,s);
  const g=.5+.5*Math.sin(S.t*6);
  c.fillStyle=`rgba(176,124,255,${.25+.2*g})`;c.beginPath();c.arc(0,-1,15,0,7);c.fill();
  c.fillStyle='#efe6ff';rr(c,-5,-1,10,10,3);c.fill();
  c.fillStyle='#cbbcf0';c.fillRect(-5,6,10,2);
  c.fillStyle='#7a3cff';c.beginPath();c.moveTo(-12,1);c.quadraticCurveTo(-12,-13,0,-13);c.quadraticCurveTo(12,-13,12,1);c.closePath();c.fill();
  c.fillStyle='#b07cff';c.beginPath();c.moveTo(-9,-1);c.quadraticCurveTo(-9,-11,0,-11);c.quadraticCurveTo(4,-11,6,-9);c.quadraticCurveTo(-4,-8,-9,-1);c.fill();
  c.fillStyle=`rgba(92,242,200,${.7+.3*g})`;
  for(const[x,y,r]of[[-6,-5,2.2],[3,-8,2.6],[7,-3,1.8],[-1,-2,1.5]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  c.fillStyle='#fff';c.fillRect(-1,-14-2*g,2,2);
  c.restore();
}

export function drawFireball(c,b){
  const f=1+Math.sin(S.t*30+b.x)*.12;
  c.fillStyle='#ff7a1a55';c.beginPath();c.arc(b.x,b.y,11*f,0,7);c.fill();
  c.fillStyle='#ff5a1a';c.beginPath();c.arc(b.x,b.y,7*f,0,7);c.fill();
  c.fillStyle='#ffd34d';c.beginPath();c.arc(b.x,b.y,3.5,0,7);c.fill();
}

// Icône d'arme centrée sur l'origine
export function drawWeapon(c,i){
  const w=WPN[i];c.lineCap='round';
  if(i===0){c.fillStyle='#3c5a66';c.fillRect(-10,-4,18,7);c.fillRect(-8,2,5,8);c.fillStyle=w.col;c.fillRect(8,-3,6,5);c.fillRect(-4,-3,6,2)}
  else if(i===1){c.fillStyle='#5a4a20';c.fillRect(-10,-4,16,8);c.fillRect(-8,3,5,7);c.fillStyle=w.col;for(const a of[-.4,0,.4]){c.save();c.rotate(a);c.fillRect(8,-1.5,8,3);c.restore()}}
  else if(i===2){c.fillStyle='#5a2040';c.fillRect(-11,-3,14,6);c.fillRect(-8,2,5,8);c.fillStyle=w.col;c.fillRect(3,-1.5,14,3);c.fillStyle='#fff';c.fillRect(3,-.5,14,1)}
  else{c.fillStyle='#2a2140';c.beginPath();c.arc(0,2,8,0,7);c.fill();c.fillStyle=w.col;c.fillRect(2,-9,3,5);c.fillStyle='#ffd34d';c.beginPath();c.arc(5,-10,2,0,7);c.fill();c.fillStyle='#ffffff55';c.beginPath();c.arc(-3,-1,2.5,0,7);c.fill()}
}
