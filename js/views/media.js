"use strict";
import {mountPlayer} from "./music.js";
import {VIEWS, cur, go, onLeave} from "../router.js";
import {S, T} from "../state.js";
import {B, BI, BIC, audio, chime, download, filePick, h, icon, more, note, row, toast, tone} from "../ui.js";
/* --- Video / TV --- */
function player(v,accept,tag,label){
  const m=h(tag,{controls:true,playsInline:true});m.style.width="100%";let url;
  onLeave(()=>{m.pause();url&&URL.revokeObjectURL(url)});
  v.append(filePick(label,accept,f=>{url&&URL.revokeObjectURL(url);url=URL.createObjectURL(f);m.src=url;m.play().catch(()=>{})}),m);
}
VIEWS.video=v=>{
  player(v,"video/*","video",T("Abrir un video","Open a video"));
  const q=h("input",{type:"text",placeholder:T("Pega un enlace de YouTube","Paste a YouTube link"),maxLength:300}),box=h("div");
  const ytId=u=>{const m=/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/.exec(u||"");return m&&m[1]};
  const show=()=>{box.textContent="";const id=ytId(q.value.trim());if(id)box.append(h("iframe",{className:"embed",title:"YouTube",src:"https://www.youtube-nocookie.com/embed/"+id,allowfullscreen:true,referrerPolicy:"strict-origin-when-cross-origin",sandbox:"allow-scripts allow-same-origin allow-presentation",allow:"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"}))};
  q.oninput=show;
  v.append(row(q,B(T("Ver","Watch"),show)),box,B(T("Buscar en YouTube (web)","Search YouTube (web)"),()=>{const t=q.value.trim();if(t)open("https://www.youtube.com/results?search_query="+encodeURIComponent(t))}));
};

