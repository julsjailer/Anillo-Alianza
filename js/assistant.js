"use strict";
import {MODELS, avatar} from "./avatar.js";
import {VIEWS, cur, go, onLeave} from "./router.js";
import {S, T, save} from "./state.js";
import {$, BI, chime, h, note, row, toast, waLink} from "./ui.js";
import {day} from "./views/sensors.js";
/* ===== Calculadora segura (sin eval) ===== */
function calc(src){
  const s=src.replace(/\s+/g,"").replace(/,/g,".").replace(/[x×]/g,"*").replace(/÷/g,"/");let i=0;
  const num=()=>{if(s[i]==="-"){i++;return -num()}if(s[i]==="("){i++;const v=add();if(s[i++]!==")")throw 0;return v}const m=/^\d+(\.\d+)?/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return +m[0]};
  const pow=()=>{const v=num();if(s[i]==="^"){i++;return v**pow()}return v};
  const mul=()=>{let v=pow();while(s[i]==="*"||s[i]==="/"){const op=s[i++],w=pow();v=op==="*"?v*w:v/w}return v};
  const add=()=>{let v=mul();while(s[i]==="+"||s[i]==="-"){const op=s[i++],w=mul();v=op==="+"?v+w:v-w}return v};
  const v=add();if(i!==s.length||!isFinite(v))throw 0;return Math.round(v*1e8)/1e8;
}

