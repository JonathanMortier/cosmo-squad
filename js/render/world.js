// Dessin du niveau : décor, cases, pièces, personnages, tirs et particules.
import { T, ROWS, WPN, PCOL, ARTS, FEATURES } from '../config.js';
import { drawBackdrop, drawHall, castleOn, castleTile } from './backdrop.js';
import { S } from '../state.js';
import { hash } from '../utils.js';
import { solid } from '../level.js';
import { ctx, rr, dpr } from './canvas.js';
import { drawHero, drawGlorb, drawFlyer, drawBouncer, drawSpitter, drawFireball, drawWeapon, drawMushroom } from './sprites.js';
import { hud } from './hud.js';
import { t } from '../i18n.js';

// Trois couches d'étoiles pour la parallaxe
const stars = [[], [], []];
for (let l = 0; l < 3; l++) for (let i = 0; i < 90; i++) stars[l].push([Math.random() * 1600, Math.random() * 600, Math.random()]);

// Ciel étoilé, planète et collines en parallaxe
function drawBg(){
  const Wd=S.view.w,Hh=S.view.h,gy=(S.secret?S.ROWS-2:12)*T-S.cam.y; // sol à l'écran (niveau secret : tout en bas)
  if(castleOn()){drawHall(Wd,Hh,gy);return;} // niveau de boss : dans un château de l'espace (bêta)
  const g=ctx.createLinearGradient(0,0,0,Hh);g.addColorStop(0,S.W.sky[0]);g.addColorStop(.6,S.W.sky[1]);g.addColorStop(1,S.W.sky[2]);
  ctx.fillStyle=g;ctx.fillRect(0,0,Wd,Hh);
  stars.forEach((L,l)=>{const par=.03+l*.05;for(const[sx,sy,b]of L){const x=((sx-S.cam.x*par)%1600+1600)%1600;if(x>Wd)continue;
    const tw=.5+.5*Math.sin(S.t*2+b*30);ctx.globalAlpha=.35+.65*b*tw;ctx.fillStyle=b>.85?'#ffe7b0':'#fff';const s=l===2?2:1.2;ctx.fillRect(x,sy*(Hh/600),s,s)}});
  ctx.globalAlpha=1;
  const ex=Wd*.78-S.cam.x*.02,ey=Math.max(60,Math.min(gy*.28,Hh*.35)),er=38;
  if(S.W.earth){
    ctx.fillStyle='#4f9dff33';ctx.beginPath();ctx.arc(ex,ey,er+10,0,7);ctx.fill();
    ctx.fillStyle='#2d6fe0';ctx.beginPath();ctx.arc(ex,ey,er,0,7);ctx.fill();
    ctx.save();ctx.clip();ctx.fillStyle='#3ec27a';
    for(const[a,b,c,d]of[[-18,-12,16,10],[8,6,14,12],[-6,20,10,6],[14,-20,9,7]]){ctx.beginPath();ctx.ellipse(ex+a,ey+b,c,d,.4,0,7);ctx.fill()}
    ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(ex-4,ey-28,20,5,0,0,7);ctx.fill();
    ctx.fillStyle='#0008';ctx.beginPath();ctx.arc(ex+16,ey+10,er,0,7);ctx.fill();ctx.restore();
  }else{
    ctx.strokeStyle=S.W.planet+'88';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(ex,ey,er*1.7,er*.45,-.3,Math.PI,2*Math.PI);ctx.stroke();
    ctx.fillStyle=S.W.planet;ctx.beginPath();ctx.arc(ex,ey,er,0,7);ctx.fill();
    ctx.save();ctx.clip();ctx.fillStyle='#0000002a';for(let i=-2;i<3;i++)ctx.fillRect(ex-er,ey+i*14,er*2,6);
    ctx.fillStyle='#0007';ctx.beginPath();ctx.arc(ex+16,ey+10,er,0,7);ctx.fill();ctx.restore();
    ctx.strokeStyle=S.W.planet;ctx.beginPath();ctx.ellipse(ex,ey,er*1.7,er*.45,-.3,0,Math.PI);ctx.stroke();
  }
  if(FEATURES.parallax)drawBackdrop(Wd,Hh,gy,ex); // châteaux de l'espace, satellites, étoiles filantes (bêta)
  for(const[par,off,col,amp]of[[.2,120,S.W.hills[0],38],[.45,60,S.W.hills[1],26]]){
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,Hh);
    for(let x=0;x<=Wd+20;x+=20){const wx=x+S.cam.x*par;ctx.lineTo(x,gy-off+Math.sin(wx*.006)*amp+Math.sin(wx*.017+1)*amp*.4)}
    ctx.lineTo(Wd,Hh);ctx.fill();
  }
}

