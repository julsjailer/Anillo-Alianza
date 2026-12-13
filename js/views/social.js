"use strict";
import {VIEWS, go} from "../router.js";
import {S, T, save} from "../state.js";
import {$, B, BI, beep, h, icon, more, note, row, toast, tone, wa} from "../ui.js";
import {day} from "./sensors.js";
/* --- Alerta akuma (simulación) --- */
let akumaT=0;
export const cancelAkuma=()=>clearTimeout(akumaT);
function akuma(){
  clearTimeout(akumaT);if($("alert"))return;
  const places=["Torre Eiffel","Louvre","Trocadéro","Pont des Arts","Notre-Dame","Montmartre"],p=places[Math.random()*places.length|0];
  const o=h("div",{id:"alert",role:"alertdialog"});
  const close=()=>o.remove();
  o.append(h("div",{},h("div",{className:"big",innerHTML:icon("alert")}),h("h2",{textContent:T("¡ALERTA AKUMA!","AKUMA ALERT!")}),h("p",{textContent:T("Villano akumatizado cerca de ","Akumatized villain near ")+p+T(". Busca refugio.",". Take shelter.")}),note(T("Simulación de juego","Game simulation")),
    B(T("Avisar que estoy a salvo","Tell a friend I'm safe"),()=>{close();wa("",T("🦋 (Juego) Alerta akuma cerca de ","🦋 (Game) Akuma alert near ")+p+T(". ¡Estoy a salvo!",". I'm safe!"))},"pri"),B(T("Cerrar","Close"),close)));
  document.body.append(o);navigator.vibrate&&navigator.vibrate([300,120,300]);[0,.35,.7].forEach(d=>{tone(740,.2,.2,d);tone(520,.2,.2,d+.17)});
}
VIEWS.alert=v=>{v.append(h("div",{className:"big",innerHTML:icon("alert")}),h("p",{className:"center",textContent:T("Sin villanos activos.","No active villains.")}),
  row(B(T("Simular ahora","Simulate now"),akuma,"pri"),B(T("Alerta sorpresa","Surprise alert"),()=>{clearTimeout(akumaT);akumaT=setTimeout(akuma,10000+Math.random()*50000);toast(T("Llegará en menos de 1 minuto","Arrives within 1 minute"))})),
  note(T("Es un juego: no detecta peligros reales. La sorpresa solo suena con la app abierta.","This is a game: it detects no real danger. The surprise only fires while the app is open.")))};

/* --- Llamada --- */
VIEWS.call=v=>{
  const q=h("input",{type:"text",placeholder:T("Buscar contacto","Search contact")}),list=h("div",{className:"list"});
  let openI=-1;
  const dictate=inp=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast(T("Este navegador no dicta por voz","This browser can't dictate"));
    const r=new SR();r.lang=T("es-ES","en-US");r.onresult=e=>{inp.value=e.results[0][0].transcript.slice(0,500)};r.onerror=()=>toast(T("No pude escuchar","Couldn't listen"));r.start();toast(T("Habla ahora…","Speak now…"))};
  const paint=()=>{list.textContent="";const t=q.value.trim().toLowerCase();
    S.contacts.forEach((c,i)=>{if(t&&!c.n.toLowerCase().includes(t))return;const on=openI===i;
      list.append(h("div",{className:"item"},h("button",{type:"button",className:"cname","aria-expanded":on,textContent:c.n,onclick:()=>{beep();openI=on?-1:i;paint()}}),BI("close",()=>{if(confirm(T("¿Borrar a ","Delete ")+c.n+"?")){S.contacts.splice(i,1);save();openI=-1;paint()}})));
      if(on){const msg=h("input",{type:"text",maxLength:500,placeholder:T("Mensaje para ","Message for ")+c.n});
        list.append(h("div",{className:"cact"},
          B(T("Llamada normal","Normal call"),()=>{location.href="tel:+"+c.tel}),
          B(T("Llamada por WhatsApp","WhatsApp call"),()=>{toast(T("Se abre el chat: toca el teléfono de WhatsApp","Chat opens: tap WhatsApp's phone icon"));wa(c.tel)}),
          row(msg,BI("mic",()=>dictate(msg)),BI("send",()=>{wa(c.tel,msg.value.trim())},"pri"))))}});
    if(!list.children.length)list.append(note(T("No hay contactos que coincidan.","No matching contacts.")))};
  q.oninput=paint;
  const n=h("input",{type:"text",placeholder:T("Nombre","Name"),maxLength:20}),t=h("input",{type:"tel",placeholder:"+58 412 1234567",maxLength:22});
  const CP="contacts" in navigator&&"ContactsManager" in window;
  const norm=raw=>{raw=String(raw||"").trim();let d=raw.replace(/\D/g,"");if(!d)return"";if(raw.startsWith("+"))return d;if(d.startsWith("00"))return d.slice(2);
    if(d.startsWith(S.cc)&&d.length>=S.cc.length+9)return d;return S.cc+d.replace(/^0+/,"")};
  const importar=async()=>{try{const sel=await navigator.contacts.select(["name","tel"],{multiple:true});let n=0,bad=0;
    sel.forEach(c=>{const nm=String((c.name&&c.name[0])||"").trim().slice(0,20);const tel=norm(c.tel&&c.tel[0]);
      if(!nm||!/^[1-9]\d{7,14}$/.test(tel)){bad++;return}if(S.contacts.length>=300||S.contacts.some(x=>x.tel===tel))return;S.contacts.push({n:nm,tel});n++});
    save();paint();toast(T("Contactos añadidos: ","Contacts added: ")+n+(bad?T(" · sin número válido: "," · invalid number: ")+bad:""))}catch(e){if(e&&e.name!=="AbortError")toast(T("No pude abrir tus contactos","Couldn't open your contacts"))}};
  const cc=h("input",{type:"tel",maxLength:3,value:S.cc,"aria-label":T("Código de país","Country code"),oninput:e=>{const v=e.target.value.replace(/\D/g,"");if(v){S.cc=v;save()}}});
  const imp=CP?B(T("Importar de mis contactos","Import from my contacts"),importar,"pri"):note(T("Tu navegador no permite elegir contactos. Usa Chrome en Android.","Your browser can't pick contacts. Use Chrome on Android."));
  v.append(imp,more(T("Código de país para números locales","Country code for local numbers"),h("label",{},T("Se añade a números sin «+» (ej. 58 = Venezuela)","Added to numbers without “+” (e.g. 58 = Venezuela)"),cc)));
  v.append(q,list,n,t,BI("plus",()=>{const tel=t.value.trim().replace(/^00/,"").replace(/[\s()+.-]/g,"");if(!n.value.trim()||!/^[1-9]\d{7,14}$/.test(tel))return toast(T("Pon un nombre y el número con código de país","Enter a name and number with country code"));S.contacts.push({n:n.value.trim(),tel});save();n.value="";t.value="";paint()},"pri"),
  note(T("El icono de chat abre WhatsApp (ahí está la videollamada). Los números se guardan solo en este teléfono.","The chat icon opens WhatsApp (video call is there). Numbers stay on this phone only.")));
  paint();
};

