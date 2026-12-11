"use strict";
import {S} from "./state.js";
import {$} from "./ui.js";
/* ===== Anillo 3D (WebGL propio, sin librerías) ===== */
export const R3D=(()=>{
  const cv=document.createElement("canvas");
  const gl=cv.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl)return null;
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o};
  const pr=gl.createProgram();
  const shV=sh(gl.VERTEX_SHADER,"attribute vec3 p,n;uniform mat3 R;uniform float asp;varying vec3 N,P;void main(){vec3 q=R*p;N=R*n;P=q;float w=4.6-q.z;gl_Position=vec4(q.x*3.0/asp,q.y*3.0,-q.z*.9,w);}");gl.attachShader(pr,shV);
  const shF=sh(gl.FRAGMENT_SHADER,"precision mediump float;varying vec3 N,P;uniform vec3 col;uniform float glow;void main(){vec3 n=normalize(N),v=normalize(vec3(0,0,4.6)-P),r=reflect(-v,n);float band=smoothstep(-.1,.9,r.y)+.55*pow(max(0.,sin(r.x*5.+1.)),6.)+.25*smoothstep(.2,.0,abs(r.y+.35));float s=pow(max(dot(r,normalize(vec3(.5,.7,.8))),0.),40.);float rim=pow(1.-max(dot(n,v),0.),3.);vec3 c=col*(.16+.78*band)+vec3(s)+vec3(.3,.85,1.)*rim*.65;gl_FragColor=vec4(mix(c,col*(1.1+.4*rim)+vec3(s),glow),1.);}");gl.attachShader(pr,shF);
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)||!gl.getShaderParameter(shV,gl.COMPILE_STATUS)||!gl.getShaderParameter(shF,gl.COMPILE_STATUS))return null;gl.useProgram(pr);
  const P=gl.getAttribLocation(pr,"p"),Nl=gl.getAttribLocation(pr,"n"),uR=gl.getUniformLocation(pr,"R"),uA=gl.getUniformLocation(pr,"asp"),uC=gl.getUniformLocation(pr,"col"),uG=gl.getUniformLocation(pr,"glow");
  function mesh(nu,nv,f){const V=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)V.push(...f(i/nu*2*Math.PI,j/nv*2*Math.PI));
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,b,b+1,a+1)}
    const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);return{vb,ib,n:I.length}}
  /* aro: eje vertical, sección ancha de cantos redondeados */
  const sq=(c,e)=>Math.sign(c)*Math.pow(Math.abs(c),e);
  const band=mesh(64,28,(u,v)=>{const x=sq(Math.cos(v),.5),y=sq(Math.sin(v),.5),r=1+.15*x;let nx=sq(Math.cos(v),1.5)/.15,ny=sq(Math.sin(v),1.5)/.34;const l=Math.hypot(nx,ny);nx/=l;ny/=l;
    return[r*Math.sin(u),.34*y,r*Math.cos(u),nx*Math.sin(u),ny,nx*Math.cos(u)]});
  const blob=(cx,cy,cz,a,b,c)=>mesh(24,24,(u,v)=>{const w=v/2-Math.PI/2,x=Math.cos(w)*Math.sin(u),y=Math.sin(w),z=Math.cos(w)*Math.cos(u);const nx=x/a,ny=y/b,nz=z/c,l=Math.hypot(nx,ny,nz);return[cx+a*x,cy+b*y,cz+c*z,nx/l,ny/l,nz/l]});
  const base=blob(0,0,1.14,.27,.23,.08),lens=blob(0,0,1.21,.12,.12,.07),key=blob(Math.sin(.75)*1.14,0,Math.cos(.75)*1.14,.1,.1,.1);
  function draw(m,col,glow){gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.vertexAttribPointer(P,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(Nl,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.uniform3fv(uC,col);gl.uniform1f(uG,glow);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
  gl.enableVertexAttribArray(P);gl.enableVertexAttribArray(Nl);gl.enable(gl.DEPTH_TEST);
  const o={yaw:Math.PI,pitch:1.5708,drag:false,power:0};
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let last=0;
  function frame(t){
    requestAnimationFrame(frame);
    if(!o.drag&&t-last<33)return; /* 30 FPS salvo al arrastrar */
    last=t;
    const box=cv.parentNode;if(!box||!box.clientWidth||document.hidden)return;
    const d=box.id==="dockBtn"?1:Math.min(1.5,devicePixelRatio||1),w=cv.clientWidth*d|0,ht=cv.clientHeight*d|0;
    if(cv.width!==w||cv.height!==ht){cv.width=w;cv.height=ht}
    gl.viewport(0,0,w,ht);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(!o.drag){o.yaw+=(((calm?Math.PI:Math.PI+Math.sin(t/1400)*.55))-o.yaw)*.04;o.pitch+=(1.5708-o.pitch)*.04}
    const cy=Math.cos(o.yaw),sy=Math.sin(o.yaw),cx=Math.cos(o.pitch),sx=Math.sin(o.pitch);
    /* R = giro X (inclinación) * giro Y, en orden por columnas */
    gl.uniformMatrix3fv(uR,false,[cy,sx*sy,-cx*sy, 0,cx,sx, sy,-sx*cy,cx*cy]);
    gl.uniform1f(uA,w/ht);
    const metal=S.gold?[1,.78,.36]:[.8,.83,.92];
    draw(band,metal,0);draw(base,metal.map(c=>c*.55),0);draw(key,metal,0);
    draw(lens,[.35+.5*o.power,.9,1],.75+.25*o.power);
  }
  requestAnimationFrame(frame);
  o.cv=cv;return o;
})();
export function mountRing(where){if(!R3D)return;where.append(R3D.cv);where.classList.add("gl")}
/* ===== Holograma: se inclina con el teléfono o el puntero ===== */
export const tilt=(x,y)=>{const m=$("holo").style;m.setProperty("--ry",(Math.max(-1,Math.min(1,x))*4).toFixed(2)+"deg");m.setProperty("--rx",(Math.max(-1,Math.min(1,y))*-3).toFixed(2)+"deg")};
if(!matchMedia("(prefers-reduced-motion:reduce)").matches){
  addEventListener("pointermove",e=>{if(e.pointerType==="mouse")tilt(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)});
  addEventListener("deviceorientation",e=>{if(e.gamma!=null&&!/INPUT|SELECT/.test(document.activeElement.tagName))tilt(e.gamma/30,(e.beta-45)/30)});
}

