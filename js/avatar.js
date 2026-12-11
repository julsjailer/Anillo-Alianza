"use strict";
import {S} from "./state.js";
import {h} from "./ui.js";
/* ===== Avatar original (dos modelos holográficos, sin personajes de la serie) ===== */
/* 0-1: diseños propios; 2-4: asistentes con imagen en assets/asistentes/ */
export const MODELS=["Nova","Orion","Adrien","Lila","Kagami"],PHOTOS={2:"adrien",3:"lila",4:"kagami"},OUTFITS=[["Clásico","Classic"],["Gala","Gala"],["Deporte","Sport"]];
function avatarSVG(){const{m,c,o}=S.ava;
  const hair=m?'<path d="M25 44Q24 14 52 15Q78 16 76 42Q62 28 25 44Z" fill="'+c+'"/>':'<path d="M22 70Q16 14 50 14Q84 14 78 70L70 66Q76 36 62 28Q46 40 28 40Q24 52 30 66Z" fill="'+c+'"/>';
  const suit=['<path d="M18 100Q24 76 50 76Q76 76 82 100Z" fill="'+c+'" opacity=".55"/>','<path d="M18 100Q24 76 50 76Q76 76 82 100Z" fill="#2b1b55"/><path d="M40 78L50 94L60 78" fill="none" stroke="'+c+'" stroke-width="3"/>','<path d="M18 100Q24 76 50 76Q76 76 82 100Z" fill="#163a44"/><path d="M28 100V84M72 100V84" stroke="'+c+'" stroke-width="4"/>'][o];
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+suit+'<ellipse cx="50" cy="48" rx="24" ry="28" fill="#dfe8ff"/>'+hair+'<circle cx="41" cy="50" r="3.2" fill="#241a45"/><circle cx="59" cy="50" r="3.2" fill="#241a45"/><ellipse class="mouth" cx="50" cy="66" rx="7" ry="1.6" fill="#7a3b6e"/></svg>'}
export function avatar(){const d=h("div",{id:"ava"});d.style.setProperty("--c",S.ava.c);if(S.ava.img)d.append(h("img",{src:S.ava.img,alt:""}));else if(PHOTOS[S.ava.m])d.append(h("img",{src:new URL("../assets/asistentes/"+PHOTOS[S.ava.m]+".webp",import.meta.url).href,alt:MODELS[S.ava.m]}));else d.innerHTML=avatarSVG();return d}