function drawTile(c,x,y,tx,ty){
  if(drawDecorTile(c,x,y))return;
  if(c==='#'){
    const top=!solid(tx,ty-1);
    if(castleOn())return castleTile(x,y,top,tx,ty);
    ctx.fillStyle=S.W.body;ctx.fillRect(x,y,T+.5,T+.5);
    if(top){ctx.fillStyle=S.W.top;ctx.fillRect(x,y,T+.5,6);ctx.fillStyle=S.W.top2;ctx.fillRect(x,y+6,T+.5,4)}
    const h=hash(tx,ty);
    if(h>.45){ctx.fillStyle=S.W.crater;ctx.beginPath();ctx.ellipse(x+6+h*18,y+(top?18:10)+h*6,4+h*4,2.5+h*2,0,0,7);ctx.fill()}
  }else if(c==='R'){
    ctx.fillStyle=S.W.rock[0];ctx.fillRect(x,y,T,T);ctx.fillStyle=S.W.rock[1];ctx.fillRect(x,y,T,4);ctx.fillRect(x,y,4,T);
    ctx.fillStyle=S.W.rock[2];ctx.fillRect(x+T-4,y,4,T);ctx.fillRect(x,y+T-4,T,4);
  }else if(c==='='){
    ctx.fillStyle='#2e3a73';ctx.fillRect(x,y,T+.5,T*.6);ctx.fillStyle='#7fa3ff';ctx.fillRect(x,y,T+.5,5);
    ctx.fillStyle='#1d2552';ctx.fillRect(x,y+T*.6-4,T+.5,4);ctx.fillStyle='#b8cbff';ctx.fillRect(x+5,y+10,3,3);ctx.fillRect(x+T-8,y+10,3,3);
  }else if(c==='!'){
    rr(ctx,x+1,y+1,T-2,T-2,6);ctx.fillStyle='#1fb89a';ctx.fill();
    rr(ctx,x+4,y+4,T-8,T-8,4);ctx.fillStyle='#0d6e5c';ctx.fill();
    const g=.8+.2*Math.sin(S.t*6);ctx.fillStyle=`rgba(200,255,240,${g})`;
    ctx.fillRect(x+8,y+12,14,6);ctx.fillRect(x+20,y+13,4,4);ctx.fillRect(x+10,y+17,4,6);
  }else if(c==='?'||c==='B'||c==='M'){ // « M » : bloc « ? » qui cache un champi cosmique (même aspect)
    const used=c==='B';
    rr(ctx,x+1,y+1,T-2,T-2,6);ctx.fillStyle=used?'#4b4466':'#ff7a1a';ctx.fill();
    rr(ctx,x+4,y+4,T-8,T-8,4);ctx.fillStyle=used?'#3a3452':'#d4560a';ctx.fill();
    if(!used){const pu=.75+.25*Math.sin(S.t*5);ctx.fillStyle='#fff3c2';ctx.beginPath();
      ctx.moveTo(x+16,y+7);ctx.lineTo(x+16+7*pu,y+16);ctx.lineTo(x+16,y+25);ctx.lineTo(x+16-7*pu,y+16);ctx.fill()}
  }
}

