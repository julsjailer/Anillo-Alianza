"use strict";
import {VIEWS, cur, go, onLeave} from "../router.js";
import {S, T, save} from "../state.js";
import {$, B, BI, h, keepAwake, note, open, row, toast, tone, wa} from "../ui.js";
/* --- Navegación --- */
VIEWS.nav=v=>{
  const d=h("input",{type:"text",placeholder:T("¿A dónde vamos?","Where to?")});let mode="walking";
  const ms=[["walking","walk"],["driving","car"],["transit","bus"]].map(([m,i])=>{const b=BI(i,()=>{mode=m;ms.forEach(x=>x.setAttribute("aria-pressed",x===b))});b.setAttribute("aria-pressed",m===mode);return b});
  const pos=note("");
  v.append(d,row(...ms),B(T("Trazar ruta","Get route"),()=>{if(!d.value.trim())return toast(T("Escribe un destino","Type a destination"));open("https://www.google.com/maps/dir/?api=1&travelmode="+mode+"&destination="+encodeURIComponent(d.value.trim()))},"pri"),
  B(T("Compartir dónde estoy","Share my location"),()=>{if(!navigator.geolocation)return toast("GPS ✕");pos.textContent=T("Buscando…","Locating…");navigator.geolocation.getCurrentPosition(p=>{const u="https://maps.google.com/?q="+p.coords.latitude.toFixed(5)+","+p.coords.longitude.toFixed(5);pos.textContent=u;if(cur==="nav")v.append(B(T("Enviar por WhatsApp","Send on WhatsApp"),()=>wa("",T("Estoy aquí: ","I'm here: ")+u)))},()=>pos.textContent=T("No se pudo obtener la ubicación","Location unavailable"))}),pos);
};

/* --- Contador de pasos --- */
export const day=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
export let counting=false,lastStep=0,avg=9.8,above=false,got=false;
function onMotion(e){const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;got=true;const m=Math.hypot(a.x,a.y,a.z);avg=avg*.9+m*.1;const now=Date.now();
  if(!above&&m-avg>1.4&&now-lastStep>300){above=true;lastStep=now;const k=day();S.steps[k]=(S.steps[k]||0)+1;if(S.steps[k]%10===0)save();if(cur==="steps"&&$("steps"))$("steps").textContent=S.steps[k]}else if(m<avg)above=false}
export async function toggleSteps(){
  if(counting){removeEventListener("devicemotion",onMotion);counting=false;keepAwake(false);save();return}
  if(!window.DeviceMotionEvent)return toast(T("Este equipo no tiene sensor","No motion sensor"));
  if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=="granted")return;
  got=false;addEventListener("devicemotion",onMotion);counting=true;keepAwake(true);
  setTimeout(()=>{if(counting&&!got)toast(T("El sensor no responde","The sensor is not responding"))},2500);
}
VIEWS.steps=v=>{
  const goal=h("input",{type:"number",min:100,step:100,value:S.goal||6000,oninput:e=>{S.goal=Math.max(100,+e.target.value||6000);save();bar.value=Math.min(S.steps[day()]||0,S.goal);pct.textContent=Math.min(100,Math.round((S.steps[day()]||0)/S.goal*100))+"%"}});
  const bar=h("progress",{max:S.goal||6000,value:S.steps[day()]||0});bar.style.flex="1";
  const pct=h("span",{className:"note",textContent:Math.min(100,Math.round((S.steps[day()]||0)/(S.goal||6000)*100))+"%"});
  v.append(h("div",{className:"big",id:"steps",textContent:S.steps[day()]||0}),h("p",{className:"center",textContent:T("pasos hoy","steps today")}),
    row(h("label",{},T("Meta diaria","Daily goal"),goal),bar,pct),
    B(counting?T("Pausar","Pause"):T("Empezar a contar","Start counting"),async()=>{await toggleSteps();go("steps")},"pri"));
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return d}),max=Math.max(1,...days.map(d=>S.steps[day(d)]||0));
  days.forEach(d=>{const n=S.steps[day(d)]||0,bar=h("progress",{max,value:n});bar.style.flex="1";v.append(row(h("span",{className:"note",textContent:d.toLocaleDateString(T("es","en"),{weekday:"short"})}),bar,h("span",{className:"note",textContent:n})))});
  v.append(note(T("Cuenta aproximada; mantiene la pantalla encendida mientras cuenta.","Approximate; keeps the screen on while counting.")));
};

/* --- Meditación --- */
VIEWS.meditate=v=>{
  const orb=h("div",{id:"breath"}),txt=h("div",{className:"center",textContent:T("Respira conmigo","Breathe with me")});let t=0,i=0,on=false;
  const phases=[[T("Inhala","Breathe in"),1],[T("Sostén","Hold"),1],[T("Exhala","Breathe out"),.55],[T("Pausa","Rest"),.55]];
  const step=()=>{const[l,s]=phases[i%4];txt.textContent=l+" · "+(Math.floor(i/4)+1);orb.style.transform="scale("+s+")";if(i%2===0)tone(i%4?220:330,1.2,.06);i++;t=setTimeout(step,4000)};
  const b=B(T("Empezar","Start"),()=>{on=!on;clearTimeout(t);b.textContent=on?T("Terminar","Stop"):T("Empezar","Start");keepAwake(on);if(on){i=0;step()}else{orb.style.transform="";txt.textContent=T("Muy bien","Well done")}},"pri");
  onLeave(()=>{clearTimeout(t);if(on)keepAwake(false)});v.append(orb,txt,b);
};

