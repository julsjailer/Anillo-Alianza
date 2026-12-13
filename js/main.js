"use strict";
import {VERSION, AUTOR} from "./version.js";
import {stopMusic} from "./views/music.js";
import {playTono, stopTono} from "./tono.js";
import "./views/home.js";
import "./views/social.js";
import "./views/sensors.js";
import "./views/media.js";
import "./views/perfect.js";
import "./assistant.js";
import {clearLog, setWake} from "./assistant.js";
import {R3D, mountRing} from "./ring3d.js";
import {cur, go} from "./router.js";
import {S, T, save} from "./state.js";
import {applyTheme} from "./theme.js";
import {$, beep, icon, toast} from "./ui.js";
import {cancelAkuma} from "./views/social.js";
const SIZE_NAMES=[["normal","normal"],["ampliada (sin cabecera)","enlarged (no header)"],["inmersiva (pantalla entera)","immersive (full screen)"]];
function paintChrome(){
  document.documentElement.lang=S.lang;$("title").textContent=T("Sistema Alianza","Alliance System");
  $("bLang").textContent=S.lang==="es"?"EN":"ES";$("bSnd").innerHTML=icon(S.snd?"sound":"mute");$("bSnd").setAttribute("aria-label",T("Sonido","Sound"));
  $("bootTxt").textContent=T("Mantén pulsado el anillo","Press and hold the ring");
  $("bootSub").textContent=T("Gíralo con el dedo · en la serie va en el índice izquierdo","Drag to spin it · in the show it goes on the left index finger");
  $("bHome").innerHTML=icon("home");$("bWake").innerHTML=icon("mic");$("bOff").innerHTML=icon("power");$("bFs").innerHTML=icon("expand");$("bSize").innerHTML=icon(["phone","monitor","tv"][S.size]);$("bWake").setAttribute("aria-label",T("Escucha continua","Always listening"));$("dockBtn").setAttribute("aria-label",T("Botón del anillo: inicio","Ring button: home"));
  $("motto").textContent=T("Alianza informa · guía · protege","Alliance informs · guides · protects");
  $("ringBtn").setAttribute("aria-label",$("bootTxt").textContent);
  $("bSize").setAttribute("aria-label",T("Tamaño de pantalla: ","Screen size: ")+SIZE_NAMES[S.size][S.lang==="es"?0:1]);
  $("app").className="s"+S.size;
}
let hold=0,t0=0;
const HOLD_MS=450; /* tiempo para desbloquear el anillo */
const setP=p=>$("prog").style.strokeDashoffset=609.5*(1-p);
function startHold(){if(hold)return;t0=performance.now();$("ringBtn").classList.add("holding");(function f(){const p=Math.min(1,(performance.now()-t0)/HOLD_MS);setP(p);if(p<1)hold=requestAnimationFrame(f);else{endHold();powerOn()}})()}
function endHold(){cancelAnimationFrame(hold);hold=0;setP(0);$("ringBtn").classList.remove("holding")}
const rb=$("ringBtn");
let px=0,py=0,down=false;
/* el dedo que desbloquea no debe tocar lo que aparece debajo */
let lockUntil=0;
addEventListener("click",e=>{if(performance.now()<lockUntil){e.stopPropagation();e.preventDefault()}},true);
function powerOn(){lockUntil=performance.now()+600;playTono();navigator.vibrate&&navigator.vibrate(60);$("boot").hidden=true;$("holo").hidden=false;$("dock").hidden=false;mountRing($("dockBtn"));go("home")}
function powerOff(){stopTono();stopMusic();setWake(false);go("home");cancelAkuma();$("holo").hidden=true;$("dock").hidden=true;$("boot").hidden=false;$("holo").classList.remove("mir");mountRing(rb)}
/* arrastrar gira el anillo; mantener quieto lo enciende */
rb.addEventListener("pointerdown",e=>{try{rb.setPointerCapture(e.pointerId)}catch(_){}down=true;px=e.clientX;py=e.clientY;if(R3D)R3D.drag=true;startHold()});
rb.addEventListener("pointermove",e=>{if(!down||!R3D)return;const dx=e.clientX-px,dy=e.clientY-py;if(!hold||Math.hypot(dx,dy)>12){endHold();R3D.yaw+=dx*.012;R3D.pitch=Math.max(-1.2,Math.min(1.8,R3D.pitch+dy*.012));px=e.clientX;py=e.clientY}});
["pointerup","pointercancel"].forEach(n=>rb.addEventListener(n,()=>{down=false;if(R3D)R3D.drag=false}));
$("dockBtn").onclick=()=>{beep();navigator.vibrate&&navigator.vibrate(30);go("home")};
["pointerup","pointercancel","blur","keyup"].forEach(n=>rb.addEventListener(n,endHold));
rb.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();startHold()}});
rb.addEventListener("contextmenu",e=>e.preventDefault());
$("bHome").onclick=()=>{beep();go("home")};
/* El botón del micrófono alterna la escucha continua del asistente. */
$("bWake").onclick=()=>{beep();setWake($("bWake").getAttribute("aria-pressed")!=="true")};
$("bOff").onclick=()=>{beep();powerOff()};
$("bSize").onclick=()=>{beep();S.size=(S.size+1)%3;save();paintChrome();toast(T("Pantalla: ","Screen: ")+SIZE_NAMES[S.size][S.lang==="es"?0:1])};
$("bLang").onclick=()=>{S.lang=S.lang==="es"?"en":"es";clearLog();setWake(false);save();paintChrome();if(!$("holo").hidden)go(cur)};
$("bSnd").onclick=()=>{S.snd=!S.snd;if(!S.snd)stopTono();save();paintChrome();beep();if(!S.snd&&window.speechSynthesis)speechSynthesis.cancel()};
$("bFs").onclick=()=>{const d=document;try{const p=d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen();p&&p.catch(()=>toast("⛶ ✕"))}catch(e){toast("⛶ ✕")}};
addEventListener("pagehide",save);
if("serviceWorker"in navigator&&window.isSecureContext&&location.protocol!=="file:")addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
document.body.classList.toggle("gold",S.gold);applyTheme(S.theme);paintChrome();mountRing(rb);

/* marca discreta: versión (para detectar caché vieja) y autor */
$("ver").textContent=VERSION+" · "+AUTOR;