/* --- Compra --- */
VIEWS.shop=v=>{
  const inp=h("input",{type:"text",placeholder:T("Artículo","Item"),maxLength:40,onkeydown:e=>{if(e.key==="Enter")add()}});
  const add=()=>{if(!inp.value.trim())return;S.shop.push({t:inp.value.trim(),q:1,d:0});save();go("shop")};
  v.append(row(inp,BI("plus",add,"pri")));
  S.shop.forEach((x,i)=>{const r=h("div",{className:"item"+(x.d?" done":"")},h("button",{type:"button",innerHTML:icon(x.d?"check":"box"),"aria-label":T("Marcar","Toggle"),onclick:()=>{x.d=x.d?0:1;save();go("shop")}}),h("span",{textContent:x.q+" × "+x.t}),BI("minus",()=>{if(--x.q<1)S.shop.splice(i,1);save();go("shop")}),BI("plus",()=>{x.q++;save();go("shop")}));v.append(r)});
  if(S.shop.length)v.append(row(B(T("Compartir cesta","Share cart"),()=>wa("",T("Mi cesta:","My cart:")+"\n"+S.shop.map(x=>(x.d?"✓ ":"• ")+x.q+" × "+x.t).join("\n")))),more(T("Más acciones","More actions"),row(B(T("Quitar marcados","Clear checked"),()=>{S.shop=S.shop.filter(x=>!x.d);save();go("shop")}),B(T("Vaciar todo","Clear all"),()=>{if(confirm(T("¿Vaciar la lista?","Clear the list?"))){S.shop=[];save();go("shop")}}))));
};

/* --- Calendario --- */
VIEWS.agenda=v=>{
  const d=h("input",{type:"date",value:day()}),t=h("input",{type:"text",placeholder:T("Evento","Event"),maxLength:60}),tm=h("input",{type:"time"});
  v.append(d,row(t,tm,BI("plus",()=>{if(!d.value||!t.value.trim())return;S.agenda.push({d:d.value,t:t.value.trim()+(tm.value?" · "+tm.value:"")});S.agenda.sort((a,b)=>a.d.localeCompare(b.d));save();go("agenda")},"pri")));
  S.agenda.forEach((a,i)=>v.append(h("div",{className:"item"+(a.d<day()?" done":"")},h("span",{textContent:a.d.split("-").reverse().join("/")+" · "+a.t}),B("✕",()=>{S.agenda.splice(i,1);save();go("agenda")}))));
};

