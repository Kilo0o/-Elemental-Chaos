// cutscenes.js - cinematic cutscene system
// Cutscene types: 'world_intro', 'lunaire_rescue', 'boss_killed', 'book_found', 'door_open'

import { ctx, CW, CH, DPR } from './canvas.js';
import { State, P } from './state.js';
import { FLAGS } from './gameflags.js';
import { isDialogueNext, Prev } from './input.js';
import { startTransition } from './physics.js';

// ── Trigger helpers ──────────────────────────────────────────────────────────

export function triggerCutscene(type, data = {}) {
  if (State.cutscene) return; // don't interrupt
  State.cutscene = { type, phase: 'fade_in', timer: 0, data };
}

// ── Cutscene definitions ─────────────────────────────────────────────────────

const CUTSCENES = {

  // ── World intro narrator - fires the very first time the game is played ───
  world_intro: {
    bgColor: () => '#000000',
    accentColor: () => '#c8a96e',
    fadeDuration: 80,
    sceneDuration: 1,
    dialogueLines: [
      { speaker: '[ The Accord ]', text: 'Five lights. A circle. Each distinct: fire, water, wind, root, and something at the center that held them all in place.' },
      { speaker: '[ The Accord ]', text: 'Not a law. A conversation that had been ongoing since before the world had a name for itself.' },
      { speaker: '[ The Accord ]', text: 'Then: scholars in the dark. Diagrams spreading across stone floors. Pages and pages of very careful reasoning arriving at a very dangerous conclusion.' },
      { speaker: '[ The Accord ]', text: 'They were not trying to break anything. They thought they were opening a window.' },
      { speaker: '[ The Accord ]', text: 'Something came through that had been waiting a long time.' },
      { speaker: '[ The Accord ]', text: 'The lights scatter.' },
      { speaker: '[ The Accord ]', text: 'Silence.' },
      { speaker: '[ The Accord ]', text: 'You are standing in the Cathedral. You do not remember arriving. The door ahead is already open.' },
    ],
    drawScene(cs) {
      const chapter = cs._lineIdx || 0;
      const ct  = (cs._chapterT || 0) / 60;
      const t   = Date.now() / 1000;

      const E_FIRE='#ff6622',E_WATER='#2266ff',E_AIR='#55ccee',E_PLANTS='#33cc55',E_ACCORD='#c8a96e';
      const ECOLS=[E_FIRE,E_WATER,E_AIR,E_PLANTS,E_ACCORD];

      ctx.fillStyle='#000000'; ctx.fillRect(0,0,CW,CH);

      function drawOrb(x,y,r,col,alpha,gm=1){
        if(alpha<=0)return;
        ctx.globalAlpha=alpha;
        const g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,col); g.addColorStop(0.4,col+'aa'); g.addColorStop(1,col+'00');
        ctx.fillStyle=g; ctx.shadowColor=col; ctx.shadowBlur=r*1.4*gm;
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=0; ctx.globalAlpha=1;
      }

      function drawBriseur(x,y,scale,alpha){
        if(alpha<=0)return;
        ctx.globalAlpha=alpha; ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
        ctx.fillStyle='#0a0008';
        ctx.beginPath(); ctx.moveTo(-12,0); ctx.lineTo(-15,-52); ctx.lineTo(15,-52); ctx.lineTo(12,0); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(0,-52,11,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-5,-57); ctx.lineTo(0,-72); ctx.lineTo(5,-57); ctx.closePath(); ctx.fill();
        ctx.strokeStyle='rgba(100,30,160,0.15)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(-3,-18); ctx.lineTo(-3,-46); ctx.stroke();
        ctx.restore(); ctx.globalAlpha=1;
      }

      function drawRitualCircle(cx2,cy2,r,progress,glowA){
        ctx.save(); ctx.translate(cx2,cy2);
        ctx.strokeStyle=`rgba(160,60,255,${glowA*0.7})`; ctx.lineWidth=1.5;
        ctx.shadowColor='#aa44ff'; ctx.shadowBlur=12*glowA;
        ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2*progress); ctx.stroke();
        if(progress>0.3){
          const ia=Math.min(1,(progress-0.3)/0.4)*glowA;
          ctx.strokeStyle=`rgba(180,80,255,${ia*0.5})`; ctx.lineWidth=0.8; ctx.shadowBlur=6*ia;
          for(let i=0;i<5;i++){
            const a1=(i/5)*Math.PI*2-Math.PI/2, a2=((i+2)%5/5)*Math.PI*2-Math.PI/2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a1)*r*0.72,Math.sin(a1)*r*0.72);
            ctx.lineTo(Math.cos(a2)*r*0.72,Math.sin(a2)*r*0.72); ctx.stroke();
          }
        }
        if(progress>0.6){
          const ra=Math.min(1,(progress-0.6)/0.3)*glowA;
          ctx.fillStyle=`rgba(200,120,255,${ra*0.6})`; ctx.shadowBlur=8*ra;
          for(let i=0;i<5;i++){
            const a=(i/5)*Math.PI*2-Math.PI/2;
            ctx.fillRect(Math.cos(a)*r-2,Math.sin(a)*r-2,4,4);
          }
        }
        ctx.shadowBlur=0; ctx.restore();
      }

      if(chapter===0){
        // Five lights in harmony
        for(let i=0;i<60;i++){
          const s=i*137.5, sx=(s*13.7)%CW, sy=(s*7.3)%CH;
          const sa=(0.15+0.1*Math.sin(t*0.6+s))*Math.min(1,ct*1.5);
          ctx.fillStyle=`rgba(180,180,220,${sa})`; ctx.fillRect(sx,sy,1.5,1.5);
        }
        const revA=Math.min(1,ct*1.2), cx=CW/2, cy=CH*0.44, orR=90;
        for(let i=0;i<5;i++){
          const a=(i/5)*Math.PI*2-Math.PI/2+t*0.18;
          ctx.globalAlpha=0.12*revA; ctx.strokeStyle=ECOLS[i]; ctx.lineWidth=1;
          ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*orR,cy+Math.sin(a)*orR); ctx.lineTo(cx,cy); ctx.stroke();
          ctx.globalAlpha=1;
        }
        for(let i=0;i<5;i++){
          const a=(i/5)*Math.PI*2-Math.PI/2+t*0.18;
          const ox=cx+Math.cos(a)*orR, oy=cy+Math.sin(a)*orR;
          drawOrb(ox,oy,16*(1+0.18*Math.sin(t*1.4+i*1.3)),ECOLS[i],revA);
        }
        drawOrb(cx,cy,10*(1+0.12*Math.sin(t*1.1)),E_ACCORD,revA*0.9);
        const tA=Math.min(1,Math.max(0,ct-0.6));
        ctx.globalAlpha=tA; ctx.textAlign='center';
        ctx.font='bold 22px Cinzel,Georgia,serif';
        ctx.strokeStyle='rgba(0,0,0,0.9)'; ctx.lineWidth=3; ctx.lineJoin='round';
        ctx.strokeText('LES CINQ TERRES',CW/2,CH*0.82);
        ctx.fillStyle=E_ACCORD; ctx.fillText('LES CINQ TERRES',CW/2,CH*0.82);
        ctx.globalAlpha=1;

      }else if(chapter===1){
        // The Accord network in full
        for(let i=0;i<40;i++){
          const s=i*137.5,sx=(s*13.7)%CW,sy=(s*7.3)%CH;
          ctx.fillStyle=`rgba(180,180,220,${0.12+0.06*Math.sin(t*0.6+s)})`; ctx.fillRect(sx,sy,1.5,1.5);
        }
        const cx=CW/2,cy=CH*0.44,orR2=100;
        for(let i=0;i<5;i++) for(let j=i+1;j<5;j++){
          const a1=(i/5)*Math.PI*2-Math.PI/2+t*0.12, a2=(j/5)*Math.PI*2-Math.PI/2+t*0.12;
          ctx.globalAlpha=0.06+0.04*Math.sin(t*0.8+i+j);
          ctx.strokeStyle=E_ACCORD; ctx.lineWidth=0.8;
          ctx.beginPath();
          ctx.moveTo(cx+Math.cos(a1)*orR2,cy+Math.sin(a1)*orR2);
          ctx.lineTo(cx+Math.cos(a2)*orR2,cy+Math.sin(a2)*orR2); ctx.stroke(); ctx.globalAlpha=1;
        }
        for(let i=0;i<5;i++){
          const a=(i/5)*Math.PI*2-Math.PI/2+t*0.12;
          drawOrb(cx+Math.cos(a)*orR2,cy+Math.sin(a)*orR2,18,ECOLS[i],0.95,0.8);
        }
        drawOrb(cx,cy,12,E_ACCORD,0.9);

      }else if(chapter===2){
        // Les Briseurs gathering in the catacombs
        const flG=ctx.createLinearGradient(0,CH*0.62,0,CH);
        flG.addColorStop(0,'#080408'); flG.addColorStop(1,'#020002');
        ctx.fillStyle=flG; ctx.fillRect(0,CH*0.62,CW,CH*0.38);
        ctx.strokeStyle='rgba(40,20,50,0.4)'; ctx.lineWidth=0.6;
        for(let tx2=0;tx2<CW;tx2+=80){ctx.beginPath();ctx.moveTo(tx2,CH*0.62);ctx.lineTo(tx2,CH);ctx.stroke();}
        for(let ty2=CH*0.62;ty2<CH;ty2+=40){ctx.beginPath();ctx.moveTo(0,ty2);ctx.lineTo(CW,ty2);ctx.stroke();}
        // Candle flames
        for(let i=0;i<4;i++){
          const cx2=80+i*(CW-160)/3, fH=8+3*Math.sin(t*9+i);
          ctx.fillStyle=`rgba(255,${140+40*Math.sin(t*11+i)},20,0.5)`;
          ctx.shadowColor='#ffaa20'; ctx.shadowBlur=10;
          ctx.beginPath(); ctx.moveTo(cx2-3,CH*0.62-2);
          ctx.quadraticCurveTo(cx2+2*Math.sin(t*7),CH*0.62-2-fH*0.5,cx2,CH*0.62-2-fH);
          ctx.quadraticCurveTo(cx2-2*Math.sin(t*7),CH*0.62-2-fH*0.5,cx2+3,CH*0.62-2);
          ctx.fill(); ctx.shadowBlur=0;
        }
        const fR=Math.min(1,ct*0.7);
        const BPS=[{x:CW*0.22,y:CH*0.76,s:1.0},{x:CW*0.38,y:CH*0.80,s:0.95},{x:CW*0.50,y:CH*0.72,s:1.05},{x:CW*0.62,y:CH*0.80,s:0.95},{x:CW*0.78,y:CH*0.76,s:1.0}];
        BPS.forEach((b,i)=>drawBriseur(b.x,b.y,b.s,Math.max(0,fR-i*0.12)*0.9));
        // Ritual diagram emerging on floor
        const dA=Math.min(0.35,ct*0.15);
        ctx.globalAlpha=dA; ctx.strokeStyle='#aa44ff'; ctx.lineWidth=0.8;
        ctx.shadowColor='#aa44ff'; ctx.shadowBlur=6;
        const fCx=CW/2,fCy=CH*0.74;
        for(let i=0;i<5;i++){
          const a=(i/5)*Math.PI*2;
          ctx.beginPath(); ctx.moveTo(fCx,fCy); ctx.lineTo(fCx+Math.cos(a)*70,fCy+Math.sin(a)*30); ctx.stroke();
        }
        ctx.shadowBlur=0; ctx.globalAlpha=1;
        ctx.fillStyle='#030003'; ctx.fillRect(0,0,CW,CH*0.22);
        const aG=ctx.createLinearGradient(0,CH*0.22,0,CH*0.42);
        aG.addColorStop(0,'#030003'); aG.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=aG; ctx.fillRect(0,CH*0.22,CW,CH*0.2);

      }else if(chapter===3){
        // The ritual fires
        const fG2=ctx.createLinearGradient(0,CH*0.55,0,CH);
        fG2.addColorStop(0,'#0a0410'); fG2.addColorStop(1,'#020002');
        ctx.fillStyle=fG2; ctx.fillRect(0,CH*0.55,CW,CH*0.45);
        ctx.fillStyle='#030003'; ctx.fillRect(0,0,CW,CH*0.55);
        const prog=Math.min(1,ct*0.4), gA=0.4+0.3*Math.sin(t*2.2), fCx=CW/2, fCy=CH*0.68;
        drawRitualCircle(fCx,fCy,110*(0.3+0.7*prog),prog,gA);
        const RPS=[{x:CW*0.20,y:CH*0.82},{x:CW*0.35,y:CH*0.88},{x:CW*0.50,y:CH*0.84},{x:CW*0.65,y:CH*0.88},{x:CW*0.80,y:CH*0.82}];
        RPS.forEach(b=>drawBriseur(b.x,b.y,0.9,0.7));
        if(prog>0.3){
          const bA=(prog-0.3)/0.7*0.3;
          RPS.forEach(b=>{
            ctx.globalAlpha=bA*(0.7+0.3*Math.sin(t*3+b.x));
            ctx.strokeStyle='#8833cc'; ctx.lineWidth=1;
            ctx.shadowColor='#aa44ff'; ctx.shadowBlur=8;
            ctx.beginPath(); ctx.moveTo(b.x,b.y-40); ctx.lineTo(fCx,fCy); ctx.stroke();
            ctx.shadowBlur=0; ctx.globalAlpha=1;
          });
        }
        if(prog>0.6){
          const vP=(prog-0.6)/0.4, vR=12+8*Math.sin(t*4)*vP;
          drawOrb(fCx,fCy,vR,'#1a0030',vP*0.8);
          ctx.globalAlpha=vP*0.5; ctx.strokeStyle='#cc44ff'; ctx.lineWidth=2;
          ctx.shadowColor='#aa22ff'; ctx.shadowBlur=20;
          ctx.beginPath(); ctx.arc(fCx,fCy,vR+6+4*Math.sin(t*6),0,Math.PI*2); ctx.stroke();
          ctx.shadowBlur=0; ctx.globalAlpha=1;
        }

      }else if(chapter===4){
        // The void opens - something comes through
        ctx.fillStyle='#02000a'; ctx.fillRect(0,0,CW,CH);
        const rP=Math.min(1,ct*0.55), rH=CH*rP, rX=CW/2, rW=6+20*rP;
        const rG=ctx.createLinearGradient(rX-rW,0,rX+rW,0);
        rG.addColorStop(0,'rgba(0,0,0,0)'); rG.addColorStop(0.35,`rgba(8,0,20,${0.7*rP})`);
        rG.addColorStop(0.5,`rgba(0,0,0,${rP})`); rG.addColorStop(0.65,`rgba(8,0,20,${0.7*rP})`);
        rG.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=rG; ctx.fillRect(rX-rW*3,CH/2-rH/2,rW*6,rH);
        const eA=0.6+0.4*Math.abs(Math.sin(t*4));
        ctx.strokeStyle=`rgba(160,50,255,${eA*rP})`; ctx.lineWidth=2+rP*2;
        ctx.shadowColor='#aa22ff'; ctx.shadowBlur=22*rP;
        ctx.beginPath(); ctx.moveTo(rX,CH/2-rH/2); ctx.lineTo(rX,CH/2+rH/2); ctx.stroke();
        ctx.shadowBlur=0;
        if(rP>0.4){
          const cA=(rP-0.4)/0.6;
          const CKS=[[rX,CH*0.2,rX-120,CH*0.05],[rX,CH*0.2,rX+100,CH*0.08],[rX,CH*0.8,rX-100,CH*0.95],[rX,CH*0.8,rX+140,CH*0.92],[rX,CH*0.5,rX-200,CH*0.42],[rX,CH*0.5,rX+180,CH*0.58]];
          ctx.strokeStyle=`rgba(140,40,220,${cA*0.45})`; ctx.lineWidth=1;
          ctx.shadowColor='#8800ff'; ctx.shadowBlur=8*cA;
          CKS.forEach(([x1,y1,x2,y2])=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();});
          ctx.shadowBlur=0;
        }
        const oD=Math.max(0,1-rP*1.4);
        for(let i=0;i<5;i++){
          const a=(i/5)*Math.PI*2-Math.PI/2, d=130+30*rP;
          drawOrb(CW/2+Math.cos(a)*d,CH*0.44+Math.sin(a)*d*0.5,14,ECOLS[i],oD*0.7);
        }

      }else if(chapter===5){
        // The lights scatter
        ctx.fillStyle='#01000a'; ctx.fillRect(0,0,CW,CH);
        const sT=Math.min(1,ct*0.5);
        const DIRS=[{dx:-0.85,dy:-0.52},{dx:0.20,dy:-0.98},{dx:0.92,dy:-0.38},{dx:-0.60,dy:0.80},{dx:0.45,dy:0.89}];
        const bD=320*sT;
        for(let i=0;i<5;i++){
          const d=DIRS[i], ox=CW/2+d.dx*bD, oy=CH/2+d.dy*bD;
          if(sT<0.8){
            ctx.globalAlpha=Math.max(0,1-sT)*0.3; ctx.strokeStyle=ECOLS[i]; ctx.lineWidth=2;
            ctx.shadowColor=ECOLS[i]; ctx.shadowBlur=8;
            ctx.beginPath(); ctx.moveTo(CW/2,CH/2); ctx.lineTo(ox,oy); ctx.stroke();
            ctx.shadowBlur=0; ctx.globalAlpha=1;
          }
          drawOrb(ox,oy,16,ECOLS[i],Math.max(0,1-(sT-0.6)/0.4)*0.9);
        }
        if(ct<0.5){
          ctx.globalAlpha=Math.max(0,0.5-ct)*2;
          ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,CW,CH); ctx.globalAlpha=1;
        }

      }else if(chapter===6){
        // Silence - aftermath
        const fIn=Math.min(1,ct*0.5);
        const res=ctx.createRadialGradient(CW/2,CH/2,0,CW/2,CH/2,260);
        res.addColorStop(0,`rgba(20,0,35,${0.3*fIn})`); res.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=res; ctx.fillRect(0,0,CW,CH);
        for(let i=0;i<8;i++){
          const s=i*173.1, sx=(s*17.3+ct*12)%CW, sy=(s*9.1+ct*24)%CH;
          const col=ECOLS[i%5], a=(0.08+0.05*Math.sin(t*1.5+s))*fIn;
          ctx.shadowColor=col; ctx.shadowBlur=6;
          ctx.fillStyle=col; ctx.globalAlpha=a;
          ctx.beginPath(); ctx.arc(sx,sy,2,0,Math.PI*2); ctx.fill();
          ctx.shadowBlur=0; ctx.globalAlpha=1;
        }
        ctx.fillStyle=`rgba(200,150,255,${(0.04+0.02*Math.sin(t*0.6))*fIn})`;
        ctx.fillRect(0,0,CW,CH);

      }else if(chapter===7){
        // Cathedral interior - you are standing here
        const revA=Math.min(1,ct*0.5);
        const flG3=ctx.createLinearGradient(0,CH*0.68,0,CH);
        flG3.addColorStop(0,`rgba(10,8,18,${revA})`); flG3.addColorStop(1,`rgba(3,2,6,${revA})`);
        ctx.fillStyle=flG3; ctx.fillRect(0,CH*0.68,CW,CH*0.32);
        ctx.strokeStyle=`rgba(30,24,50,${0.4*revA})`; ctx.lineWidth=0.6;
        for(let tx3=0;tx3<CW;tx3+=120){ctx.beginPath();ctx.moveTo(tx3,CH*0.68);ctx.lineTo(tx3,CH);ctx.stroke();}
        ctx.fillStyle=`rgba(6,5,12,${revA})`;
        ctx.fillRect(0,0,CW*0.16,CH); ctx.fillRect(CW*0.84,0,CW*0.16,CH);
        // Stained glass beams
        [{x:CW*0.3,col:'rgba(255,140,40,',w:80},{x:CW*0.5,col:'rgba(160,80,255,',w:90},{x:CW*0.7,col:'rgba(60,160,220,',w:80}].forEach(b=>{
          const pulse=0.5+0.15*Math.sin(t*0.8+b.x);
          const bG=ctx.createLinearGradient(b.x,0,b.x,CH*0.68);
          bG.addColorStop(0,b.col+(pulse*0.14*revA)+')');
          bG.addColorStop(0.7,b.col+(pulse*0.06*revA)+')');
          bG.addColorStop(1,b.col+'0)');
          ctx.fillStyle=bG;
          ctx.beginPath();
          ctx.moveTo(b.x-b.w*0.25,0); ctx.lineTo(b.x+b.w*0.25,0);
          ctx.lineTo(b.x+b.w*1.5,CH*0.68); ctx.lineTo(b.x-b.w*1.5,CH*0.68);
          ctx.closePath(); ctx.fill();
        });
        // The door - open, light bleeding through
        const dX=CW/2, dTopY=CH*0.10, dW=90;
        ctx.globalAlpha=revA;
        ctx.fillStyle='#0a0818';
        ctx.shadowColor='#c8a96e'; ctx.shadowBlur=20+8*Math.sin(t*0.9);
        ctx.strokeStyle='rgba(200,169,110,0.6)'; ctx.lineWidth=3;
        ctx.beginPath();
        ctx.moveTo(dX-dW/2,CH*0.72); ctx.lineTo(dX-dW/2,dTopY+dW/2);
        ctx.arc(dX,dTopY+dW/2,dW/2,Math.PI,0);
        ctx.lineTo(dX+dW/2,CH*0.72); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.shadowBlur=0;
        // Door light
        const dLG=ctx.createRadialGradient(dX,CH*0.42,0,dX,CH*0.42,100);
        dLG.addColorStop(0,`rgba(200,169,110,${0.12+0.06*Math.sin(t*1.2)})`);
        dLG.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=dLG; ctx.beginPath(); ctx.arc(dX,CH*0.42,100,0,Math.PI*2); ctx.fill();
        // Rose window
        ctx.fillStyle=`rgba(200,169,110,${0.25+0.12*Math.sin(t*0.9)})`;
        ctx.shadowColor='#c8a96e'; ctx.shadowBlur=14;
        ctx.beginPath(); ctx.arc(dX,dTopY-16,14,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
        // Player silhouette
        const pA=Math.min(1,Math.max(0,ct-0.8));
        ctx.globalAlpha=pA*revA; ctx.fillStyle='#040308';
        const px4=dX, py4=CH*0.72;
        ctx.beginPath(); ctx.moveTo(px4-14,py4); ctx.lineTo(px4-6,py4-42); ctx.lineTo(px4+6,py4-42); ctx.lineTo(px4+14,py4); ctx.closePath(); ctx.fill();
        ctx.fillRect(px4-8,py4-42,16,28);
        ctx.beginPath(); ctx.arc(px4,py4-42,9,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(px4-4,py4-46); ctx.lineTo(px4,py4-58); ctx.lineTo(px4+4,py4-46); ctx.closePath(); ctx.fill();
        const eG=0.5+0.3*Math.abs(Math.sin(t*2));
        ctx.fillStyle='#c8a96e'; ctx.shadowColor='#c8a96e'; ctx.shadowBlur=8*eG;
        ctx.fillRect(px4+2,py4-39,5,2); ctx.shadowBlur=0; ctx.globalAlpha=1;
      }
    },
  },
  // ── Lunaire rescue scene ─────────────────────────────────────────────────
  lunaire_rescue: {
    bgColor: () => '#0a0005',
    accentColor: () => '#ddeeff',
    // phases: fade_in → scene → dialogue → fade_out → done
    fadeDuration: 40,
    sceneDuration: 80,
    dialogueLines: [
      { speaker: 'Lunaire', text: 'Stop.' },
      { speaker: 'Lunaire', text: 'You were about to make a decision the fire would have made for you.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: "I've been watching you move through this zone. You're fast. That's good. Fast is the only thing that keeps you alive in here." },
      { speaker: 'Lunaire', text: "The Guardian didn't choose this shape. That's not an excuse to be careless. It'll kill you regardless of what it used to be. But it matters that you know." },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: "I told you to stay away from the elemental zones. You didn't listen." },
      { speaker: 'Lunaire', text: "I'm not sure yet if that's a problem." },
    ],
    drawScene(cs) {
      const t = (cs.elapsed || 0) / 60;

      // Dark smoky background
      const bg = ctx.createRadialGradient(CW/2, CH/2, 0, CW/2, CH/2, CW*0.7);
      bg.addColorStop(0, 'rgba(8,0,12,1)');
      bg.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CW, CH);

      // Fire embers drifting up (fading - she's suppressing the fire)
      for (let i = 0; i < 12; i++) {
        const seed = i * 137.5;
        const px = (seed % CW) + Math.sin(t + seed) * 20;
        const py = CH - ((t * 60 + seed * 4) % CH);
        const a = 0.15 + 0.1 * Math.sin(t * 2 + i);
        ctx.fillStyle = `rgba(255,100,20,${a})`;
        ctx.beginPath();
        ctx.arc(px, py, 2 + Math.sin(seed) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lunaire moon-glow (centre-right)
      const lx = CW * 0.62, ly = CH * 0.42;
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 180);
      const glowA = 0.18 + 0.08 * Math.sin(t * 1.2);
      glow.addColorStop(0, `rgba(180,210,255,${glowA * 2})`);
      glow.addColorStop(0.4, `rgba(120,160,220,${glowA})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx, ly, 180, 0, Math.PI * 2); ctx.fill();

      // Lunaire silhouette (tall, cloaked)
      ctx.fillStyle = '#02020f';
      ctx.shadowColor = '#aabbff';
      ctx.shadowBlur = 20 + 8 * Math.sin(t * 1.5);

      const bodyH = 140, bodyW = 36;
      const bx = lx - bodyW / 2, by = ly - bodyH * 0.6;

      // Cloak
      ctx.beginPath();
      ctx.moveTo(bx - 24, by + bodyH);
      ctx.lineTo(bx, by + 20);
      ctx.lineTo(bx + bodyW, by + 20);
      ctx.lineTo(bx + bodyW + 24, by + bodyH);
      ctx.closePath(); ctx.fill();
      // Body
      ctx.fillRect(bx + 4, by, bodyW - 8, bodyH * 0.7);
      // Head
      ctx.beginPath();
      ctx.arc(lx, by - 8, 18, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Glowing eyes
      const eyeA = 0.7 + 0.3 * Math.sin(t * 2);
      ctx.fillStyle = `rgba(200,225,255,${eyeA})`;
      ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 10;
      ctx.fillRect(lx - 8, by - 12, 4, 3);
      ctx.fillRect(lx + 4, by - 12, 4, 3);
      ctx.shadowBlur = 0;

      // Floating moon-fragment particles around her
      for (let i = 0; i < 8; i++) {
        const angle = t * 0.8 + i * (Math.PI * 2 / 8);
        const r = 70 + 20 * Math.sin(t * 1.3 + i);
        const px2 = lx + Math.cos(angle) * r;
        const py2 = ly + Math.sin(angle) * r * 0.5;
        const a2 = 0.5 + 0.5 * Math.sin(t * 2 + i * 0.7);
        ctx.fillStyle = `rgba(180,210,255,${a2})`;
        ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(px2, py2, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Player silhouette (left, slumped)
      const px3 = CW * 0.28, py3 = CH * 0.65;
      ctx.fillStyle = '#060408';
      ctx.shadowColor = '#ff3300'; ctx.shadowBlur = 12;
      ctx.fillRect(px3 - 10, py3 - 50, 20, 50);
      ctx.beginPath(); ctx.arc(px3, py3 - 58, 12, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Lunaire's reaching hand
      const handProgress = Math.min(1, t * 0.6);
      const hx1 = lx - 30, hy1 = ly + 20;
      const hx2 = px3 + 30 + (hx1 - px3 - 30) * (1 - handProgress);
      const hy2 = py3 - 30 + (hy1 - py3 + 30) * (1 - handProgress);
      ctx.strokeStyle = `rgba(150,185,230,${0.5 * handProgress})`;
      ctx.lineWidth = 2;
      ctx.shadowColor = '#aabbff'; ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(hx1, hy1);
      ctx.quadraticCurveTo((hx1 + hx2) / 2, hy1 - 30, hx2, hy2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    },
  },

  // ── Post-boss cutscene ───────────────────────────────────────────────────
  boss_killed: {
    bgColor: () => '#000000',
    accentColor: (cs) => cs.data.color || '#ffffff',
    fadeDuration: 30,
    sceneDuration: 60,
    dialogueLines: null, // set dynamically - uses cs.data.postDeathLines if present
    drawScene(cs) {
      const t = (cs.elapsed || 0) / 60;
      ctx.fillStyle = '#000005';
      ctx.fillRect(0, 0, CW, CH);
      const col = cs.data.color || '#ffffff';
      // Expanding divine energy ring
      for (let ring = 0; ring < 3; ring++) {
        const rr = (t * 300 + ring * 120) % 500;
        const ra = Math.max(0, 0.4 - rr / 400 - ring * 0.08);
        ctx.globalAlpha = ra;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.shadowColor = col; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(CW / 2, CH / 2, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
      // Boss name - stroke outline instead of glow blur
      ctx.font = 'bold 30px Cinzel,Georgia,serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
      ctx.strokeText(cs.data.bossName || 'DEFEATED', CW / 2, CH / 2 - 20);
      ctx.fillStyle = col;
      ctx.fillText(cs.data.bossName || 'DEFEATED', CW / 2, CH / 2 - 20);
      ctx.shadowBlur = 0;
      ctx.font = '15px Cinzel,Georgia,serif';
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.fillText(cs.data.lore || '', CW / 2, CH / 2 + 16);
      ctx.globalAlpha = 1;
      // Divine weapon name (bottom)
      if (cs.data.weaponName) {
        const wa = Math.min(1, Math.max(0, t - 0.5) * 2);
        ctx.globalAlpha = wa;
        ctx.font = 'italic 14px Cinzel,Georgia,serif';
        ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 2.5;
        ctx.strokeText('✦  ' + cs.data.weaponName + '  ✦', CW / 2, CH * 0.78);
        ctx.fillStyle = col;
        ctx.fillText('✦  ' + cs.data.weaponName + '  ✦', CW / 2, CH * 0.78);
        ctx.globalAlpha = 1;
      }
    },
  },

  // ── Book found in ruins ──────────────────────────────────────────────────
  book_found: {
    bgColor: () => '#040200',
    accentColor: () => '#c8a040',
    fadeDuration: 35,
    sceneDuration: 80,
    dialogueLines: [
      { speaker: '[ ]', text: 'The cover is plain. The handwriting inside is not.' },
      { speaker: '[ ]', text: 'Multiple hands. Dozens of pages. A very long argument building toward a single point.' },
      { speaker: '[ ]', text: 'Near the end, one line alone, different ink,, written after everything else:' },
      { speaker: '[ ]', text: '"We found it. What we do with that finding is a question we\'ll answer in the catacombs."' },
      { speaker: '[ ]', text: 'Below it: a date. Three days before the ritual.' },
      { speaker: '[ ]', text: 'There is someone in the Cathedral who can read the old script.' },
    ],
    drawScene(cs) {
      const t = (cs.elapsed || 0) / 60;
      ctx.fillStyle = '#020100'; ctx.fillRect(0, 0, CW, CH);

      // Dusty ruins light shaft
      ctx.save();
      ctx.globalAlpha = 0.08 + 0.04 * Math.sin(t * 0.9);
      const shaft = ctx.createLinearGradient(CW * 0.45, 0, CW * 0.55, CH);
      shaft.addColorStop(0, '#c8a040');
      shaft.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shaft;
      ctx.fillRect(CW * 0.4, 0, CW * 0.2, CH);
      ctx.restore();

      // Ancient stone floor
      ctx.fillStyle = '#080604';
      ctx.fillRect(0, CH * 0.74, CW, CH * 0.26);
      // Stone cracks
      ctx.strokeStyle = '#120e08'; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 160 + 40, CH * 0.74);
        ctx.lineTo(i * 160 + 80 + Math.sin(i) * 40, CH);
        ctx.stroke();
      }

      // Skeleton / remains
      ctx.fillStyle = '#1a1610';
      ctx.shadowColor = '#c8a040'; ctx.shadowBlur = 4;
      ctx.fillRect(CW / 2 - 60, CH * 0.7, 120, 8);  // body
      ctx.beginPath(); ctx.arc(CW / 2, CH * 0.69, 10, 0, Math.PI * 2); ctx.fill(); // skull
      ctx.shadowBlur = 0;

      // The book - glowing
      const bookA = Math.min(1, t * 0.8);
      ctx.globalAlpha = bookA;
      const bx2 = CW / 2 - 22, by2 = CH * 0.6;
      ctx.fillStyle = '#1a0e04';
      ctx.shadowColor = '#c8a040';
      ctx.shadowBlur = 20 + 10 * Math.sin(t * 2);
      ctx.fillRect(bx2, by2, 44, 56);
      // Book seal glyph
      ctx.strokeStyle = '#c8a040';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bx2 + 22, by2 + 28, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx2 + 22, by2 + 14); ctx.lineTo(bx2 + 22, by2 + 42);
      ctx.moveTo(bx2 + 8, by2 + 28); ctx.lineTo(bx2 + 36, by2 + 28);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      // Pulsing seal particles
      for (let i = 0; i < 6; i++) {
        const angle = t * 1.5 + i * (Math.PI / 3);
        const r3 = 28 + 8 * Math.sin(t * 2 + i);
        const px6 = bx2 + 22 + Math.cos(angle) * r3;
        const py6 = by2 + 28 + Math.sin(angle) * r3 * 0.6;
        const pa2 = (0.4 + 0.4 * Math.sin(t * 3 + i)) * bookA;
        ctx.fillStyle = `rgba(200,160,64,${pa2})`;
        ctx.shadowColor = '#c8a040'; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.arc(px6, py6, 2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
  },

  // ── Big door opens (all 4 elemental bosses dead) ─────────────────────────
  door_open: {
    bgColor: () => '#000000',
    accentColor: () => '#c8a96e',
    fadeDuration: 40,
    sceneDuration: 100,
    dialogueLines: [
      { speaker: '[ The Cathedral ]', text: 'The seals break.' },
      { speaker: '[ The Cathedral ]', text: 'Four elemental spirits, held in shapes the God of Chaos forced on them, released.' },
      { speaker: '[ The Cathedral ]', text: 'What remains at your feet is what the God left behind when it bound them. The prison, not the prisoner.' },
      { speaker: '[ The Cathedral ]', text: 'This door was not locked to keep something out.' },
      { speaker: '[ The Cathedral ]', text: 'It was locked by Les Briseurs when they fled the chamber below, when they realized what they had summoned was not what they had planned.' },
      { speaker: '[ The Cathedral ]', text: 'They sealed their own work behind them and ran.' },
      { speaker: '[ The Cathedral ]', text: 'The Chosen remains beyond it. The God of Chaos remains below it.' },
      { speaker: '[ The Cathedral ]', text: 'The ritual is still unfinished. Someone has to finish it.' },
    ],
    drawScene(cs) {
      const t = (cs.elapsed || 0) / 60;
      ctx.fillStyle = '#000008'; ctx.fillRect(0, 0, CW, CH);

      // Cathedral arch silhouette
      ctx.fillStyle = '#010108';
      ctx.fillRect(CW * 0.3, CH * 0.1, CW * 0.4, CH * 0.85);
      ctx.beginPath();
      ctx.arc(CW / 2, CH * 0.1, CW * 0.2, Math.PI, 0);
      ctx.fill();

      // Door crack light - grows over time
      const crackProgress = Math.min(1, t * 0.6);
      const crackW = crackProgress * 80;
      if (crackW > 0) {
        const doorGlow = ctx.createLinearGradient(CW / 2 - crackW / 2, 0, CW / 2 + crackW / 2, 0);
        doorGlow.addColorStop(0, 'rgba(0,0,0,0)');
        doorGlow.addColorStop(0.5, `rgba(200,180,100,${0.7 * crackProgress})`);
        doorGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = doorGlow;
        ctx.fillRect(CW / 2 - crackW / 2, CH * 0.1, crackW, CH * 0.75);

        // Light spill on floor
        const floorGlow = ctx.createRadialGradient(CW / 2, CH * 0.85, 0, CW / 2, CH * 0.85, 200 * crackProgress);
        floorGlow.addColorStop(0, `rgba(200,180,100,${0.25 * crackProgress})`);
        floorGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = floorGlow;
        ctx.fillRect(0, CH * 0.7, CW, CH * 0.3);
      }

      // Chaos energy wisps coming through
      if (crackProgress > 0.4) {
        for (let i = 0; i < 5; i++) {
          const wt = t * 1.2 + i * 0.8;
          const wx = CW / 2 + Math.sin(wt + i) * crackW * 0.4;
          const wy = CH * 0.1 + (wt % 1.5) * CH * 0.6;
          const wa = Math.max(0, 0.5 - (wt % 1.5) / 1.2) * (crackProgress - 0.4) * 2;
          ctx.fillStyle = `rgba(180,100,255,${wa})`;
          ctx.shadowColor = '#aa44ff'; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(wx, wy, 4, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // Door stone panels
      ctx.fillStyle = '#040410';
      ctx.fillRect(CW * 0.3, CH * 0.1, CW * 0.2 - crackW / 2, CH * 0.75);
      ctx.fillRect(CW / 2 + crackW / 2, CH * 0.1, CW * 0.2 - crackW / 2, CH * 0.75);

      // Ancient rune engravings on door
      ctx.strokeStyle = `rgba(200,169,110,${0.3 + 0.2 * Math.sin(t * 1.5)})`;
      ctx.lineWidth = 1;
      for (let row = 0; row < 4; row++) {
        for (let side = 0; side < 2; side++) {
          const rx = side === 0 ? CW * 0.35 : CW * 0.58;
          const ry = CH * 0.2 + row * 60;
          ctx.beginPath();
          ctx.arc(rx, ry, 10, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(rx - 10, ry); ctx.lineTo(rx + 10, ry);
          ctx.moveTo(rx, ry - 10); ctx.lineTo(rx, ry + 10);
          ctx.stroke();
        }
      }
    },
  },

  // ── True path cutscene - after killing Chosen of Chaos w/ divine weapons ─
  true_path: {
    bgColor: () => '#000000',
    accentColor: () => '#aa44ff',
    fadeDuration: 70,
    sceneDuration: 90,
    dialogueLines: [
      { speaker: '[ ]', text: 'The Chosen falls.' },
      { speaker: '[ ]', text: 'You are still holding all five.' },
      { speaker: '[ ]', text: 'The catacombs are below. The place where the ritual diagram is still drawn on the floor.' },
      { speaker: '[ ]', text: 'The door the heretics opened has never been closed from the inside.' },
      { speaker: '[ ]', text: 'Five artifacts. One door. One conversation that has been waiting twelve years for someone to finish it.' },
      { speaker: '[ ]', text: 'Go down.' },
    ],
    drawScene(cs) {
      const t = Date.now() / 1000;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CW, CH);
      // Void tearing open - vertical rift
      const riftA = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
      ctx.strokeStyle = `rgba(170,68,255,${riftA})`; ctx.lineWidth = 3;
      ctx.shadowColor = '#aa44ff'; ctx.shadowBlur = 20;
      const riftX = CW * 0.5;
      const riftH = (CW * 0.4) * Math.min(1, (cs.elapsed || 0) / 40);
      ctx.beginPath(); ctx.moveTo(riftX, CH * 0.5 - riftH * 0.5); ctx.lineTo(riftX, CH * 0.5 + riftH * 0.5); ctx.stroke();
      ctx.shadowBlur = 0;
      // Spreading cracks
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        const len = 40 + 30 * Math.abs(Math.sin(t * 1.5 + i));
        ctx.strokeStyle = `rgba(170,68,255,${0.3 + 0.2 * Math.abs(Math.sin(t * 2 + i))})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(riftX, CH * 0.5); ctx.lineTo(riftX + Math.cos(angle) * len, CH * 0.5 + Math.sin(angle) * len); ctx.stroke();
      }
    },
  },
  final_bad: {
    bgColor: () => '#050000',
    accentColor: () => '#cc2233',
    fadeDuration: 80,
    sceneDuration: 120,
    dialogueLines: [
      { speaker: '[ ]', text: 'The Chosen falls.' },
      { speaker: '[ ]', text: 'Deep below the Cathedral, something shifts.' },
      { speaker: '[ ]', text: 'Not breaks. Shifts.' },
      { speaker: '[ ]', text: 'The God of Chaos is still there. In the catacombs. In the stone. Quieted by what you\'ve done. The four spirits freed,, the ritual disrupted. But the door the heretics opened is not closed.' },
      { speaker: '[ ]', text: 'Sealed, maybe. For now.' },
      { speaker: '[ ]', text: 'The elemental domains begin to breathe again. Unevenly, without guidance. The spirits are free but the world has forgotten how to listen to them.' },
      { speaker: '[ ]', text: 'Someone will have to teach it.' },
      { speaker: 'Lunaire', text: 'You stopped it.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'Not ended. Stopped.' },
      { speaker: 'Lunaire', text: "That's still something. Don't let anyone tell you it isn't." },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'I should have moved faster. I know that. You don\'t need to say it.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: "Come inside. There's a lot of work left." },
    ],
    drawScene(cs) {
      const t = Date.now() / 1000;
      const prog = Math.min(1, (cs.elapsed || 0) / 80); // 0→1 over scene
      ctx.fillStyle = '#050000';
      ctx.fillRect(0, 0, CW, CH);

      // ── Sky cracking apart ──────────────────────────────────────────────
      ctx.strokeStyle = '#cc2233'; ctx.lineWidth = 2;
      ctx.shadowColor = '#cc2233'; ctx.shadowBlur = 14 * (0.6 + 0.4 * Math.abs(Math.sin(t * 1.5)));
      const cracks = [[CW*0.3,0],[CW*0.45,CH*0.35],[CW*0.38,CH*0.55],[CW*0.55,CH]];
      ctx.beginPath(); ctx.moveTo(cracks[0][0], cracks[0][1]);
      for (let i = 1; i < cracks.length; i++) ctx.lineTo(cracks[i][0], cracks[i][1]);
      ctx.stroke();
      const cracks2 = [[CW*0.65,0],[CW*0.58,CH*0.28],[CW*0.7,CH*0.6],[CW*0.62,CH]];
      ctx.beginPath(); ctx.moveTo(cracks2[0][0], cracks2[0][1]);
      for (let i = 1; i < cracks2.length; i++) ctx.lineTo(cracks2[i][0], cracks2[i][1]);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // ── Giant hand emerging from top of screen ─────────────────────────
      const handY = -CH * 0.6 + prog * CH * 0.55; // slides down as scene progresses
      const handX = CW * 0.5;
      const hS = 1.0 + prog * 0.4; // grows slightly as it descends
      ctx.save();
      ctx.translate(handX, handY);
      ctx.scale(hS, hS);
      // Palm
      const palmA = 0.55 + 0.15 * Math.abs(Math.sin(t * 1.2));
      ctx.fillStyle = `rgba(120,0,20,${palmA})`;
      ctx.shadowColor = '#ff0033'; ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.ellipse(0, 0, 90, 75, 0, 0, Math.PI * 2);
      ctx.fill();
      // Fingers
      const fingers = [
        { x: -65, y: -55, rot: -0.35, len: 90 },
        { x: -25, y: -80, rot: -0.10, len: 110 },
        { x:  20, y: -82, rot:  0.10, len: 108 },
        { x:  60, y: -70, rot:  0.30, len: 95  },
        { x:  82, y: -20, rot:  0.55, len: 70  },
      ];
      ctx.fillStyle = `rgba(100,0,15,${palmA})`;
      for (const f of fingers) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.beginPath();
        ctx.ellipse(0, -f.len * 0.5, 14, f.len * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Reaching claw tips glow
      ctx.shadowColor = '#ff2244'; ctx.shadowBlur = 20;
      ctx.strokeStyle = `rgba(220,20,50,${palmA * 0.8})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 95, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      // ── Player silhouette being grabbed (bottom center) ─────────────────
      const grabA = Math.min(1, prog * 2.5 - 0.5);
      if (grabA > 0) {
        const py = CH * 0.72;
        const px = CW * 0.5;
        // Small player figure
        ctx.fillStyle = `rgba(40,20,50,${grabA})`;
        ctx.fillRect(px - 8, py - 44, 16, 44); // body
        ctx.beginPath(); ctx.arc(px, py - 50, 8, 0, Math.PI * 2); ctx.fill(); // head
        // Hand wrapping around player
        ctx.strokeStyle = `rgba(180,0,30,${grabA * 0.6})`; ctx.lineWidth = 8;
        ctx.shadowColor = '#ff0022'; ctx.shadowBlur = 15 * grabA;
        ctx.beginPath();
        ctx.arc(px, py - 22, 26, 0, Math.PI * 2);
        ctx.stroke(); ctx.shadowBlur = 0;
      }

      // ── Void spreading from center ──────────────────────────────────────
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + t * 0.25;
        const r = (60 + 35 * Math.abs(Math.sin(t * 0.8 + i))) * (0.5 + prog * 0.8);
        ctx.fillStyle = `rgba(160,0,30,${0.12 + 0.07 * Math.abs(Math.sin(t * 1.2 + i))})`;
        ctx.beginPath();
        ctx.arc(CW * 0.5 + Math.cos(angle) * r, CH * 0.65 + Math.sin(angle) * r * 0.4, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },

  // ── Final cutscene - true ending (God of Chaos falls) ────────────────────
  final_true: {
    bgColor: () => '#000408',
    accentColor: () => '#c8a96e',
    fadeDuration: 90,
    sceneDuration: 120,
    dialogueLines: [
      { speaker: '[ ]', text: 'The God of Chaos does not beg. It does not rage.' },
      { speaker: '[ ]', text: 'When the five artifacts are raised together in the catacombs, in the exact place where the ritual diagram was drawn. It simply grows still.' },
      { speaker: 'Le Dieu du Chaos', text: '...Hm.' },
      { speaker: 'Le Dieu du Chaos', text: 'All five. I did not think that was possible anymore.' },
      { speaker: 'Le Dieu du Chaos', text: 'You understand what you are doing. You are not closing a door. You are finishing a conversation the world started before it had words for itself.' },
      { speaker: 'Le Dieu du Chaos', text: 'That is... yes. That is correct.' },
      { speaker: 'Le Dieu du Chaos', text: 'Go ahead.' },
      { speaker: '[ ]', text: 'The Accord reassembles. Not loudly.' },
      { speaker: '[ ]', text: 'The door the heretics opened closes from the inside. Properly this time,, with something on the other side willing to hold it.' },
      { speaker: '[ ]', text: 'The God of Chaos returns to the void. Its last words carry no anger. No defeat. Just the patience of something that has all the time it needs.' },
      { speaker: '[ ]', text: 'Lunaire finds you at the top of the Cathedral steps at dawn.' },
      { speaker: '[ ]', text: 'She does not say anything for a long time.' },
      { speaker: 'Lunaire', text: 'I gathered all that power and then I sat in the dark with it for two years because I could not decide what to do.' },
      { speaker: 'Lunaire', text: 'You walked in with nothing and figured it out in a month.' },
      { speaker: 'Lunaire', text: 'I do not know what to do with that.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'Actually... I think I do.' },
      { speaker: 'Lunaire', text: 'I think I start over. Without the weight of it.' },
      { speaker: 'Lunaire', text: 'The world has time now. So do I.' },
    ],
    drawScene(cs) {
      const t = Date.now() / 1000;
      ctx.fillStyle = '#000408';
      ctx.fillRect(0, 0, CW, CH);
      // Rising light from below
      const lightGrad = ctx.createLinearGradient(0, CH, 0, 0);
      const la = 0.08 + 0.04 * Math.abs(Math.sin(t * 0.6));
      lightGrad.addColorStop(0, `rgba(200,169,110,${la * 2})`);
      lightGrad.addColorStop(0.5, `rgba(200,169,110,${la})`);
      lightGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(0, 0, CW, CH);
      // Four elemental sparks drifting upward
      const sparks = [
        { color: '#ff6600', x: CW*0.28 },
        { color: '#1166ee', x: CW*0.41 },
        { color: '#44aadd', x: CW*0.59 },
        { color: '#33cc55', x: CW*0.72 },
      ];
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        const drift = Math.sin(t * 1.2 + i * 1.6) * 12;
        const rise = ((t * 30 + i * 80) % CH);
        const a = 0.3 + 0.3 * Math.abs(Math.sin(t * 2 + i));
        ctx.fillStyle = sp.color.replace(')', `,${a})`).replace('rgb', 'rgba');
        ctx.shadowColor = sp.color; ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(sp.x + drift, CH - rise, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      // Soft gold glow at center
      const g = ctx.createRadialGradient(CW*0.5, CH*0.42, 0, CW*0.5, CH*0.42, 120);
      const ga = 0.10 + 0.06 * Math.abs(Math.sin(t * 0.8));
      g.addColorStop(0, `rgba(200,169,110,${ga * 3})`);
      g.addColorStop(0.5, `rgba(200,169,110,${ga})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CW*0.5, CH*0.42, 120, 0, Math.PI*2); ctx.fill();
    },
  },
};

