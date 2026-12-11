"use strict";
import {avatar} from "../avatar.js";
import {MODES, VIEWS, go, onLeave} from "../router.js";
import {T} from "../state.js";
import {B, beep, h, icon, note, tone} from "../ui.js";
let carI=0;
VIEWS.home=v=>{
  const ids=Object.keys(MODES),n=ids.length,car=h("div",{id:"car"}),name=h("b",{className:"center","aria-live":"polite"});
  let x0=null,start=0,moved=false;
  const items=ids.map((k,i)=>{const b=h("button",{type:"button",className:"app",onclick:()=>{if(moved)return;beep();if(i===carI)go(k);else{carI=i;paint()}}},h("i",{innerHTML:icon(MODES[k][0])}),T(MODES[k][1],MODES[k][2]));car.append(b);return b});
  function paint(){items.forEach((b,i)=>{let d=((i-carI)%n+n)%n;if(d>n/2)d-=n;const a=Math.abs(d);
    b.style.transform="translateX("+d*82+"px) translateZ("+(-a*90)+"px) rotateY("+(-Math.max(-2,Math.min(2,d))*24)+"deg)";
    b.style.opacity=a>3?0:1-a*.24;b.style.zIndex=20-a;b.style.pointerEvents=a>2?"none":"auto";b.tabIndex=a>2?-1:0;b.classList.toggle("front",!d)});
    name.textContent=T("Toca para abrir: ","Tap to open: ")+T(MODES[ids[carI]][1],MODES[ids[carI]][2])}
  const turn=d=>{carI=((carI+d)%n+n)%n;tone(1500,.04,.04);paint()};
  car.addEventListener("pointerdown",e=>{x0=e.clientX;start=carI;moved=false});
  car.addEventListener("pointermove",e=>{if(x0===null)return;const d=Math.round((x0-e.clientX)/55);if(Math.abs(e.clientX-x0)>10)moved=true;const to=((start+d)%n+n)%n;if(to!==carI)turn(to-carI)});
  const up=()=>x0=null;addEventListener("pointerup",up);addEventListener("pointercancel",up);onLeave(()=>{removeEventListener("pointerup",up);removeEventListener("pointercancel",up)});
  v.append(avatar(),car,name,h("div",{className:"row center"},B("◀",()=>turn(-1)),B("▶",()=>turn(1))),note(T("Desliza con el pulgar. También puedes decir «Alianza, abre la cámara».","Swipe with your thumb. You can also say “Alliance, open the camera”.")));
  paint();
};

