"use strict";
/* Recortar una foto (arrastrar, pellizcar o deslizar el zoom) antes de usarla como avatar. */
import {T} from "./state.js";
import {B, beep, h, toast} from "./ui.js";
export function cropPhoto(file,done){
  const url=URL.createObjectURL(file),img=new Image();
  img.onerror=()=>{URL.revokeObjectURL(url);toast(T("No pude abrir esa imagen","Couldn't open that image"))};
  img.onload=()=>{
    const W=img.naturalWidth,H=img.naturalHeight,SZ=Math.min(300,Math.floor(Math.min(innerWidth,innerHeight)*.78)),Q=Math.min(W,H);
    let z=1,cx=W/2,cy=H/2;const vs=()=>Q/z;
    const canvas=h("canvas",{width:SZ*2,height:SZ*2,className:"cropc"});canvas.style.width=canvas.style.height=SZ+"px";
    const g=canvas.getContext("2d");
    const clamp=()=>{const s=vs();cx=Math.max(s/2,Math.min(W-s/2,cx));cy=Math.max(s/2,Math.min(H-s/2,cy))};
    const draw=()=>{clamp();const s=vs();g.clearRect(0,0,SZ*2,SZ*2);g.drawImage(img,cx-s/2,cy-s/2,s,s,0,0,SZ*2,SZ*2)};
    const zoom=h("input",{type:"range",min:100,max:400,value:100,"aria-label":"Zoom",oninput:e=>{z=e.target.value/100;draw()}});
    const stage=h("div",{className:"cropstage"},canvas,h("div",{className:"cropmask"}));stage.style.width=stage.style.height=SZ+"px";
    const ptr=new Map();let d0=0,z0=1;
    stage.addEventListener("pointerdown",e=>{stage.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const [a,b]=[...ptr.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);z0=z}});
    stage.addEventListener("pointermove",e=>{const p=ptr.get(e.pointerId);if(!p)return;
      if(ptr.size===1){const k=vs()/SZ;cx-=(e.clientX-p[0])*k;cy-=(e.clientY-p[1])*k;ptr.set(e.pointerId,[e.clientX,e.clientY])}
      else{ptr.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0){z=Math.max(1,Math.min(4,z0*d/d0));zoom.value=z*100}}
      draw()});
    const end=e=>{ptr.delete(e.pointerId);d0=0};stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",end);
    stage.addEventListener("wheel",e=>{e.preventDefault();z=Math.max(1,Math.min(4,z*(e.deltaY<0?1.1:.9)));zoom.value=z*100;draw()},{passive:false});
    const close=()=>{URL.revokeObjectURL(url);ov.remove();removeEventListener("keydown",key)};
    const key=e=>{if(e.key==="Escape")close()};addEventListener("keydown",key);
    const ov=h("div",{id:"crop",role:"dialog","aria-modal":"true","aria-label":T("Recortar foto","Crop photo")},
      h("b",{textContent:T("Recorta tu foto","Crop your photo")}),stage,zoom,
      h("p",{className:"note",textContent:T("Arrastra para mover · pellizca o usa el deslizador para acercar","Drag to move · pinch or use the slider to zoom")}),
      h("div",{className:"row"},B(T("Cancelar","Cancel"),close),B(T("Usar esta foto","Use this photo"),()=>{
        const o=h("canvas",{width:256,height:256});clamp();const s=vs();o.getContext("2d").drawImage(img,cx-s/2,cy-s/2,s,s,0,0,256,256);
        const data=o.toDataURL("image/jpeg",.86);close();beep();done(data)},"pri")));
    document.body.append(ov);draw();
  };
  img.src=url;
}