// ── Update ───────────────────────────────────────────────────────────────────

let _dialogueIndex = 0;
let _dialogueDone = false;

export function updateCutscene(dt) {
  if (!State.cutscene) return;
  const cs = State.cutscene;
  const def = CUTSCENES[cs.type];
  if (!def) { State.cutscene = null; return; }

  cs.timer += dt;

  // cs.elapsed is a persistent scene timer that never resets between phases.
  // drawScene() functions use this so animations don't restart when dialogue begins.
  if (cs.phase === 'scene' || cs.phase === 'dialogue') {
    cs.elapsed = (cs.elapsed || 0) + dt;
  }

  const FADE = def.fadeDuration;
  const SCENE = def.sceneDuration;

  if (cs.phase === 'fade_in') {
    if (cs.timer >= FADE) { cs.timer = 0; cs.phase = 'scene'; cs.elapsed = 0; }

  } else if (cs.phase === 'scene') {
    if (cs.timer >= SCENE) { cs.timer = 0; cs.phase = 'dialogue'; _dialogueIndex = 0; _dialogueDone = false; }

  } else if (cs.phase === 'dialogue') {
    // Wait for key press to advance
    const lines = cs.data.postDeathLines || cs.data.dialogueLines || def.dialogueLines;
    if (!lines || lines.length === 0) { cs.phase = 'fade_out'; cs.timer = 0; return; }

    // Sync index to cs so drawScene can read it
    const prevIdx = cs._lineIdx || 0;
    cs._lineIdx = _dialogueIndex;
    if (cs._lineIdx !== prevIdx) {
      cs._chapterT = 0; // reset per-chapter animation time on line advance
    }
    cs._chapterT = (cs._chapterT || 0) + 1;

    const next = isDialogueNext();
    if (next && !Prev.cutsceneNext) {
      _dialogueIndex++;
      if (_dialogueIndex >= lines.length) {
        _dialogueDone = true;
        cs.phase = 'fade_out';
        cs.timer = 0;
      }
    }
    Prev.cutsceneNext = next;

  } else if (cs.phase === 'fade_out') {
    if (cs.timer >= FADE) {
      State.cutscene = null;
      _dialogueIndex = 0;
      // Post-cutscene callback
      if (cs.data.onComplete) cs.data.onComplete();
    }
  }
}