/* --- Asistente: solo obedece si dices "por favor" --- */
let log=[];
export const clearLog=()=>{log=[]};
export function say(text){
  log.push([0,text]);if(cur==="assistant")paintLog();
  if(S.snd&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(text);u.lang=T("es-ES","en-US");u.onstart=()=>$("ava")&&$("ava").classList.add("talk");u.onend=()=>$("ava")&&$("ava").classList.remove("talk");speechSynthesis.cancel();speechSynthesis.speak(u)}
}
function paintLog(){const l=$("log");if(!l)return;l.textContent="";log.slice(-12).forEach(([me,t])=>l.append(h("div",{className:"bub"+(me?" me":""),textContent:t})));l.lastChild&&l.lastChild.scrollIntoView({block:"nearest"})}
const INTENTS=[[/miracul[ií]zame|miraculize/,"perfect"],[/akuma|alerta|alert/,"alert"],[/llama|call|tel[eé]fono|phone/,"call"],[/mapa|map|navega|ll[eé]vame|gps|direcci/,"nav"],[/compra|shop|carrito|lista/,"shop"],[/paso|step/,"steps"],[/video|tele|\btv\b/,"video"],[/c[aá]mara|camera|foto|photo/,"camera"],[/medit|calm|respira|breath/,"meditate"],[/m[uú]sica|music|canci|song/,"music"],[/edit/,"editor"],[/calendario|calendar|agenda|cita/,"agenda"],[/ajuste|setting|anillo|ring/,"settings"]];
/* palabra de activación: tolera cómo la oye el reconocedor ("Alliance" suele salir como aliens, alians, aliance…) */
export const WAKE=/\b(alianza|alianzas|aliansa|alliance|aliance|alience|allians?|alians?|aliens?|alianc[ea]s?|allianz|aliança|a\s?l{1,2}[aeo]\s?[iyj]{1,2}\s?[aeo]?n(?:[csz]e?s?|es?))\b/gi;
/* ===== contactos por voz: mensajes de WhatsApp y llamadas ===== */
let pendingCall=null;
const flat=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
/* Chrome solo abre apps externas tras un toque: se intenta solo y, además, queda un botón grande para tocar */
let action=null;
function showAction(){const b=$("act");if(!b)return;b.hidden=!action;if(action)b.textContent=action.label}
function goTo(url,label){action={label,url};showAction();setTimeout(()=>{location.href=url},1100)}
const waUrl=(tel,msg)=>waLink(tel,msg);
function findContact(rest){
  const R=flat(rest);let best=null;
  S.contacts.forEach(k=>{const full=flat(k.n),first=full.split(/\s+/)[0];
    [full,first].forEach(al=>{if(al&&R.startsWith(al)&&!/[a-z0-9]/.test(R.charAt(al.length)||" ")&&(!best||al.length>best.len))best={k,len:al.length}})});
  return best&&{k:best.k,rest:rest.slice(best.len)};
}
const SEND=/^\s*(?:por favor\s+)?(?:escr[ií]be(?:le)?|m[aá]nda(?:le)?|env[ií]a(?:le)?|d[ií]le|send|text|message|whatsapp)\s+(?:(?:un\s+)?(?:mensaje|whatsapp|message)\s+)?(?:a\s+|to\s+)?(.+)$/i;
const CALL=/^\s*(?:por favor\s+)?(?:llama|llamar|ll[aá]male|call)\s+(?:a\s+|to\s+)?(.+)$/i;
const WAY_WA=/whats/,WAY_N=/\b(normal|com[uú]n|tel[eé]fono|regular|phone|celular)\b/;
function callWA(k){say(T("Abriendo WhatsApp con ","Opening WhatsApp with ")+k.n+T(". Toca el teléfono del chat para llamar.",". Tap the phone icon in the chat to call."));goTo(waUrl(k.tel),T("Abrir WhatsApp con ","Open WhatsApp with ")+k.n)}
function callN(k){say(T("Llamando a ","Calling ")+k.n+".");goTo("tel:+"+k.tel,T("Llamar a ","Call ")+k.n)}
function contactCommand(text,c){
  const raw=text.replace(WAKE," ").replace(/\s+/g," ").trim();
  if(pendingCall){const k=pendingCall;pendingCall=null;if(WAY_WA.test(c)){callWA(k);return true}if(WAY_N.test(c)){callN(k);return true}}
  let m=SEND.exec(raw);
  if(m){const f=findContact(m[1]);
    if(f){const msg=f.rest.replace(/^[\s:,.\-]+/,"").replace(/^(?:que|diciendo|saying|that)\s+/i,"").trim();
      say(T("Abriendo el chat con ","Opening the chat with ")+f.k.n+T(msg?". Solo falta enviar.":". Escribe tu mensaje.",msg?". Just hit send.":". Type your message."));goTo(waUrl(f.k.tel,msg),T("Abrir chat con ","Open chat with ")+f.k.n);return true}
    say(T("No encontré ese contacto. Añádelo en Llamada.","I couldn't find that contact. Add it in Call."));return true}
  m=CALL.exec(raw);
  if(m){let nm=m[1],way=WAY_WA.test(flat(nm))?"wa":WAY_N.test(flat(nm))?"n":"";
    nm=nm.replace(/\b(?:por|v[ií]a|con|by|via|on|en|de|normal)?\s*(?:whatsapp|normal|com[uú]n|tel[eé]fono|regular|phone|celular)\b/gi," ").trim();
    const f=findContact(nm);
    if(f){if(way==="wa")callWA(f.k);else if(way==="n")callN(f.k);else{pendingCall=f.k;say(T("¿Llamada normal o por WhatsApp a ","Normal call or WhatsApp call to ")+f.k.n+T("? Di «Alianza, normal» o «Alianza, WhatsApp».","? Say “Alliance, normal” or “Alliance, WhatsApp”."))}return true}}
  return false;
}
export function command(text){
  text=text.trim();if(!text)return;log.push([1,text]);paintLog();
  const q=text.toLowerCase();
  const c=q.replace(WAKE," ").replace(/por favor|please|[,¿?¡!]/g," ").replace(/^[\s,]+|[\s,.]+$/g,"");
  if(contactCommand(text,c))return;
  const math=c.replace(/cu[aá]nto es|calcula|what is|what's|calculate/g,"").replace(/\bpor\b|\btimes\b/g,"*").replace(/\bm[aá]s\b|\bplus\b/g,"+").replace(/\bmenos\b|\bminus\b/g,"-").replace(/\bentre\b|dividido|divided by/g,"/").trim();
  if(/\d/.test(math)&&/^[\d\s.,()+\-*/^x×÷]+$/.test(math)){try{return say(T("El resultado es ","The result is ")+calc(math))}catch(e){return say(T("No pude resolver esa operación.","I couldn't solve that."))}}
  if(/hora|time/.test(c))return say(new Date().toLocaleTimeString(T("es","en"),{hour:"2-digit",minute:"2-digit"}));
  if(/fecha|qu[eé] d[ií]a|date|today/.test(c))return say(new Date().toLocaleDateString(T("es","en"),{weekday:"long",day:"numeric",month:"long",year:"numeric"}));
  if(/qui[eé]n eres|who are you/.test(c))return say(T("Soy ","I am ")+MODELS[S.ava.m]+T(", tu asistente Alianza.",", your Alliance assistant."));
  if(/hola|hello|\bhi\b/.test(c))return say(T("Hola","Hello")+(S.name?", "+S.name:"")+".");
  const tm=/(?:temporizador|cron[oó]metro|timer)\D*(\d+)\s*(seg|min|sec)?/.exec(c);
  if(tm){const n=Math.min(180,+tm[1]),sec=/^(seg|sec)/.test(tm[2]||"min"),ms=n*(sec?1e3:6e4);setTimeout(()=>{chime();say(T("¡Tiempo!","Time's up!"));toast(T("¡Tiempo!","Time's up!"))},ms);return say(T("Temporizador de ","Timer set for ")+n+(sec?T(" segundos"," seconds"):T(" minutos"," minutes"))+T(". Suena solo con la app abierta.",". It rings only while the app is open."))}
  if(/dorado|gold/.test(c)||/plateado|silver/.test(c)){S.gold=/dorado|gold/.test(c);save();document.body.classList.toggle("gold",S.gold);return say(T("Hecho.","Done."))}
  if(/\b(inicio|home|men[uú])\b/.test(c)){say(T("Enseguida.","Right away."));return void setTimeout(()=>go("home"),600)}
  if(/apaga|apagar|power off|shut/.test(c)){say(T("Hasta luego.","Goodbye."));return void setTimeout(powerOff,1200)}
  const hit=INTENTS.find(x=>x[0].test(c));
  if(hit){say(T("Enseguida.","Right away."));setTimeout(()=>{if(cur==="assistant")go(hit[1])},700);return}
  say(T("Aún no sé responder eso. Prueba: la hora, una cuenta, «temporizador 5 minutos» o «abre la cámara».","I can't answer that yet. Try the time, a sum, “timer 5 minutes” or “open the camera”."));
}
VIEWS.assistant=v=>{
  const inp=h("input",{type:"text",placeholder:T("Alianza, ¿cuánto es 8 por 7?","Alliance, what is 8 times 7?"),onkeydown:e=>{if(e.key==="Enter")send()}});
  const send=()=>{command(inp.value);inp.value=""};
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let rec;
  const mic=SR?BI("mic",()=>{if(rec)rec.abort();rec=new SR();rec.lang=T("es-ES","en-US");rec.onresult=e=>command(e.results[0][0].transcript);rec.onerror=()=>toast(T("No pude usar el micrófono","Microphone unavailable"));rec.start();toast(T("Escuchando…","Listening…"))}):null;
  onLeave(()=>{rec&&rec.abort();window.speechSynthesis&&speechSynthesis.cancel()});
  v.append(avatar(),h("div",{id:"log","aria-live":"polite"}),row(inp,mic,BI("send",send,"pri"),BI("close",()=>{log=[];paintLog()})),h("button",{id:"act",type:"button",className:"pri",hidden:!action,textContent:action?action.label:"",onclick:()=>{if(action)location.href=action.url}}),h("p",{id:"heard",className:"note",textContent:lastHeard?T("Escuché: «","Heard: “")+lastHeard+T("»","”"):""}),note(T("Comandos: hora, fecha, cuentas y abrir cualquier modo. Di «Alianza» o «Alliance» para activarme.","Commands: time, date, sums, and opening any mode. Say “Alianza” or “Alliance” to activate me.")));
  paintLog();
};

/* última frase que oyó el micrófono de la barra: ayuda a ver cómo transcribe tu pronunciación */
let lastHeard="";
function heard(s){lastHeard=s.slice(0,80);const e=$("heard");if(e)e.textContent=T("Escuché: «","Heard: “")+lastHeard+T("»","”")}
/* ===== Activación por voz desde el botón principal ===== */
let wake=null,wakeActive=false,wakeTimer=0,wakeFailures=0;
export function setWake(on){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,b=$("bWake");
  if(!b)return;

  /* El estado solo cambia por una pulsación explícita o por un error fatal. */
  if(!on){
    wakeActive=false;
    if(wakeTimer){clearTimeout(wakeTimer);wakeTimer=0}
    const current=wake;wake=null;
    if(current){current.onend=null;current.onerror=null;try{current.abort()}catch(e){}}
    b.setAttribute("aria-pressed","false");
    return;
  }

  if(wakeActive)return;
  if(!SR){
    b.setAttribute("aria-pressed","false");
    toast(T("Este navegador no reconoce voz. Prueba Chrome y abre la app mediante HTTPS.","This browser has no speech recognition. Try Chrome over HTTPS."));
    return;
  }

  wakeActive=true;
  wakeFailures=0;
  b.setAttribute("aria-pressed","true");

  const stopForPermission=(message)=>{
    wakeActive=false;
    if(wakeTimer){clearTimeout(wakeTimer);wakeTimer=0}
    const current=wake;wake=null;
    if(current){current.onend=null;current.onerror=null;try{current.abort()}catch(e){}}
    b.setAttribute("aria-pressed","false");
    toast(message);
  };

  const scheduleRestart=()=>{
    if(!wakeActive||wakeTimer)return;
    const delay=Math.min(3500,700+Math.max(0,wakeFailures-1)*500);
    wakeTimer=setTimeout(()=>{
      wakeTimer=0;
      startListening();
    },delay);
  };

  const startListening=()=>{
    if(!wakeActive||wake)return;
    const r=new SR();
    wake=r;
    r.lang=T("es-ES","en-US");
    r.continuous=true;
    r.interimResults=false;
    r.maxAlternatives=8;
    try{if(window.SpeechRecognitionPhrase&&"phrases"in r)r.phrases=["Alianza","Alliance","Alayans"].map(x=>new SpeechRecognitionPhrase(x,5))}catch(e){}

    r.onresult=e=>{
      if(!wakeActive||wake!==r)return;
      const result=e.results&&e.results[e.results.length-1];
      heard((result&&result[0]&&result[0].transcript)||"");
      let transcript="";
      for(let i=0;result&&i<result.length;i++){const t=result[i].transcript||"";WAKE.lastIndex=0;if(WAKE.test(t)){transcript=t;break}}
      if(!transcript)return;
      chime();
      if(cur!=="assistant")go("assistant");
      command(transcript);
    };

    r.onerror=e=>{
      if(wake!==r)return;
      if(e.error==="not-allowed"||e.error==="service-not-allowed"){
        stopForPermission(T("Permite el acceso al micrófono para Alianza en los ajustes del navegador.","Allow microphone access for Alliance in your browser settings."));
      }else if(e.error==="audio-capture"){
        wakeFailures++;
        toast(T("Se perdió el acceso al micrófono. Intentaré reconectarlo.","Microphone access was lost. I'll try to reconnect."));
      }else if(e.error!=="no-speech"&&e.error!=="aborted"){
        wakeFailures++;
      }
    };

    r.onend=()=>{
      if(wake!==r)return;
      wake=null;
      if(wakeActive){
        wakeFailures++;
        scheduleRestart();
      }
    };

    try{
      r.start();
      wakeFailures=0;
    }catch(error){
      if(wake===r)wake=null;
      wakeFailures++;
      scheduleRestart();
    }
  };

  startListening();
  toast(T("Micrófono activado. Di «Alianza» para hablar. Toca de nuevo para apagarlo.","Microphone enabled. Say “Alliance” to speak. Tap again to turn it off."));
}
