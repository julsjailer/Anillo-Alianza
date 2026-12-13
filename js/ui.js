"use strict";
import {S, T} from "./state.js";
export const $=id=>document.getElementById(id);
/* utilidades de interfaz: todo texto del usuario entra por textContent */
export function h(tag,props,...kids){const e=document.createElement(tag);for(const k in props||{}){if(/^on/i.test(k)&&typeof props[k]==="string")continue;if(k in e&&k!=="list")e[k]=props[k];else e.setAttribute(k,props[k])}e.append(...kids.filter(x=>x!=null));return e}
export const ICONS={home:'<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',sound:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8a5 5 0 0 1 0 8"/>',mute:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/>',expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',power:'<path d="M12 3v8"/><path d="M6 7a8 8 0 1 0 12 0"/>',phone:'<path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',bot:'<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6"/>',alert:'<path d="M12 3 2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 5-4 2 2-5 4-2z"/>',cart:'<path d="M3 4h2l2 11h11l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',steps:'<path d="M7 4c2 0 3 2 3 4s-1 3-3 3-3-1-3-3 1-4 3-4z"/><path d="M17 10c2 0 3 2 3 4s-1 3-3 3-3-1-3-3 1-4 3-4z"/><path d="M4 17h6M14 20h6"/>',tv:'<rect x="3" y="6" width="18" height="12" rx="1"/><path d="m9 10 5 2-5 2v-4z"/>',camera:'<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 7l1-2h6l1 2"/>',lotus:'<path d="M12 4c2 3 2 7 0 10-2-3-2-7 0-10z"/><path d="M5 9c4 1 6 4 7 8-4-1-7-4-7-8z"/><path d="M19 9c-4 1-6 4-7 8 4-1 7-4 7-8z"/>',note:'<path d="M9 18V6l10-2v11"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="15" r="2"/>',sliders:'<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>',ring:'<circle cx="12" cy="14" r="6"/><path d="M9 5h6l-3 3-3-3z"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>',send:'<path d="M4 12h14M13 6l6 6-6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',check:'<path d="m5 13 4 4 10-10"/>',box:'<rect x="5" y="5" width="14" height="14" rx="1"/><path d="m9 12 2 2 4-4"/>',record:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/>',stop:'<rect x="7" y="7" width="10" height="10"/>',switch:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',chat:'<path d="M4 5h16v11H9l-5 4V5z"/>',walk:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6-3-2 1-5 4 1 2 3h3M9 13l-2 8"/>',car:'<path d="M5 16h14M6 16l-1-5 2-4h10l2 4-1 5"/><circle cx="8" cy="17" r="1.5"/><circle cx="16" cy="17" r="1.5"/>',bus:'<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 11h16M8 20v-3M16 20v-3"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/>',monitor:'<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M9 20h6M12 16v4"/>',sparkle:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z"/>'};
export const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="ic"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[n]||"")+'</g></svg>';
export const B=(label,fn,cls)=>h("button",{type:"button",textContent:label,className:cls||"",onclick:()=>{beep();fn()}});
export const NAMES={mic:["Hablar","Speak"],send:["Enviar","Send"],close:["Borrar","Delete"],chat:["Chat de WhatsApp","WhatsApp chat"],phone:["Llamar","Call"],plus:["Añadir","Add"],minus:["Quitar uno","Remove one"],walk:["A pie","Walking"],car:["En auto","Driving"],bus:["Transporte público","Transit"],switch:["Cambiar de cámara","Switch camera"]};
export const iconName=n=>NAMES[n]?T(...NAMES[n]):n;
export const BI=(name,fn,cls)=>h("button",{type:"button",className:cls||"","aria-label":iconName(name),title:iconName(name),innerHTML:icon(name),onclick:()=>{beep();fn()}});
export const BIC=(name,label,fn,cls)=>h("button",{type:"button",className:cls||"",innerHTML:icon(name)+"<span>"+label+"</span>",onclick:()=>{beep();fn()}});
export const row=(...k)=>h("div",{className:"row"},...k);
/* fila deslizable de lado (estilo carrusel) para muchas opciones */
export const rail=(...k)=>h("div",{className:"row rail"},...k);
/* sección plegable "Más opciones" para no llenar la pantalla de botones */
export const more=(label,...k)=>h("details",{className:"more"},h("summary",{textContent:label}),h("div",{className:"morebody"},...k));
export const note=t=>h("p",{className:"note",textContent:t});
export const filePick=(label,accept,fn)=>h("label",{className:"btn"},label,h("input",{type:"file",accept,onchange:e=>{const f=e.target.files[0];if(f)fn(f)}}));
let toastT;
export function toast(m){let t=$("toast");if(!t){t=h("div",{id:"toast",role:"status"});document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3500)}
export const open=u=>window.open(u,"_blank","noopener");
export const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const waWeb=(tel,text)=>"https://wa.me/"+(tel||"")+(text?"?text="+encodeURIComponent(text):"");
/* en el móvil se abre la app directamente (whatsapp://), sin pasar por la página web de wa.me */
export const waLink=(tel,text)=>isMobile?"whatsapp://send?"+(tel?"phone="+tel:"")+(text?(tel?"&":"")+"text="+encodeURIComponent(text):""):waWeb(tel,text);
export const wa=(tel,text)=>{
  if(!isMobile)return open(waWeb(tel,text));
  location.href=waLink(tel,text);
  setTimeout(()=>{if(!document.hidden)toast(T("No se abrió WhatsApp. ¿Está instalado?","WhatsApp didn't open. Is it installed?"))},2200);
};

let wl=null,wlUsers=0;
export async function keepAwake(on){try{wlUsers=Math.max(0,wlUsers+(on?1:-1));if(wlUsers&&!wl&&navigator.wakeLock){wl=await navigator.wakeLock.request("screen");wl.addEventListener("release",()=>wl=null)}else if(!wlUsers&&wl){wl.release();wl=null}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&wlUsers&&!wl&&navigator.wakeLock)navigator.wakeLock.request("screen").then(l=>{wl=l;l.addEventListener("release",()=>wl=null)}).catch(()=>{})});
let ac;
export const audio=()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume();return ac};
export function tone(f,d=.12,v=.12,delay=0){if(!S.snd)return;try{const c=audio(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)}catch(e){}}
export const beep=()=>tone(880,.07,.07);
export const chime=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.4,.12,i*.08));
export function download(url,name){h("a",{href:url,download:name}).click()}
