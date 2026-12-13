"use strict";
/* Color de toda la interfaz según el poder elegido (o el cian original si no hay ninguno). */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=c=>"#"+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0")).join("");
const mix=(a,b,t)=>a.map((v,i)=>v*t+b[i]*(1-t));
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
export function applyTheme(color){
  const st=document.documentElement.style,keys=["--a","--on","--bg","--bgc","--panel"];
  if(!/^#[0-9a-f]{6}$/i.test(color||"")){keys.forEach(k=>st.removeProperty(k));return}
  let c=rgb(color);
  if(lum(c)<.22)c=mix(c,[255,255,255],.55);           /* un azul muy oscuro se aclara para que se lea sobre fondo oscuro */
  st.setProperty("--a",hex(c));
  st.setProperty("--on",lum(c)>.4?"#04141c":"#ffffff");
  st.setProperty("--bg",hex(mix(c,[6,3,14],.07)));
  st.setProperty("--bgc",hex(mix(c,[10,5,20],.24)));
  st.setProperty("--panel",hex(mix(c,[18,12,38],.12)));
}
