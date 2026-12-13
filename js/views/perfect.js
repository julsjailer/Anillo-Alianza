"use strict";
import {playTono} from "../tono.js";
import {MODELS, OUTFITS, PHOTOS, avatar} from "../avatar.js";
import {VIEWS, go} from "../router.js";
import {DEF, S, T, save, setState} from "../state.js";
import {cropPhoto} from "../crop.js";
import {applyTheme} from "../theme.js";
import {VERSION} from "../version.js";
import {$, B, beep, chime, download, filePick, h, more, note, rail, row, toast, tone} from "../ui.js";
import {counting, toggleSteps} from "./sensors.js";
/* --- Alianza Perfecta: personalizar avatar y «Miraculízame» --- */
const POW=[["Mariquita","Ladybug","#ff3b4f"],["Gato","Cat","#b3e000"],["Zorro","Fox","#ffa21a"],["Tortuga","Turtle","#62ed30"],["Abeja","Bee","#fdef00"],["Pavo real","Peacock","#0088ef"],["Mariposa","Butterfly","#c994d8"],["Ratón","Mouse","#c1c7d8"],["Buey","Ox","#0031d8"],["Tigre","Tiger","#d8067f"],["Conejo","Rabbit","#00cefa"],["Dragón","Dragon","#ed0002"],["Serpiente","Snake","#00d8c1"],["Caballo","Horse","#d88280"],["Cabra","Goat","#dad6ee"],["Mono","Monkey","#e7972a"],["Gallo","Rooster","#f48e00"],["Perro","Dog","#ed954d"],["Cerdo","Pig","#f93d8b"]];
let power=-1;
function miraculize(){
  const p=POW[power],f=h("div",{id:"fx",textContent:T("¡Miraculizado! ","Miraculized! ")+T(p[0],p[1])});f.style.setProperty("--c",p[2]);document.body.append(f);
  const holo=$("holo");holo.style.setProperty("--mc",p[2]);holo.classList.add("mir");chime();[200,300,450,700,1050].forEach((q,i)=>tone(q,.5,.1,.4+i*.12));navigator.vibrate&&navigator.vibrate([80,60,200]);setTimeout(()=>f.remove(),2700);
}
VIEWS.perfect=v=>{
  v.append(avatar());
  const pick=(items,sel,fn)=>rail(...items.map((l,i)=>{const b=B(l,()=>{fn(i);S.ava.img="";save();go("perfect")});b.setAttribute("aria-pressed",i===sel);return b}));
  v.append(pick(MODELS,S.ava.m,i=>S.ava.m=i),...(PHOTOS[S.ava.m]?[]:[pick(OUTFITS.map(o=>T(...o)),S.ava.o,i=>S.ava.o=i)]),row(h("label",{},T("Color ","Colour "),h("input",{type:"color",value:S.ava.c,onchange:e=>{S.ava.c=e.target.value;S.ava.img="";save();go("perfect")}})),filePick(T("Foto de mi galería","Photo from my gallery"),"image/*",f=>cropPhoto(f,d=>{S.ava.img=d;save();go("perfect")})),...(S.ava.img?[B(T("Quitar foto","Remove photo"),()=>{S.ava.img="";save();go("perfect")})]:[])),
    h("b",{textContent:T("Elige un poder","Pick a power")}),
    rail(...POW.map((p,i)=>{const b=h("button",{type:"button",className:"sw",title:T(p[0],p[1]),"aria-label":T(p[0],p[1]),"aria-pressed":i===power||(power<0&&S.theme===p[2]),onclick:()=>{beep();power=i;S.theme=p[2];save();applyTheme(S.theme);[...b.parentNode.children].forEach(x=>x.setAttribute("aria-pressed",x===b))}});b.style.setProperty("--c",p[2]);return b})),
    B(T("¡Alianza, Miraculízame!","Alliance, Miraculize me!"),()=>power<0?toast(T("Elige un poder primero","Pick a power first")):miraculize(),"pri"),
    B(T("Quitar transformación","Undo transformation"),()=>{$("holo").classList.remove("mir");power=-1;S.theme="";save();applyTheme("");go("perfect")}));
};

/* --- Mi anillo --- */
VIEWS.settings=v=>{
  v.append(B(T("Probar audio de desbloqueo","Test unlock sound"),playTono,"pri"));
  const g=B(S.gold?T("Anillo dorado","Gold ring"):T("Anillo plateado","Silver ring"),()=>{S.gold=!S.gold;save();document.body.classList.toggle("gold",S.gold);go("settings")});
  v.append(h("label",{},T("Tu nombre","Your name"),h("input",{type:"text",maxLength:16,value:S.name,oninput:e=>{S.name=e.target.value.trim();save()}})),g,
  more(T("Datos y copia de seguridad","Data and backup"),
  B(T("Borrar todos mis datos","Erase all my data"),()=>{if(confirm(T("¿Borrar nombre, contactos, listas y pasos?","Erase name, contacts, lists and steps?"))){setState(DEF);counting&&toggleSteps();save();location.reload()}}),
  row(B(T("Exportar datos","Export data"),()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:"application/json"}));download(u,"alianza.json");setTimeout(()=>URL.revokeObjectURL(u),3000)}),
  filePick(T("Importar datos","Import data"),"application/json",file=>{const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||typeof d!=="object")throw 0;setState(d);save();location.reload()}catch(e){toast(T("Archivo no válido","Invalid file"))}};r.readAsText(file)}))),
  note(T("Proyecto de fans, no oficial. Todo se guarda solo en este dispositivo.","Unofficial fan project. Everything is stored on this device only.")),
  note("Sistema Alianza "+VERSION+" · "+T("sin servidor, sin cuentas, sin rastreo","no server, no accounts, no tracking")));
};