// Pics (non solides, posés sur le sol), plateformes friables (fissurées ; « c » : elle tremble avant de tomber)
function drawDecorTile(c,x,y){
  if(c==='^'){
    ctx.fillStyle='#3a3452';ctx.fillRect(x,y+T-5,T,5);
    for(let i=0;i<3;i++){const a=x+2+i*10;
      ctx.fillStyle='#c8c3e0';ctx.beginPath();ctx.moveTo(a,y+T-4);ctx.lineTo(a+5,y+T-18);ctx.lineTo(a+10,y+T-4);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(a+5,y+T-18);ctx.lineTo(a+6.5,y+T-11);ctx.lineTo(a+4,y+T-11);ctx.fill()}
    return true;
  }
  if(c==='C'||c==='c'){
    const sh=c==='c'?(Math.random()-.5)*4:0;x+=sh;
    ctx.fillStyle=c==='c'?'#a8805a':'#8a6a4a';ctx.fillRect(x,y,T+.5,T*.6);ctx.fillStyle='#d6b07a';ctx.fillRect(x,y,T+.5,5);
    ctx.fillStyle='#5a4030';ctx.fillRect(x,y+T*.6-4,T+.5,4);
    ctx.strokeStyle='#4a3020';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+9,y+5);ctx.lineTo(x+13,y+10);ctx.lineTo(x+10,y+15);
    ctx.moveTo(x+23,y+5);ctx.lineTo(x+20,y+11);ctx.lineTo(x+24,y+16);ctx.stroke();
    return true;
  }
  return false;
}

// Ressort : socle, spirale et plateau (écrasé quand on vient de rebondir)
function drawSpring(s){
  const q=s.sq>0?Math.sin(s.sq/.25*Math.PI):0,x=s.x,b=s.y+s.h,top=s.y+q*8;
  rr(ctx,x+1,b-6,s.w-2,6,2);ctx.fillStyle='#4b4466';ctx.fill();
  ctx.strokeStyle='#ffd34d';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();
  const h=b-6-(top+6);for(let i=0;i<=5;i++){const yy=b-6-h*i/5;ctx.lineTo(x+(i%2?s.w-6:6),yy)}ctx.stroke();ctx.lineCap='butt';
  rr(ctx,x-1,top,s.w+2,7,3);ctx.fillStyle='#ff7a1a';ctx.fill();ctx.fillStyle='#ffd0a0';ctx.fillRect(x+3,top+1.5,s.w-6,2);
}

// Zone de basse gravité : voile turquoise et bulles qui montent lentement
function drawZone(z){
  const w=z.x1-z.x0,h=12*T;
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(92,242,200,0)');g.addColorStop(1,'rgba(92,242,200,.13)');
  ctx.fillStyle=g;ctx.fillRect(z.x0,0,w,h);
  ctx.fillStyle='rgba(92,242,200,.35)';ctx.fillRect(z.x0,0,2,h);ctx.fillRect(z.x1-2,0,2,h);
  for(let i=0;i<Math.floor(w/20);i++){const r=hash(i,z.x0),yy=h-((S.t*(18+r*20)+r*h)%h),xx=z.x0+8+((i*20+Math.sin(S.t+i)*6)%(w-16));
    ctx.globalAlpha=.25+.35*r;ctx.fillStyle='#bff8e8';ctx.beginPath();ctx.arc(xx,yy,1.5+r*2.5,0,7);ctx.fill()}
  ctx.globalAlpha=1;
}

