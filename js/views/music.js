"use strict";
/* Reproductor de música: elige canciones del teléfono, lista, volumen, repetir, aleatorio, velocidad y temporizador. */
import {onLeave} from "../router.js";
import {T} from "../state.js";
import {audio, beep, h, more, note, row, toast} from "../ui.js";

const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="ic"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+p+'</g></svg>';
const IC={
  play:svg('<path d="M8 5v14l11-7z" fill="currentColor"/>'),
  pause:svg('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),
  prev:svg('<path d="M6 5v14M19 5v14L9 12z"/>'),
  next:svg('<path d="M18 5v14M5 5v14l10-7z"/>'),
  shuffle:svg('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
  repeat:svg('<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/>'),
  vol:svg('<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  mute:svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'),
  x:svg('<path d="M6 6l12 12M18 6 6 18"/>')
};
const ib=(ic,label,fn,cls)=>h("button",{type:"button",className:cls||"","aria-label":label,title:label,innerHTML:IC[ic],onclick:()=>{beep();fn()}});
const fmt=s=>isFinite(s)?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"0:00";

/* estado que sigue vivo al cambiar de pantalla: la música no se corta al navegar */
const a=new Audio();a.preload="auto";
let list=[],idx=-1,repeat=0,shuffle=false,rate=1,sleepT=0,sleepMin=0,ctxNode=null,an=null,ui=null;
const RATES=[.75,1,1.25,1.5,2],SLEEP=[0,15,30,60];

export function stopMusic(){a.pause();clearTimeout(sleepT);sleepT=0;sleepMin=0;ui&&ui()}

const cur=()=>list[idx];
function load(i,play=true){
  if(!list.length){idx=-1;a.removeAttribute("src");a.load();ui&&ui();return}
  idx=((i%list.length)+list.length)%list.length;a.src=list[idx].url;a.playbackRate=rate;
  try{audio()}catch(e){}
  if(play)a.play().catch(()=>{});
  try{if("mediaSession" in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:list[idx].name,artist:"Sistema Alianza"})}}catch(e){}
  ui&&ui();
}
function next(auto){
  if(!list.length)return;
  if(auto&&repeat===2){a.currentTime=0;a.play().catch(()=>{});return}
  if(shuffle&&list.length>1){let n;do n=Math.floor(Math.random()*list.length);while(n===idx);return load(n)}
  if(idx+1>=list.length){if(auto&&repeat===0){a.pause();a.currentTime=0;ui&&ui();return}return load(0)}
  load(idx+1);
}
function prev(){if(!list.length)return;if(a.currentTime>3){a.currentTime=0;return}load(idx-1)}
function toggle(){if(!list.length)return;if(idx<0)return load(0);a.paused?a.play().catch(()=>{}):a.pause()}
function add(files){
  let first=list.length,n=0;
  [...files].forEach(f=>{if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|weba)$/i.test(f.name))return;
    if(list.some(x=>x.name0===f.name&&x.size===f.size))return;
    list.push({name:f.name.replace(/\.[^.]+$/,""),name0:f.name,size:f.size,url:URL.createObjectURL(f)});n++});
  if(!n)return toast(T("No encontré canciones nuevas","No new songs found"));
  toast(T("Añadidas: ","Added: ")+n);
  if(idx<0||a.paused&&!a.currentTime)load(first);else ui&&ui();
}
function removeAt(i){
  URL.revokeObjectURL(list[i].url);list.splice(i,1);
  if(!list.length){a.pause();return load(0,false)}
  if(i<idx)idx--;else if(i===idx)load(i>=list.length?0:i,!a.paused);else ui&&ui();
}
function setSleep(m){clearTimeout(sleepT);sleepMin=m;sleepT=m?setTimeout(()=>{a.pause();sleepMin=0;sleepT=0;ui&&ui();toast(T("Temporizador: música detenida","Timer: music stopped"))},m*60000):0}
function viz(canvas){
  try{
    if(!ctxNode){const c=audio();const s=c.createMediaElementSource(a);an=c.createAnalyser();an.fftSize=64;s.connect(an);an.connect(c.destination);ctxNode=s}
  }catch(e){return}
  const g=canvas.getContext("2d"),d=new Uint8Array(an.frequencyBinCount);
  const t=setInterval(()=>{
    if(!canvas.isConnected){clearInterval(t);return}
    const w=canvas.width,hh=canvas.height;g.clearRect(0,0,w,hh);
    if(a.paused)return;
    an.getByteFrequencyData(d);const n=24,bw=w/n;g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--a").trim()||"#79e9ff";
    for(let i=0;i<n;i++){const v=d[i]/255*hh;g.globalAlpha=.35+d[i]/400;g.fillRect(i*bw+2,hh-v,bw-4,Math.max(2,v))}
  },60);
  onLeave(()=>clearInterval(t));
}

