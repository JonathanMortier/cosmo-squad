// Barre d'infos en jeu : pièces, vies, bouclier, munitions, score, niveau, vie du boss, bannière.
import { WPN, PCOL } from '../config.js';
import { S } from '../state.js';
import { ctx, rr } from './canvas.js';
import { drawWeapon } from './sprites.js';


export function hud(){
  ctx.font='12px "Press Start 2P",monospace';ctx.textBaseline='top';ctx.textAlign='left';
  const pd=14;let x=pd;
  ctx.fillStyle='#08061c99';rr(ctx,pd-6,pd-6,S.view.w-2*pd+12,30,8);ctx.fill();
  ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.arc(x+7,pd+9,7,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillText('×'+String(S.coinN).padStart(2,'0'),x+20,pd+3);x+=78;
  ctx.fillStyle='#ff6b8a';ctx.beginPath();const hx=x+7,hy=pd+9;ctx.moveTo(hx,hy+7);ctx.bezierCurveTo(hx-11,hy-1,hx-5,hy-9,hx,hy-3);ctx.bezierCurveTo(hx+5,hy-9,hx+11,hy-1,hx,hy+7);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillText('×'+S.lives,x+20,pd+3);x+=66;
  // bouclier et munitions de chaque joueur (précédés de J1 / J2 en coop)
  S.players.forEach((q,i)=>{
    if(S.coop){ctx.fillStyle=q.out?'#ffffff55':PCOL[i];ctx.fillText('J'+(i+1),x,pd+3);x+=34}
    if(q.H.shield&&q.p){ctx.strokeStyle=q.p.shield?'#5cf2c8':'#5cf2c844';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x+7,pd+9,7,0,7);ctx.stroke();x+=26}
    if(q.ammo>0){ctx.save();ctx.translate(x+8,pd+9);ctx.scale(.8,.8);drawWeapon(ctx,q.wpn);ctx.restore();ctx.fillStyle=WPN[q.wpn].col;ctx.fillText(String(q.ammo),x+28,pd+3);x+=68}
    else if(S.coop)x+=10;
  });
  ctx.textAlign='right';ctx.fillStyle='#fff';
  const lab=(S.level%5===0?'BOSS ':'NIV ')+S.level;
  if(S.view.w>=x+230){ctx.fillText(String(S.score).padStart(7,'0'),S.view.w-pd-100,pd+3);ctx.fillStyle='#d6d0ff';ctx.fillText(lab,S.view.w-pd,pd+3)}
  else{ctx.fillText(String(S.score).padStart(7,'0'),S.view.w-pd,pd+3);ctx.fillStyle='#d6d0ff';ctx.fillText(lab,S.view.w-pd,pd+30)}
  if(S.boss&&!S.boss.dead&&S.boss.wake<=0){
    const bw=Math.min(320,S.view.w-80),bx=(S.view.w-bw)/2,by=S.view.w<560?92:66;
    ctx.fillStyle='#08061cbb';rr(ctx,bx-8,by-22,bw+16,44,8);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#ff9de0';ctx.font='10px "Press Start 2P",monospace';ctx.fillText('MÉGA-GLORB '+'★'.repeat(Math.min(S.boss.k,5)),S.view.w/2,by-16);
    ctx.fillStyle='#2a1450';ctx.fillRect(bx,by,bw,10);ctx.fillStyle=S.boss.hp<S.boss.max/2?'#ff3b5c':'#b07cff';ctx.fillRect(bx,by,bw*Math.max(0,S.boss.hp)/S.boss.max,10);
  }
  if(S.banner){
    ctx.globalAlpha=Math.min(1,S.banner.t*2);ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='26px "Press Start 2P",monospace';ctx.fillStyle='#000a';ctx.fillText(S.banner.a,S.view.w/2+3,S.view.h*.36+3);
    ctx.fillStyle=S.level%5===0?'#ff3b5c':'#fff';ctx.fillText(S.banner.a,S.view.w/2,S.view.h*.36);
    ctx.font='12px "Press Start 2P",monospace';ctx.fillStyle='#d6d0ff';ctx.fillText(S.banner.b,S.view.w/2,S.view.h*.36+34);ctx.globalAlpha=1;
  }
}
