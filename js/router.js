"use strict";
import {S, T} from "./state.js";
import {$} from "./ui.js";
export let cur="home",cleanup=[];
export const onLeave=f=>cleanup.push(f);
export const MODES={
  assistant:["bot","Asistente","Assistant"],alert:["alert","Alerta akuma","Akuma alert"],call:["phone","Llamada","Call"],nav:["compass","Navegación","Navigation"],
  shop:["cart","Compra","Shopping"],steps:["steps","Pasos","Steps"],video:["tv","Video / TV","Video / TV"],camera:["camera","Cámara","Camera"],
  meditate:["lotus","Meditación","Meditation"],music:["note","Música","Music"],editor:["sliders","Editor","Editor"],agenda:["calendar","Calendario","Calendar"],
  perfect:["ring","Alianza Perfecta","Perfect Alliance"],settings:["gear","Mi anillo","My ring"]};
export function go(id){
  cleanup.forEach(f=>{try{f()}catch(e){}});cleanup=[];cur=id;
  const v=$("view");v.textContent="";v.scrollTop=0;
  $("mode").textContent=id==="home"?(S.name?T("Hola, ","Hi, ")+S.name:"Alianza"):T(MODES[id][1],MODES[id][2]);
  VIEWS[id](v);
  v.classList.remove("glitch");void v.offsetWidth;v.classList.add("glitch");
}
export const VIEWS={};
