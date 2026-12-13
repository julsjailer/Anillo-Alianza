"use strict";
import {avatar} from "../avatar.js";
import {MODES, VIEWS, go, onLeave} from "../router.js";
import {T} from "../state.js";
import {B, beep, h, icon, note, tone} from "../ui.js";
let carI=0;
VIEWS.home=v=>{
  const ids=Object.keys(MODES),n=ids.length,car=h("div",{id:"car"}),name=h("b",{className:"center","aria-live":"polite"});
  /* posición decimal + resorte: el carrusel sigue al dedo, se desliza con inercia y rebota suave al asentarse */
  const STEP=82,still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pos=carI,vel=0,target=carI,raf=0,last=0,x0=null,p0=0,moved=false,samples=[],shown=carI;
  const wrap=d=>{d=((d%n)+n)%n;return d>n/2?d-n:d};
  const items=ids.map((k,i)=>{const b=h("button",{type:"button",className:"app",onclick:()=>{if(moved)return;beep();const d=wrap(i-pos);if(Math.abs(d)<.5)go(k);else{target=Math.round(pos)+Math.round(d);run()}}},h("i",{innerHTML:icon(MODES[k][0])}),T(MODES[k][1],MODES[k][2]));car.append(b);return b});
  function paint(){
    const mid=((Math.round(pos)%n)+n)%n;
    items.forEach((b,i)=>{const d=wrap(i-pos),a=Math.abs(d),c=Math.max(-2,Math.min(2,d));
      b.style.transform="translateX("+d*STEP+"px) translateZ("+(-a*90)+"px) rotateY("+(-c*24)+"deg) scale("+(1+Math.max(0,1-a)*.12).toFixed(3)+")";
      b.style.opacity=Math.max(0,a>3?0:1-a*.24);b.style.zIndex=Math.round(20-a);b.style.pointerEvents=a>2?"none":"auto";b.tabIndex=a>2?-1:0;b.classList.toggle("front",i===mid)});
    if(mid!==shown){shown=mid;carI=mid;tone(1500,.04,.04);name.textContent=T("Toca para abrir: ","Tap to open: ")+T(MODES[ids[mid]][1],MODES[ids[mid]][2])}
  }
  function frame(t){
    const dt=Math.min(.04,(t-last)/1000||.016);last=t;
    vel+=((target-pos)*150-vel*17)*dt;pos+=vel*dt;paint();
    if(Math.abs(target-pos)<.002&&Math.abs(vel)<.02){pos=target;vel=0;raf=0;paint();return}
    raf=requestAnimationFrame(frame)
  }
  function run(){if(still){pos=target;paint();return}if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
  const turn=d=>{target=Math.round(target)+d;run()};
  name.textContent=T("Toca para abrir: ","Tap to open: ")+T(MODES[ids[carI]][1],MODES[ids[carI]][2]);
  car.addEventListener("pointerdown",e=>{x0=e.clientX;p0=pos;moved=false;vel=0;samples=[[performance.now(),e.clientX]];cancelAnimationFrame(raf);raf=0});
  car.addEventListener("pointermove",e=>{if(x0===null)return;if(Math.abs(e.clientX-x0)>8)moved=true;if(!moved)return;
    pos=p0-(e.clientX-x0)/STEP;const t=performance.now();samples.push([t,e.clientX]);while(samples.length>1&&t-samples[0][0]>100)samples.shift();paint()});
  const up=()=>{if(x0===null)return;x0=null;if(!moved){target=Math.round(pos);run();return}
    const s0=samples[0],s1=samples[samples.length-1],dtm=Math.max(16,s1[0]-s0[0]),v=-(s1[1]-s0[1])/dtm*1000/STEP;
    target=Math.round(pos+Math.max(-4,Math.min(4,v))*.22);vel=Math.max(-8,Math.min(8,v))*.5;run()};
  addEventListener("pointerup",up);addEventListener("pointercancel",up);onLeave(()=>{cancelAnimationFrame(raf);raf=0;removeEventListener("pointerup",up);removeEventListener("pointercancel",up)});
  v.append(avatar(),car,name,h("div",{className:"row center"},B("◀",()=>turn(-1)),B("▶",()=>turn(1))),note(T("Desliza con el pulgar. También puedes decir «Alianza, abre la cámara».","Swipe with your thumb. You can also say “Alliance, open the camera”.")));
  paint();
};