export function mountPlayer(v){
  const title=h("b",{className:"center mtitle"}),sub=h("span",{className:"note center"}),canvas=h("canvas",{className:"viz",width:240,height:56});
  const seek=h("input",{type:"range",min:0,max:1000,value:0,"aria-label":T("Posición","Position")}),tcur=h("span",{className:"note"}),tdur=h("span",{className:"note"});
  const bPlay=ib("play",T("Reproducir","Play"),toggle,"pri"),bSh=ib("shuffle",T("Aleatorio","Shuffle"),()=>{shuffle=!shuffle;ui()}),bRp=ib("repeat",T("Repetir","Repeat"),()=>{repeat=(repeat+1)%3;ui()});
  const rpTag=h("small",{className:"rtag"});bRp.append(rpTag);
  const vol=h("input",{type:"range",min:0,max:100,value:Math.round(a.volume*100),"aria-label":T("Volumen","Volume"),oninput:e=>{a.volume=e.target.value/100;a.muted=a.volume===0;ui()}});
  const bMute=ib("vol",T("Silenciar","Mute"),()=>{a.muted=!a.muted;if(!a.muted&&a.volume===0)a.volume=.5;ui()});
  const bRate=h("button",{type:"button",onclick:()=>{beep();rate=RATES[(RATES.indexOf(rate)+1)%RATES.length];a.playbackRate=rate;ui()}});
  const bSleep=h("button",{type:"button",onclick:()=>{beep();setSleep(SLEEP[(SLEEP.indexOf(sleepMin)+1)%SLEEP.length]);ui()}});
  const bClear=h("button",{type:"button",textContent:T("Vaciar lista","Clear list"),onclick:()=>{beep();while(list.length)removeAt(list.length-1)}});
  const ul=h("div",{className:"plist"});
  let dragging=false;
  seek.addEventListener("input",()=>{dragging=true;tcur.textContent=fmt(seek.value/1000*(a.duration||0))});
  seek.addEventListener("change",()=>{if(isFinite(a.duration))a.currentTime=seek.value/1000*a.duration;dragging=false});

  const paintList=()=>{ul.textContent="";list.forEach((s,i)=>ul.append(h("div",{className:"item"+(i===idx?" now":"")},
    h("button",{type:"button",className:"tr","aria-pressed":i===idx,textContent:(i+1)+". "+s.name,onclick:()=>{beep();i===idx?toggle():load(i)}}),
    h("button",{type:"button","aria-label":T("Quitar","Remove"),title:T("Quitar","Remove"),innerHTML:IC.x,onclick:()=>{beep();removeAt(i)}}))));
    if(!list.length)ul.append(note(T("Aún no hay canciones. Toca «Añadir música» y elige archivos de tu teléfono.","No songs yet. Tap “Add music” and pick files from your phone.")))};
  let shown=-2,shownLen=-1;
  ui=()=>{
    if(!title.isConnected){ui=null;return}
    title.textContent=cur()?cur().name:T("Nada reproduciéndose","Nothing playing");
    sub.textContent=list.length?(idx+1)+" / "+list.length:"";
    bPlay.innerHTML=a.paused?IC.play:IC.pause;bPlay.setAttribute("aria-label",a.paused?T("Reproducir","Play"):T("Pausa","Pause"));
    bSh.setAttribute("aria-pressed",shuffle);bRp.setAttribute("aria-pressed",repeat>0);rpTag.textContent=repeat===2?"1":repeat===1?"∞":"";
    bMute.innerHTML=a.muted||a.volume===0?IC.mute:IC.vol;vol.value=a.muted?0:Math.round(a.volume*100);
    bRate.textContent=T("Velocidad: ","Speed: ")+rate+"×";
    bSleep.textContent=T("Temporizador: ","Sleep timer: ")+(sleepMin?sleepMin+" min":T("apagado","off"));
    if(shown!==idx||shownLen!==list.length){shown=idx;shownLen=list.length;paintList()}
  };
  const onTime=()=>{if(!dragging&&a.duration){seek.value=Math.round(a.currentTime/a.duration*1000);tcur.textContent=fmt(a.currentTime)}tdur.textContent=fmt(a.duration)};
  const onEnd=()=>next(true),onState=()=>ui&&ui(),onErr=()=>{toast(T("No pude reproducir esta canción","Couldn't play this song"));if(list.length>1)next(true)};
  [["timeupdate",onTime],["loadedmetadata",onTime],["ended",onEnd],["play",onState],["pause",onState],["error",onErr]].forEach(([e,f])=>a.addEventListener(e,f));
  onLeave(()=>{[["timeupdate",onTime],["loadedmetadata",onTime],["ended",onEnd],["play",onState],["pause",onState],["error",onErr]].forEach(([e,f])=>a.removeEventListener(e,f));ui=null});
  try{if("mediaSession" in navigator){const ms=navigator.mediaSession;ms.setActionHandler("play",()=>a.play());ms.setActionHandler("pause",()=>a.pause());ms.setActionHandler("previoustrack",prev);ms.setActionHandler("nexttrack",()=>next(false))}}catch(e){}

  const picker=h("label",{className:"btn pri"},T("＋ Añadir música del teléfono","＋ Add music from phone"),h("input",{type:"file",accept:"audio/*",multiple:true,onchange:e=>{add(e.target.files);e.target.value=""}}));
  v.append(picker,
    h("div",{className:"mcard"},canvas,title,sub,h("div",{className:"mseek"},tcur,seek,tdur)),
    h("div",{className:"row center"},bSh,ib("prev",T("Anterior","Previous"),prev),bPlay,ib("next",T("Siguiente","Next"),()=>next(false)),bRp),
    h("div",{className:"mvol"},bMute,vol),
    ul,
    more(T("Más opciones del reproductor","More player options"),row(bRate,bSleep),row(bClear)));
  viz(canvas);ui();onTime();
}