// Plateforme mobile : coque métallique, bords lumineux, réacteurs dessous (flamme vers le bas)
function drawLift(l){
  const x=Math.round(l.x),y=Math.round(l.y),g=.6+.4*Math.sin(S.t*10+l.x);
  ctx.fillStyle=`rgba(92,242,200,${.35*g})`;ctx.beginPath();ctx.ellipse(x+l.w*.25,y+l.h+6,6,9*g,0,0,7);ctx.ellipse(x+l.w*.75,y+l.h+6,6,9*g,0,0,7);ctx.fill();
  rr(ctx,x,y,l.w,l.h,5);ctx.fillStyle='#3a4a8a';ctx.fill();
  ctx.fillStyle='#9fd8ff';ctx.fillRect(x+4,y+1,l.w-8,3);
  ctx.fillStyle='#232c5c';ctx.fillRect(x+6,y+l.h-4,l.w-12,3);
  ctx.fillStyle='#5cf2c8';for(const k of [.25,.5,.75]){ctx.fillRect(x+l.w*k-2,y+6,4,3)}
}

function drawCoin(c){
  const s=Math.abs(Math.cos(c.t*3)),yy=c.y+Math.sin(S.t*3+c.x)*2;
  ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(c.x,yy,9*s+1.5,10,0,0,7);ctx.fill();
  ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.ellipse(c.x-2*s,yy-2,3*s+.5,4,0,0,7);ctx.fill();
}

