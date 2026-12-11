"use strict";
/* Audio de desbloqueo: archivo propio en audio/ (se puede reemplazar). Si no carga, suena un acorde sintetizado. */
import {S, T} from "./state.js";
import {audio, toast, chime} from "./ui.js";
const FILE=new URL("../audio/tono-desbloqueo.mp3",import.meta.url);
let raw=null,buf=null,src=null,tries=0;
const prefetch=()=>raw||(raw=fetch(FILE).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null));
prefetch();
export function stopTono(){tries++;if(src){try{src.stop()}catch(e){}src=null}}
export async function playTono(){
  stopTono();
  if(!S.snd)return toast(T("El sonido está silenciado: toca el altavoz de arriba","Sound is muted: tap the speaker above"));
  const id=tries,ev=["touchend","pointerup","click","keyup"];
  try{
    const c=audio();
    /* si el navegador aún no deja sonar, se reintenta al levantar el dedo o tocar */
    if(c.state!=="running")await new Promise(ok=>{const go=()=>{c.resume().then(()=>{ev.forEach(n=>removeEventListener(n,go,true));ok()}).catch(()=>{})};ev.forEach(n=>addEventListener(n,go,true));go()});
    if(!buf){const bytes=await prefetch();if(bytes)buf=await new Promise((ok,no)=>c.decodeAudioData(bytes.slice(0),ok,no)).catch(()=>null)}
    if(id!==tries)return;
    if(!buf)return chime();
    src=c.createBufferSource();src.buffer=buf;src.connect(c.destination);src.start();
  }catch(e){toast(T("No se pudo reproducir el audio: ","Could not play the audio: ")+(e&&e.name||e))}
}