// ── Draw ─────────────────────────────────────────────────────────────────────

export function drawCutscene() {
  if (!State.cutscene) return;
  const cs = State.cutscene;
  const def = CUTSCENES[cs.type];
  if (!def) return;

  ctx.save();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const FADE = def.fadeDuration;
  const acc = def.accentColor(cs);

  // ── Fade in ────────────────────────────────────────────────────────────
  if (cs.phase === 'fade_in') {
    def.drawScene(cs);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CW, CH * 0.1);
    ctx.fillRect(0, CH * 0.9, CW, CH * 0.1);
    const a = 1 - (cs.timer / FADE);
    ctx.fillStyle = `rgba(0,0,0,${a})`;
    ctx.fillRect(0, 0, CW, CH);

  // ── Scene ──────────────────────────────────────────────────────────────
  } else if (cs.phase === 'scene') {
    def.drawScene(cs);
    // Letterbox bars
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CW, CH * 0.1);
    ctx.fillRect(0, CH * 0.9, CW, CH * 0.1);

  // ── Dialogue ──────────────────────────────────────────────────────────
  } else if (cs.phase === 'dialogue') {
    def.drawScene(cs);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CW, CH * 0.1);
    ctx.fillRect(0, CH * 0.9, CW, CH * 0.1);

    const lines = cs.data.postDeathLines || cs.data.dialogueLines || def.dialogueLines;
    if (lines && _dialogueIndex < lines.length) {
      const line = lines[_dialogueIndex];
      const bx = 40, by = CH - 145, bw = CW - 80, bh = 110;

      // Box bg
      ctx.fillStyle = 'rgba(0,0,0,0.92)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = acc + '99'; ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
      ctx.strokeStyle = acc + '33'; ctx.lineWidth = 0.8;
      ctx.strokeRect(bx + 5, by + 5, bw - 10, bh - 10);

      // Speaker
      ctx.font = 'bold 15px Cinzel,Georgia,serif';
      ctx.textAlign = 'left';
      ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText(line.speaker, bx + 16, by + 22);
      ctx.fillStyle = acc;
      ctx.fillText(line.speaker, bx + 16, by + 22);

      // Text
      ctx.font = '16px Cinzel,Georgia,serif';
      ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      const words = line.text.split(' ');
      let row = '', ly = by + 48, maxW = bw - 30;
      for (const w of words) {
        const test = row ? row + ' ' + w : w;
        if (ctx.measureText(test).width > maxW) {
          ctx.strokeText(row, bx + 16, ly);
          ctx.fillText(row, bx + 16, ly);
          row = w; ly += 20;
        } else row = test;
      }
      ctx.strokeText(row, bx + 16, ly);
      ctx.fillText(row, bx + 16, ly);

      // Blink prompt
      const pp = 0.5 + 0.5 * Math.abs(Math.sin(Date.now() / 333));
      ctx.font = '13px Cinzel,Georgia,serif';
      ctx.textAlign = 'right';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 2;
      const hasMore = _dialogueIndex < lines.length - 1;
      const prompt = hasMore ? '[E] Suite ►' : '[E] Continuer';
      ctx.strokeText(prompt, bx + bw - 14, by + bh - 10);
      ctx.fillStyle = `rgba(255,255,255,${pp})`;
      ctx.fillText(prompt, bx + bw - 14, by + bh - 10);
    }

  // ── Fade out ───────────────────────────────────────────────────────────
  } else if (cs.phase === 'fade_out') {
    def.drawScene(cs);
    const a = cs.timer / FADE;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CW, CH * 0.1);
    ctx.fillRect(0, CH * 0.9, CW, CH * 0.1);
    ctx.fillStyle = `rgba(0,0,0,${a})`;
    ctx.fillRect(0, 0, CW, CH);
  }

  ctx.restore();
}