function drawPlayer(q,i){
  const p=q.p;if(!p||p.hidden)return;if(p.inv>0&&Math.floor(S.t*14)%2)return;
  ctx.save();ctx.translate(Math.round(p.x+p.w/2),Math.round(p.y));
  if(S.coop){ // repère J1 / J2
    const y=-30+Math.sin(S.t*4+i*2)*2;
    ctx.font='8px "Press Start 2P",monospace';ctx.textAlign='center';ctx.textBaseline='bottom';
    ctx.fillStyle='#000a';const lb=t('p')+(i+1);ctx.fillText(lb,1,y-5);ctx.fillStyle=PCOL[i];ctx.fillText(lb,0,y-6);
    ctx.beginPath();ctx.moveTo(-4,y-3);ctx.lineTo(4,y-3);ctx.lineTo(0,y+1);ctx.fill();
  }
  if(p.big>0){ // champi cosmique : héros 1,5 fois plus grand (pieds au même endroit), aura violette ;
    // il clignote pendant les 3 dernières secondes
    const k=p.big<3&&Math.floor(S.t*8)%2?1.2:1.5,g=.5+.5*Math.sin(S.t*8);
    ctx.fillStyle=`rgba(176,124,255,${.18+.12*g})`;ctx.beginPath();ctx.ellipse(0,p.h/2-6,22*k/1.5+4,p.h*k/2+6,0,0,7);ctx.fill();
    ctx.translate(0,p.h);ctx.scale(k,k);ctx.translate(0,-p.h);
  }
  ctx.scale(p.face,1);
  drawHero(ctx,q.hero,{air:!p.on,ph:p.run*.06,ammo:q.ammo,shield:q.H.shield&&p.shield,glide:p.glide,slash:p.slash,dash:p.dash});
  ctx.restore();
}
function drawFoe(e){
  ctx.save();ctx.translate(Math.round(e.x+e.w/2),Math.round(e.y+e.h));
  if(e.dead>0){ctx.scale(1.3,.25);ctx.globalAlpha=Math.min(1,e.dead*2)}
  // sbire coriace (mode Difficile) : halo rouge, et corps rouge pour les Glorbs simples
  if(e.tough&&!e.dead){const g=.5+.5*Math.sin(S.t*6+e.x);ctx.fillStyle=`rgba(255,59,92,${.18+.14*g})`;ctx.beginPath();ctx.ellipse(0,-e.h/2,e.w*.85,e.h*.85,0,0,7);ctx.fill()}
  if(e.kind==='fly')drawFlyer(ctx,e);
  else if(e.kind==='bounce')drawBouncer(ctx,e);
  else if(e.kind==='spit')drawSpitter(ctx,e);
  else drawGlorb(ctx,e.dir,e.x,{armored:e.tough?e.hp>2:e.hp>1,angry:!!e.hunt,body:e.tough?'#e0365a':null});
  // points de vie restants (au-dessus des sbires qui en ont plus d'un)
  if(e.hp>1&&!e.dead){const n=e.hp,y=-e.h-(e.kind==='fly'?14:10);for(let i=0;i<n;i++){ctx.fillStyle='#08061caa';ctx.fillRect(-n*4+i*8-1,y-1,6,6);ctx.fillStyle=e.tough?'#ff3b5c':'#c8d0e0';ctx.fillRect(-n*4+i*8,y,4,4)}}
  ctx.restore();
}
function drawBoss(){
  const b=S.boss;ctx.save();ctx.translate(Math.round(b.x+b.w/2),Math.round(b.y+b.h));
  if(b.dead){ctx.globalAlpha=Math.max(0,b.dead/1.2);ctx.rotate((1.2-b.dead)*.5)}
  const ty=b.type||0,BODY=[null,'#b8402a','#5f7088','#3fd6b0','#d060b0'];
  if(b.st==='wind')ctx.translate((Math.random()-.5)*5,0); // le bélier tremble avant de charger
  if(ty===3)ctx.globalAlpha*=.25+.6*(b.alpha??1); // spectre : translucide
  drawGlorb(ctx,b.dir,0,{sc:2.6,angry:b.hp<b.max/2,flash:b.flash>0||(b.inv>0&&b.alpha>=.5&&Math.floor(S.t*20)%2),body:BODY[ty],feet:ty!==3});
  ctx.scale(2.6,2.6);
  if(ty===1){ // cornes de bélier
    ctx.strokeStyle='#efe3c4';ctx.lineWidth=3.2;ctx.lineCap='round';
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*8,-23);ctx.quadraticCurveTo(s*20,-30,s*18,-17);ctx.quadraticCurveTo(s*16,-11,s*12,-14);ctx.stroke()}
  }else if(ty===2){ // roche : cratères et fissures de lave
    ctx.fillStyle='#475670';for(const[x,y,r]of[[-7,-9,2.6],[7,-13,2.2],[2,-5,1.8]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
    ctx.strokeStyle=`rgba(255,122,26,${.6+.4*Math.sin(S.t*6)})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-10,-14);ctx.lineTo(-6,-17);ctx.lineTo(-3,-13);ctx.moveTo(9,-6);ctx.lineTo(5,-9);ctx.stroke();
  }else if(ty===3){ // bas du spectre en vagues
    ctx.fillStyle='#3fd6b0';for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(i*5.5,-3+Math.sin(S.t*8+i)*1.5,3,0,Math.PI);ctx.fill()}
  }else if(ty===4){ // couronne de l'Empereur
    ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.moveTo(-9,-25);ctx.lineTo(-10,-34);ctx.lineTo(-5,-29);ctx.lineTo(0,-36);ctx.lineTo(5,-29);ctx.lineTo(10,-34);ctx.lineTo(9,-25);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ff3b5c';ctx.beginPath();ctx.arc(0,-29,1.6,0,7);ctx.fill();ctx.fillStyle='#5cf2c8';ctx.beginPath();ctx.arc(-6,-28,1.2,0,7);ctx.arc(6,-28,1.2,0,7);ctx.fill();
  }
  if(b.st==='stun'){ // étourdi : étoiles qui tournent
    ctx.fillStyle='#ffd34d';for(let i=0;i<3;i++){const a=S.t*5+i*2.1;ctx.beginPath();ctx.arc(Math.cos(a)*12,-36+Math.sin(a)*3,1.8,0,7);ctx.fill()}
  }
  ctx.restore();
}
function drawItem(it){
  if(it.t>8&&Math.floor(S.t*10)%2)return;
  const x=it.x+10,y=it.y+10+Math.sin(S.t*5+it.x)*2;
  ctx.fillStyle='#ffffff22';ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.fill();
  if(it.type==='mush'){ctx.save();ctx.translate(x,y+2);drawMushroom(ctx,1.3);ctx.restore()}
  else if(it.type==='gun'){ctx.save();ctx.translate(x,y);drawWeapon(ctx,S.wpn);ctx.restore()}
  else if(it.type==='art'){ // RPG : artefact dans une bulle qui brille
    const a=ARTS.find(q=>q.id===it.art);ctx.fillStyle='#5cf2c855';ctx.beginPath();ctx.arc(x,y,13+Math.sin(S.t*6)*2,0,7);ctx.fill();
    ctx.font='18px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a?a.ic:'?',x,y+1)}
  else if(it.type==='life'){ctx.fillStyle='#ff6b8a';ctx.beginPath();ctx.moveTo(x,y+9);ctx.bezierCurveTo(x-14,y-1,x-7,y-12,x,y-4);ctx.bezierCurveTo(x+7,y-12,x+14,y-1,x,y+9);ctx.fill()}
  else{ctx.fillStyle='#ffd34d';ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rad=i%2?5:11;ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)}ctx.fill()}
}

function drawRocket(){
  if(!S.rocket.show)return;
  const{x,y}=S.rocket;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#ff7a1a';ctx.beginPath();ctx.moveTo(4,150);ctx.lineTo(14,95);ctx.lineTo(18,150);ctx.fill();
  ctx.beginPath();ctx.moveTo(60,150);ctx.lineTo(50,95);ctx.lineTo(46,150);ctx.fill();
  ctx.fillStyle='#f4f2ff';ctx.beginPath();ctx.moveTo(32,0);ctx.quadraticCurveTo(58,40,52,140);ctx.lineTo(12,140);ctx.quadraticCurveTo(6,40,32,0);ctx.fill();
  ctx.fillStyle='#ff7a1a';ctx.beginPath();ctx.moveTo(32,0);ctx.quadraticCurveTo(44,14,47,28);ctx.lineTo(17,28);ctx.quadraticCurveTo(20,14,32,0);ctx.fill();
  ctx.fillStyle='#2a54c9';ctx.beginPath();ctx.arc(32,58,11,0,7);ctx.fill();ctx.strokeStyle='#8e88ad';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#5ee6ff';ctx.fillRect(26,52,5,4);
  ctx.fillStyle='#c8c3e0';ctx.fillRect(14,100,36,4);ctx.fillRect(18,140,28,10);
  ctx.restore();
  if(S.state==='play'&&S.rocket.y>=S.rocket.ty){ctx.fillStyle='#ffffffcc';ctx.font='10px "Press Start 2P",monospace';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(t('arrival'),x+32,y-12+Math.sin(S.t*3)*3)}
}

function drawCheckpoint(){
  if(!S.checkpoint)return;
  const{x}=S.checkpoint,by=12*T;
  ctx.fillStyle='#c8c3e0';ctx.fillRect(x+6,by-64,4,64);
  ctx.fillStyle=S.checkpoint.hit?'#5cf2c8':'#6c6590';ctx.beginPath();ctx.moveTo(x+10,by-64);ctx.lineTo(x+34,by-56+Math.sin(S.t*4)*2);ctx.lineTo(x+10,by-48);ctx.fill();
}

// Dessine une image complète : décor, niveau, personnages, effets, puis HUD.
export function draw(){
  const d=dpr();
  ctx.setTransform(S.view.s*d,0,0,S.view.s*d,0,0);
  drawBg();
  const sx=S.shake>0?(Math.random()-.5)*S.shake*24:0,sy=S.shake>0?(Math.random()-.5)*S.shake*24:0;
  ctx.save();ctx.translate(-Math.round(S.cam.x)+sx,-Math.round(S.cam.y)+sy);
  for(const z of S.zones)if(z.x1>S.cam.x&&z.x0<S.cam.x+S.view.w)drawZone(z);
  const c0=Math.max(0,Math.floor(S.cam.x/T)),c1=Math.min(S.COLS-1,Math.ceil((S.cam.x+S.view.w)/T));
  const r0=Math.max(0,Math.floor(S.cam.y/T)),r1=Math.min(S.ROWS-1,Math.ceil((S.cam.y+S.view.h)/T));
  for(let ty=r0;ty<=r1;ty++)for(let tx=c0;tx<=c1;tx++){const c=S.grid[ty][tx];if(c!==' ')drawTile(c,tx*T,ty*T,tx,ty)}
  drawCheckpoint();drawRocket();
  for(const l of S.lifts)if(l.x+l.w>S.cam.x-20&&l.x<S.cam.x+S.view.w+20)drawLift(l);
  for(const s of S.springs)if(s.x+s.w>S.cam.x-20&&s.x<S.cam.x+S.view.w+20)drawSpring(s);
  for(const c of S.coins)if(c.x>S.cam.x-20&&c.x<S.cam.x+S.view.w+20)drawCoin(c);
  for(const it of S.items)drawItem(it);
  for(const e of S.enemies)if(e.x>S.cam.x-40&&e.x<S.cam.x+S.view.w+40)drawFoe(e);
  if(S.boss)drawBoss();
  S.players.forEach((q,i)=>drawPlayer(q,i));
  for(const b of S.bullets){
    if(b.k===4){drawFireball(ctx,b);continue} // boule de feu du champi cosmique
    const c=WPN[b.k].col;ctx.fillStyle=c;
    if(b.k===2){ctx.fillRect(b.x-26,b.y-2,52,4);ctx.fillStyle='#fff';ctx.fillRect(b.x-26,b.y-.5,52,1)}
    else if(b.k===3){ctx.fillStyle='#2a2140';ctx.beginPath();ctx.arc(b.x,b.y,7,0,7);ctx.fill();ctx.fillStyle=Math.floor(S.t*12)%2?'#ffd34d':'#ff3b5c';ctx.beginPath();ctx.arc(b.x+3,b.y-7,2.5,0,7);ctx.fill()}
    else ctx.fillRect(b.x-7,b.y-2,14,4)}
  for(const b of S.plasma){if(b.k==='fire'){drawFireball(ctx,b);continue}
    if(b.k==='meteor'){ // météore : ombre au sol qui grossit, puis la roche en feu
      const gy=12*T,near=Math.max(0,Math.min(1,1-(gy-b.y)/600));
      ctx.fillStyle=`rgba(255,59,92,${.2+.5*near})`;ctx.beginPath();ctx.ellipse(b.x,gy-2,8+16*near,3+3*near,0,0,7);ctx.fill();
      ctx.fillStyle='#ff7a1a66';ctx.beginPath();ctx.ellipse(b.x,b.y-16,7,18,0,0,7);ctx.fill();
      ctx.fillStyle='#6a5a66';ctx.beginPath();ctx.arc(b.x,b.y,10,0,7);ctx.fill();ctx.fillStyle='#ffb36b';ctx.beginPath();ctx.arc(b.x-3,b.y+3,3,0,7);ctx.fill();continue}ctx.fillStyle='#ff3b5c66';ctx.beginPath();ctx.arc(b.x,b.y,10,0,7);ctx.fill();ctx.fillStyle='#ffd0dc';ctx.beginPath();ctx.arc(b.x,b.y,5,0,7);ctx.fill()}
  for(const q of S.parts){ctx.globalAlpha=Math.min(1,q.life*2);ctx.fillStyle=q.c;ctx.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s)}
  ctx.globalAlpha=1;
  ctx.font='10px "Press Start 2P",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const x of S.texts){ctx.globalAlpha=Math.min(1,x.life*2);ctx.fillStyle='#000a';ctx.fillText(x.s,x.x+1,x.y+1);ctx.fillStyle=x.c;ctx.fillText(x.s,x.x,x.y)}
  ctx.globalAlpha=1;ctx.restore();
  if(S.state!=='title')hud();
}
