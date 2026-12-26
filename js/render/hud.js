// Barre d'infos en jeu : pièces, vies, bouclier, munitions, score, niveau, vie du boss, bannière.
import { WPN, PCOL, FEATURES, ARTS, xpNeed } from '../config.js';
import { rpgOn } from '../rpg.js';
import { S } from '../state.js';
import { ctx, rr, cv } from './canvas.js';
import { drawWeapon, drawMushroom } from './sprites.js';
import { t, clock } from '../i18n.js';


// Sur téléphone (bêta), la barre est agrandie pour que le texte fasse au moins 11 px à l'écran.
let hudCss='';
export function hud(){
  const ux=FEATURES.ux,f=ux?Math.min(1.45,Math.max(1,11/(12*S.view.s))):1,VW=S.view.w/f,VH=S.view.h/f;
  ctx.save();ctx.scale(f,f);
  ctx.font='12px "Press Start 2P",monospace';ctx.textBaseline='top';ctx.textAlign='left';
  const pd=14,mw=s=>ctx.measureText(s).width;
  // largeur de chaque élément (mesurée en bêta, fixe sinon) : on calcule la mise en page avant de dessiner
  const coinT='×'+String(S.coinN).padStart(2,'0'),lifeT='×'+S.lives;
  const adv=(txt,icon,old)=>ux?icon+mw(txt)+16:old,rpg=rpgOn();
  let w0=adv(coinT,20,78)+adv(lifeT,20,66);
  const pl=S.players.map((q,i)=>{let w=0;
    if(S.coop)w+=ux?mw(t('p')+(i+1))+8:34;
    if(rpg)w+=mw(t('lvShort')+q.lv)+12+q.arts.length*22+(q.found.length?30:0);
    if(q.H.shield&&q.p)w+=26;
    if(q.p&&q.p.big>0)w+=adv(String(Math.ceil(q.p.big)),24,54);
    else if(q.ammo>0)w+=adv(String(q.ammo),28,68);
    else if(S.coop)w+=10;
    return w});
  const xEnd=pd+w0+pl.reduce((a,b)=>a+b,0);
  const lab=S.secret?t('hudSecret'):(S.level%5===0?t('hudBoss'):t('hudLvl'))+' '+S.level;
  const narrow=ux&&VW<560;
  // téléphone : ligne 1 = pièces, vies, munitions, chrono … score ; ligne 2 = niveau (et le chrono s'il ne tient pas)
  let L=null,lines=1;
  if(narrow){
    const ck=clock(S.timer),cw=16+mw(ck),sc=String(S.score),sw=mw(sc),lw=mw(lab),room=VW-pd;
    const one=xEnd+cw+12+sw<=room;
    L={ck,cw,sc,sw,lw,one,all:one&&xEnd+cw+16+sw+16+lw<=room};
    lines=L.all?1:2;
  }
  const bh=narrow?(lines===1?30:54):30;
  ctx.fillStyle='#08061c99';rr(ctx,pd-6,pd-6,VW-2*pd+12,bh,8);ctx.fill();
  let x=pd;
  ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.arc(x+7,pd+9,7,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillText(coinT,x+20,pd+3);x+=adv(coinT,20,78);
  ctx.fillStyle='#ff6b8a';ctx.beginPath();const hx=x+7,hy=pd+9;ctx.moveTo(hx,hy+7);ctx.bezierCurveTo(hx-11,hy-1,hx-5,hy-9,hx,hy-3);ctx.bezierCurveTo(hx+5,hy-9,hx+11,hy-1,hx,hy+7);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillText(lifeT,x+20,pd+3);x+=adv(lifeT,20,66);
  // bouclier et munitions de chaque joueur (précédés de J1 / J2 en coop)
  S.players.forEach((q,i)=>{
    if(S.coop){ctx.fillStyle=q.out?'#ffffff55':PCOL[i];ctx.fillText(t('p')+(i+1),x,pd+3);x+=ux?mw(t('p')+(i+1))+8:34}
    if(rpg){ // RPG : Lv du héros, avec sa jauge d'XP dessous
      const lt=t('lvShort')+q.lv,lw=mw(lt);ctx.fillStyle='#b07cff';ctx.fillText(lt,x,pd);
      ctx.fillStyle='#ffffff22';ctx.fillRect(x,pd+15,lw,3);ctx.fillStyle='#b07cff';ctx.fillRect(x,pd+15,lw*Math.min(1,q.xp/xpNeed(q.lv)),3);x+=lw+12;
    }
    if(q.H.shield&&q.p){ctx.strokeStyle=q.p.shield?'#5cf2c8':'#5cf2c844';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x+7,pd+9,7,0,7);ctx.stroke();x+=26}
    if(q.p&&q.p.big>0){ // champi cosmique : secondes restantes
      ctx.save();ctx.translate(x+9,pd+10);ctx.scale(.7,.7);drawMushroom(ctx);ctx.restore();
      const bt=String(Math.ceil(q.p.big));ctx.fillStyle=q.p.big<3?'#ff6b8a':'#b07cff';ctx.fillText(bt,x+24,pd+3);x+=adv(bt,24,54);
    }
    else if(q.ammo>0){ctx.save();ctx.translate(x+8,pd+9);ctx.scale(.8,.8);drawWeapon(ctx,q.wpn);ctx.restore();ctx.fillStyle=WPN[q.wpn].col;ctx.fillText(String(q.ammo),x+28,pd+3);x+=adv(String(q.ammo),28,68)}
    else if(S.coop)x+=10;
    if(rpg&&q.arts.length){ // artefacts portés
      ctx.save();ctx.font='14px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';ctx.textBaseline='middle';
      for(const a of q.arts){ctx.fillText((ARTS.find(z=>z.id===a)||{}).ic||'',x,pd+9);x+=22}
      if(q.found.length){ctx.fillText('🎒',x,pd+9);ctx.font='10px "Press Start 2P",monospace';ctx.fillStyle='#5cf2c8';ctx.fillText(String(q.found.length),x+17,pd+14);x+=30} // sac : artefacts à choisir en fin de niveau
      ctx.restore();
    }
  });
  if(narrow){
    const cx=L.one?xEnd+4:pd+4,cy=L.one?pd+3:pd+27;
    clockIcon(cx+6,cy+6);ctx.fillStyle='#5cf2c8';ctx.textAlign='left';ctx.fillText(L.ck,cx+16,cy);
    ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText(L.sc,VW-pd,L.one?pd+3:pd+27);
    ctx.fillStyle='#d6d0ff';
    if(L.all)ctx.fillText(lab,VW-pd-L.sw-16,pd+3);
    else ctx.fillText(lab,L.one?VW-pd:VW-pd-L.sw-16,pd+27);
  } else {
  // chrono du niveau (à côté du score si la place le permet, sinon sur la 2e ligne)
  x=xEnd;
  const wide=VW>=x+340,cx=wide?VW-pd-100-84-34:pd+18,cy=wide?pd+3:pd+30;
  ctx.strokeStyle='#5cf2c8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx-(wide?ctx.measureText(clock(S.timer)).width+12:0),cy+6,6,0,7);ctx.stroke();
  ctx.beginPath();const ox=cx-(wide?ctx.measureText(clock(S.timer)).width+12:0);ctx.moveTo(ox,cy+6);ctx.lineTo(ox,cy+2);ctx.moveTo(ox,cy+6);ctx.lineTo(ox+3,cy+6);ctx.stroke();
  ctx.fillStyle='#5cf2c8';ctx.textAlign=wide?'right':'left';ctx.fillText(clock(S.timer),wide?cx:cx+12,cy);
  ctx.textAlign='right';ctx.fillStyle='#fff';
  if(VW>=x+230){ctx.fillText(String(S.score).padStart(7,'0'),VW-pd-100,pd+3);ctx.fillStyle='#d6d0ff';ctx.fillText(lab,VW-pd,pd+3)}
  else{const sc=String(S.score).padStart(7,'0');
    if(x+ctx.measureText(sc).width+8<=VW-pd){ctx.fillText(sc,VW-pd,pd+3);ctx.fillStyle='#d6d0ff';ctx.fillText(lab,VW-pd,pd+30)}
    else{ctx.fillText(sc,VW-pd,pd+30);ctx.fillStyle='#d6d0ff';ctx.fillText(lab,VW-pd-ctx.measureText(sc).width-24,pd+30)}} // trop serré (coop sur téléphone) : score sur la 2e ligne
  if(!wide)lines=2;
  }
  // bouton pause (bêta) : juste sous la barre d'infos
  if(ux){const top=Math.round(((narrow?pd-6+bh:(lines===1?38:62))+8)*f*S.view.s)+'px',right=Math.round(12*f*S.view.s)+'px',css=top+' '+right;
    if(css!==hudCss){hudCss=css;const st=cv.parentNode.style;st.setProperty('--hud',top);st.setProperty('--hudx',right)}}
  if(S.boss&&!S.boss.dead&&S.boss.wake<=0){
    const bw=Math.min(320,VW-80),bx=(VW-bw)/2,by=VW<560?92:66;
    ctx.fillStyle='#08061cbb';rr(ctx,bx-8,by-22,bw+16,44,8);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#ff9de0';ctx.font='10px "Press Start 2P",monospace';ctx.fillText(t('bossNames')[S.boss.type||0]+' '+'★'.repeat(Math.min(S.boss.k,5)),VW/2,by-16);
    ctx.fillStyle='#2a1450';ctx.fillRect(bx,by,bw,10);ctx.fillStyle=S.boss.hp<S.boss.max/2?'#ff3b5c':'#b07cff';ctx.fillRect(bx,by,bw*Math.max(0,S.boss.hp)/S.boss.max,10);
  }
  if(S.banner){
    ctx.globalAlpha=Math.min(1,S.banner.t*2);ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='26px "Press Start 2P",monospace';ctx.fillStyle='#000a';ctx.fillText(S.banner.a,VW/2+3,VH*.36+3);
    ctx.fillStyle=S.secret?'#ffd34d':S.level%5===0?'#ff3b5c':'#fff';ctx.fillText(S.banner.a,VW/2,VH*.36);
    ctx.font='12px "Press Start 2P",monospace';ctx.fillStyle='#d6d0ff';ctx.fillText(S.banner.b,VW/2,VH*.36+34);
    if(S.banner.c){ // « Difficulté » suivi de 5 étoiles (pleines selon le niveau)
      ctx.font='10px "Press Start 2P",monospace';const lw=ctx.measureText(S.banner.c).width,sw=16,tw=lw+10+5*sw,x0=VW/2-tw/2,yy=VH*.36+60;
      ctx.textAlign='left';ctx.fillStyle='#ffd34d';ctx.fillText(S.banner.c,x0,yy);
      for(let i=0;i<5;i++)star(x0+lw+10+i*sw+7,yy-1,6.5,i<S.banner.k);
    }ctx.globalAlpha=1;
  }
  ctx.restore();
}

// Étoile à 5 branches (pleine ou en contour)
function star(x,y,r,full){
  ctx.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}
  ctx.closePath();
  if(full){ctx.fillStyle='#ffd34d';ctx.fill()}else{ctx.strokeStyle='#ffd34d88';ctx.lineWidth=1.5;ctx.stroke()}
}

// Petite horloge du chrono
function clockIcon(x,y){
  ctx.strokeStyle='#5cf2c8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-4);ctx.moveTo(x,y);ctx.lineTo(x+3,y);ctx.stroke();
}