/* --- Cámara --- */
let lastShot=null;
VIEWS.camera=v=>{
  const wrap=h("div",{className:"camwrap"}),vid=h("video",{autoplay:true,muted:true,playsInline:true});wrap.append(vid);
  let st=null,face="user",rec=null,gone=false,mirror=true,grid=false,timer=0,countId=0;
  const stop=()=>{if(rec&&rec.state!=="inactive")rec.stop();st&&st.getTracks().forEach(t=>t.stop());st=null};
  async function start(){stop();try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:face},audio:false});if(gone)return s.getTracks().forEach(t=>t.stop());st=s;vid.srcObject=s}catch(e){toast(T("No se pudo abrir la cámara (permiso o falta de https)","Camera unavailable (permission or no https)"))}}
  onLeave(()=>{gone=true;stop();clearInterval(countId)});
  const paint=()=>{wrap.className="camwrap"+(grid?" grid":"")+(face==="user"&&mirror?" mirror":"")};
  const flash=()=>{const f=h("div",{id:"flash"});document.body.append(f);setTimeout(()=>f.remove(),200)};
  const take=()=>{if(!vid.videoWidth)return;const c=h("canvas",{width:vid.videoWidth,height:vid.videoHeight}),x=c.getContext("2d");if(face==="user"&&mirror){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(vid,0,0);lastShot=c.toDataURL("image/jpeg",.92);flash();chime();toast(T("Foto lista en el Editor","Photo ready in the Editor"))};
  const shoot=()=>{if(countId)return;if(!timer)return take();let left=timer;const tell=()=>toast(T("Foto en ","Photo in ")+left+"…");tell();countId=setInterval(()=>{if(--left>0)return tell();clearInterval(countId);countId=0;take()},1000)};
  const rb=BIC("record",T("Grabar","Record"),()=>{
    if(rec&&rec.state==="recording"){rec.stop();return}
    if(!st||!window.MediaRecorder)return toast(T("No se puede grabar aquí","Recording unavailable"));
    const parts=[];rec=new MediaRecorder(st);rec.ondataavailable=e=>parts.push(e.data);
    rec.onstop=()=>{const type=rec.mimeType||"video/webm",u=URL.createObjectURL(new Blob(parts,{type}));download(u,"alianza."+(type.includes("mp4")?"mp4":"webm"));setTimeout(()=>URL.revokeObjectURL(u),5000);rb.innerHTML=icon("record")+"<span>"+T("Grabar","Record")+"</span>"};
    rec.start();rb.innerHTML=icon("stop")+"<span>"+T("Parar","Stop")+"</span>"});
  const tb=B(T("Temporizador","Timer"),()=>{timer=timer===0?3:timer===3?10:0;tb.textContent=T("Temporizador","Timer")+(timer?": "+timer+"s":"")});
  const gb=B(T("Cuadrícula","Grid"),()=>{grid=!grid;gb.setAttribute("aria-pressed",grid);paint()});
  const mb=B(T("Espejo","Mirror"),()=>{mirror=!mirror;mb.setAttribute("aria-pressed",mirror);paint()});
  const caps=()=>{try{return st&&st.getVideoTracks()[0].getCapabilities?st.getVideoTracks()[0].getCapabilities():{}}catch(e){return{}}};
  const torch=B(T("Linterna","Torch"),async()=>{const tr=st&&st.getVideoTracks()[0];if(!tr)return;const c=caps();if(!c.torch)return toast(T("Esta cámara no permite linterna","This camera has no torch"));const on=!tr.getSettings().torch;try{await tr.applyConstraints({advanced:[{torch:on}]});torch.setAttribute("aria-pressed",on)}catch(e){toast(T("No se pudo activar la linterna","Torch unavailable"))}});
  const focus=B(T("Enfoque","Focus"),async()=>{const tr=st&&st.getVideoTracks()[0];if(!tr)return;const c=caps();if(!c.focusMode)return toast(T("Esta cámara no permite cambiar el enfoque","Focus control unavailable"));const modes=c.focusMode,cur=tr.getSettings().focusMode||modes[0],next=modes[(modes.indexOf(cur)+1)%modes.length];try{await tr.applyConstraints({advanced:[{focusMode:next}]});focus.textContent=T("Enfoque","Focus")+": "+next}catch(e){toast(T("No se pudo cambiar el enfoque","Focus unavailable"))}});
  const auto=B(T("Auto","Auto"),async()=>{const tr=st&&st.getVideoTracks()[0];if(!tr)return;const c=caps(),adv={};["focusMode","exposureMode","whiteBalanceMode"].forEach(k=>{if(c[k]&&c[k].includes("continuous"))adv[k]="continuous"});if(!Object.keys(adv).length)return toast(T("Ajustes automáticos no disponibles","Automatic controls unavailable"));try{await tr.applyConstraints({advanced:[adv]});toast(T("Ajustes automáticos activados","Automatic controls on"))}catch(e){toast(T("No se pudieron aplicar los ajustes","Could not apply controls"))}});
  mb.setAttribute("aria-pressed",mirror);gb.setAttribute("aria-pressed",grid);
  v.append(wrap,row(BIC("camera",T("Foto","Photo"),shoot,"pri"),rb,BI("switch",()=>{face=face==="user"?"environment":"user";start()}),BIC("sliders",T("Editar foto","Edit photo"),()=>go("editor"))),
  more(T("Más herramientas de cámara","More camera tools"),
    row(gb,tb,mb,B(T("Guardar foto","Save photo"),()=>{lastShot?download(lastShot,"alianza.jpg"):toast(T("Toma una foto primero","Take a photo first"))})),
    row(torch,focus,auto)),
  note(T("La cámara frontal inicia reflejada. El video se graba sin audio.","The front camera starts mirrored. Video is recorded without audio.")));
  paint();start();
};

