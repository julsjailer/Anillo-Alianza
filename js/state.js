"use strict";
import {toast} from "./ui.js";
const KEY="alianza-v1";
export const DEF={lang:"es",snd:true,gold:false,size:0,name:"",ava:{m:0,c:"#79e9ff",o:0,img:""},contacts:[],cc:"58",theme:"",shop:[],agenda:[],steps:{}};
export let S=JSON.parse(JSON.stringify(DEF));
export const setState=o=>{S=clean(o)};
/* nada de lo leído (memoria o archivo importado) entra sin comprobarse */
export function clean(r){
  const d=JSON.parse(JSON.stringify(DEF)),str=(v,n)=>typeof v==="string"?v.slice(0,n):"",list=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==="object"):[],a=r.ava&&typeof r.ava==="object"?r.ava:{};
  d.lang=r.lang==="en"?"en":"es";d.snd=r.snd!==false;d.gold=!!r.gold;d.size=[0,1,2].includes(r.size)?r.size:0;d.name=str(r.name,16);
  d.ava={m:[1,2,3,4].includes(a.m)?a.m:0,o:[0,1,2].includes(a.o)?a.o:0,c:/^#[0-9a-f]{6}$/i.test(a.c)?a.c:DEF.ava.c,img:/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(a.img)?a.img:""};
  d.contacts=list(r.contacts).map(c=>({n:str(c.n,20),tel:String(c.tel)})).filter(c=>c.n&&/^[1-9]\d{7,14}$/.test(c.tel));
  d.cc=/^\d{1,3}$/.test(r.cc)?r.cc:"58";d.theme=/^#[0-9a-f]{6}$/i.test(r.theme)?r.theme:"";
  d.shop=list(r.shop).map(x=>({t:str(x.t,40),q:Math.max(1,x.q|0),d:x.d?1:0})).filter(x=>x.t);
  d.agenda=list(r.agenda).map(x=>({d:str(x.d,10),t:str(x.t,80)})).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.d)&&x.t);
  if(r.steps&&typeof r.steps==="object")for(const[k,v]of Object.entries(r.steps))if(/^\d{4}-\d\d-\d\d$/.test(k))d.steps[k]=Math.max(0,v|0);
  if(r.goal>=100)d.goal=r.goal|0;
  return d;
}
try{const r=JSON.parse(localStorage.getItem(KEY)||"null");if(r&&typeof r==="object")S=clean(r);
else{/* primera vez: trae el equipo del Holder System si comparte dominio */
  const t=JSON.parse(localStorage.getItem("miraculous-team-v1")||"{}");const cs=Object.values(t).filter(c=>c&&c.tel).map(c=>({n:c.n,tel:c.tel}));S=clean({...S,contacts:cs})}}catch(e){}
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast(T("No se pudo guardar","Could not save"))}};
export const T=(es,en)=>S.lang==="es"?es:en;