// ── Convenience trigger functions ────────────────────────────────────────────

export function triggerWorldIntro() {
  if (FLAGS._cutsceneWorldIntroDone) return;
  FLAGS._cutsceneWorldIntroDone = true;
  triggerCutscene('world_intro');
}

export function triggerLunaireRescue() {
  triggerCutscene('lunaire_rescue', {
    onComplete() {
      P.hp = Math.min(P.maxHp, P.hp + 60);
      P.hpFlash = 30;
    }
  });
}

export function triggerBossKilled(flagKey, bossName, lore, color, weaponName, postDeathLines) {
  const key = `_cutsceneBoss_${flagKey}`;
  if (FLAGS[key]) return;
  FLAGS[key] = true;
  triggerCutscene('boss_killed', { bossName, lore, color, weaponName, postDeathLines });
}

export function triggerBookFound() {
  if (FLAGS._cutsceneBookDone) return;
  FLAGS._cutsceneBookDone = true;
  triggerCutscene('book_found');
}

export function triggerDoorOpen() {
  if (FLAGS._cutsceneDoorDone) return;
  FLAGS._cutsceneDoorDone = true;

  const def = CUTSCENES['door_open'];
  // If Lunaire has been killed (true ending path), remove her speaking lines
  const lunaireAlive = !(FLAGS.bossKilled && FLAGS.bossKilled.lunaire);
  const dialogueLines = lunaireAlive
    ? def.dialogueLines
    : def.dialogueLines.filter(l => l.speaker !== 'Lunaire');

  triggerCutscene('door_open', {
    dialogueLines,
    onComplete() {
      FLAGS.doorUnlocked = true;
    }
  });
}

export function triggerFinalCutscene(type) {
  if (type === 'bad') {
    triggerCutscene('final_bad', {
      onComplete() {
        State.showEnding = true;
        State.endingType = 'bad';
      }
    });
  } else if (type === 'true_path') {
    // Player has divine weapons - warp to corrupt realm after cutscene
    triggerCutscene('true_path', {
      onComplete() {
        P.hp   = P.maxHp;
        P.mana = P.maxMana;
        P.hpFlash = 30;
        P.manaFlash = 30;
        startTransition('corrupt', 200, 700);
      }
    });
  } else if (type === 'true') {
    triggerCutscene('final_true', {
      onComplete() {
        State.showEnding = true;
        State.endingType = 'true';
      }
    });
  }
}