/* --- Editor --- */
VIEWS.editor=v=>{
  const c=h("canvas",{className:"pic",width:640,height:640}),x=c.getContext("2d"),img=new Image();
  const f={brightness:100,contrast:100,saturate:100,"hue-rotate":0,grayscale:0,sepia:0};let square=false,rot=0;
  function draw(){if(!img.naturalWidth)return;let w=img.naturalWidth,ht=img.naturalHeight,sx=0,sy=0;if(square){const s=Math.min(w,ht);sx=(w-s)/2;sy=(ht-s)/2;w=ht=s}
    const k=Math.min(1,1280/Math.max(w,ht)),dw=w*k,dh=ht*k,swap=rot%180!==0;
    c.width=swap?dh:dw;c.height=swap?dw:dh;x.clearRect(0,0,c.width,c.height);
    x.filter=Object.entries(f).map(([n,val])=>n+"("+val+(n==="hue-rotate"?"deg":"%")+")").join(" ");
    x.save();x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);x.drawImage(img,sx,sy,w,ht,-dw/2,-dh/2,dw,dh);x.restore()}
  let imgUrl=null;img.onload=()=>{draw();if(imgUrl){URL.revokeObjectURL(imgUrl);imgUrl=null}};onLeave(()=>imgUrl&&URL.revokeObjectURL(imgUrl));if(lastShot)img.src=lastShot;
  v.append(filePick(T("Elegir foto","Choose photo"),"image/*",file=>{imgUrl&&URL.revokeObjectURL(imgUrl);imgUrl=URL.createObjectURL(file);img.src=imgUrl}),c);
  [["brightness",T("Brillo","Brightness"),200],["contrast",T("Contraste","Contrast"),200],["saturate",T("Color","Saturation"),200],["hue-rotate",T("Tono","Hue"),360],["grayscale",T("Blanco y negro","Black & white"),100],["sepia",T("Sepia","Sepia"),100]].forEach(([k,l,max])=>v.append(h("label",{},l,h("input",{type:"range",min:0,max,value:f[k],oninput:e=>{f[k]=+e.target.value;draw()}}))));
  v.append(row(B(T("Cuadrado","Square"),()=>{square=!square;draw()}),B(T("Girar 90°","Rotate 90°"),()=>{rot=(rot+90)%360;draw()}),B(T("Descargar","Download"),()=>{if(img.naturalWidth)download(c.toDataURL("image/jpeg",.92),"alianza.jpg")},"pri"),B(T("Usar de avatar","Use as avatar"),()=>{if(!img.naturalWidth)return;const a=h("canvas",{width:240,height:240}),s=Math.min(c.width,c.height);a.getContext("2d").drawImage(c,(c.width-s)/2,(c.height-s)/2,s,s,0,0,240,240);S.ava.img=a.toDataURL("image/jpeg",.85);save();toast(T("Avatar cambiado","Avatar updated"))})));
};

/* --- Música --- */
VIEWS.music=v=>{
  mountPlayer(v);
  const q=h("input",{type:"text",placeholder:T("Pega enlace de audio o YouTube","Paste audio or YouTube link"),maxLength:300}),box=h("div");
  const ytId=u=>{const m=/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/.exec(u||"");return m&&m[1]};
  const show=()=>{box.textContent="";const u=q.value.trim();if(!u)return;const id=ytId(u);
    if(id)box.append(h("iframe",{className:"embed",title:"YouTube",src:"https://www.youtube-nocookie.com/embed/"+id,allowfullscreen:true,referrerPolicy:"strict-origin-when-cross-origin",sandbox:"allow-scripts allow-same-origin allow-presentation",allow:"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"}));
    else box.append(h("audio",{controls:true,src:u}))};
  let t=0,n=0;const seq=[262,330,392,494,440,392,330,294,349,440,523,440,392,330,294,247];
  const b=BIC("sparkle",T("Melodía holográfica","Holo melody"),()=>{if(t){clearInterval(t);t=0;b.setAttribute("aria-pressed",false);return}if(!S.snd)return toast(T("Activa el sonido arriba","Turn sound on above"));b.setAttribute("aria-pressed",true);t=setInterval(()=>{tone(seq[n%16],.9,.1);if(n%4===0)tone(seq[n%16]/2,1.6,.08);n++},380)});
  onLeave(()=>clearInterval(t));
  v.append(more(T("YouTube, enlaces y melodía holográfica","YouTube, links and holo melody"),row(q,B(T("Reproducir","Play"),show)),box,b));
};

