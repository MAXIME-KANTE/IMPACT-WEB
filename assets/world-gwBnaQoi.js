var B=Object.defineProperty;var E=(d,t,e)=>t in d?B(d,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):d[t]=e;var a=(d,t,e)=>E(d,typeof t!="symbol"?t+"":t,e);import{S as W,V as y,C as L,W as D,P as H,B as I,a as x,D as k,b as O,c as G,A as T,d as U,M as z,G as V,T as _,e as Y,f as M,g as P,h as C,i as $,j as q,k as j,l as N,m as X,R as J,n as K,o as Q}from"./three.module-CjPB1ts1.js";import{g as b}from"./index-BHJJkHq1.js";const S=50,F=4,Z=`
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aRand;

  uniform float uTime;
  uniform float uProgress;
  uniform float uBurst;
  uniform float uFromField;
  uniform float uToField;
  uniform float uScroll;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uShockOrigin;
  uniform float uShockAge;
  uniform float uShockStrength;

  varying float vBright;
  varying float vFade;
  varying float vTint;

  vec3 field(vec3 p) {
    float z = mod(p.z + uScroll + ${S.toFixed(1)} - ${F.toFixed(1)}, ${S.toFixed(1)}) - ${(S-F).toFixed(1)};
    float y = -2.3
      + sin(p.x * 0.31 + uTime * 0.55) * 0.3
      + cos(z * 0.24 + uTime * 0.42) * 0.34
      + sin((p.x + z) * 0.11 + uTime * 0.27) * 0.45;
    return vec3(p.x, y, z);
  }

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    vec3 from = uFromField > 0.5 ? field(aFrom) : aFrom;
    vec3 to = uToField > 0.5 ? field(aTo) : aTo;

    float t = clamp((uProgress - aRand.w * 0.35) / 0.65, 0.0, 1.0);
    float e = easeInOutCubic(t);
    vec3 dir = aRand.xyz * 2.0 - 1.0;
    vec3 p = mix(from, to, e) + dir * uBurst * sin(3.14159 * e);

    /* Respiration légère des particules, surtout visible sur les mots. */
    p += dir * 0.025 * sin(uTime * 1.7 + aRand.w * 31.0);

    /* Onde de choc : un anneau qui part de l'origine et s'affaiblit. */
    float fieldWeight = mix(uFromField, uToField, e);
    float d = distance(p, uShockOrigin);
    float front = uShockAge * 9.0;
    float band = exp(-pow(d - front, 2.0) / 1.4) * uShockStrength * exp(-uShockAge * 0.9);
    vec3 away = normalize(p - uShockOrigin + vec3(0.0001));
    p += mix(away * band * 0.9 + vec3(0.0, 0.0, band * 0.6), vec3(0.0, band * 1.6, 0.0), fieldWeight);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float depth = -mv.z;
    gl_PointSize = uSize * (0.55 + aRand.y * 0.9) * uPixelRatio * (1.0 + band * 0.8) / max(depth, 0.5);

    vBright = band;
    vTint = aRand.x;
    vFade = mix(1.0, clamp(1.0 - (depth - 8.0) / 40.0, 0.0, 1.0) * smoothstep(0.6, 3.0, depth), fieldWeight);
  }
`,tt=`
  uniform float uAlpha;
  varying float vBright;
  varying float vFade;
  varying float vTint;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, r);
    vec3 gold = vec3(0.91, 0.71, 0.17);
    vec3 deep = vec3(0.80, 0.55, 0.10);
    vec3 cream = vec3(0.98, 0.95, 0.88);
    vec3 color = mix(mix(deep, gold, vTint), cream, clamp(vBright * 0.45 + vTint * 0.25, 0.0, 1.0));
    gl_FragColor = vec4(color, soft * uAlpha * vFade * (0.8 + vBright * 0.6));
  }
`;class et{constructor(t){a(this,"canvas");a(this,"count");a(this,"mobile");a(this,"introActive",!1);a(this,"onShock",null);a(this,"renderer");a(this,"scene",new W);a(this,"camera");a(this,"material");a(this,"geometry");a(this,"fromAttr");a(this,"toAttr");a(this,"fieldPositions");a(this,"cloudPositions");a(this,"uniforms");a(this,"cameraPos",new y(0,0,10));a(this,"cameraLook",new y(0,0,0));a(this,"shake",{x:0,y:0});a(this,"pointer",{x:0,y:0,sx:0,sy:0});a(this,"scroll",{target:0,current:0});a(this,"clock",new L);a(this,"frame",0);a(this,"running",!1);a(this,"disposed",!1);a(this,"morphTween",null);a(this,"emblem",null);a(this,"emblemMaterials",[]);a(this,"emblemFade",{value:0});a(this,"pulseClock",0);a(this,"onScroll",()=>{this.scroll.target=window.scrollY*.011});a(this,"onPointer",t=>{this.pointer.x=t.clientX/window.innerWidth*2-1,this.pointer.y=t.clientY/window.innerHeight*2-1});a(this,"onVisibility",()=>{document.hidden?this.stop():this.start()});a(this,"resize",()=>{const t=this.canvas.clientWidth||document.documentElement.clientWidth||window.innerWidth,e=this.canvas.clientHeight||document.documentElement.clientHeight||window.innerHeight;this.renderer.setSize(t,e,!1),this.camera.aspect=t/Math.max(e,1),this.camera.updateProjectionMatrix()});this.count=t.count,this.mobile=t.mobile,this.canvas=document.createElement("canvas"),this.canvas.className="bp-world",this.canvas.setAttribute("aria-hidden","true"),this.renderer=new D({canvas:this.canvas,antialias:!1,alpha:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,this.mobile?1.25:1.6)),this.renderer.setClearColor(0,0),this.camera=new H(45,1,.1,200),this.fieldPositions=this.buildField(),this.cloudPositions=this.buildCloud(),this.geometry=new I,this.geometry.setAttribute("position",new x(new Float32Array(this.count*3),3)),this.fromAttr=new x(this.fieldPositions.slice(),3),this.toAttr=new x(this.fieldPositions.slice(),3),this.fromAttr.setUsage(k),this.toAttr.setUsage(k),this.geometry.setAttribute("aFrom",this.fromAttr),this.geometry.setAttribute("aTo",this.toAttr);const e=new Float32Array(this.count*4);for(let i=0;i<e.length;i+=1)e[i]=Math.random();this.geometry.setAttribute("aRand",new x(e,4)),this.geometry.boundingSphere=new O(new y,1e3),this.uniforms={uTime:{value:0},uProgress:{value:1},uBurst:{value:0},uFromField:{value:1},uToField:{value:1},uScroll:{value:0},uSize:{value:this.mobile?40:46},uPixelRatio:{value:this.renderer.getPixelRatio()},uShockOrigin:{value:new y(0,-2,-8)},uShockAge:{value:100},uShockStrength:{value:0},uAlpha:{value:0}},this.material=new G({uniforms:this.uniforms,vertexShader:Z,fragmentShader:tt,transparent:!0,depthWrite:!1,blending:T});const n=new U(this.geometry,this.material);n.frustumCulled=!1,this.scene.add(n),this.setCamera("field",0),this.resize(),window.addEventListener("resize",this.resize),window.addEventListener("scroll",this.onScroll,{passive:!0}),window.addEventListener("pointermove",this.onPointer,{passive:!0}),document.addEventListener("visibilitychange",this.onVisibility),this.onScroll(),this.start()}buildField(){const t=new Float32Array(this.count*3),e=this.mobile?60:140,n=Math.ceil(this.count/e),i=this.mobile?9:22;for(let s=0;s<this.count;s+=1){const h=s%e,o=Math.floor(s/e);t[s*3]=-i+h/(e-1)*i*2+(Math.random()-.5)*.08,t[s*3+1]=0,t[s*3+2]=-46+o/n*S}return t}buildCloud(){const t=new Float32Array(this.count*3);for(let e=0;e<this.count;e+=1){const n=4+Math.pow(Math.random(),.6)*14,i=Math.random()*Math.PI*2,s=Math.acos(2*Math.random()-1);t[e*3]=Math.sin(s)*Math.cos(i)*n,t[e*3+1]=Math.sin(s)*Math.sin(i)*n*.7,t[e*3+2]=Math.cos(s)*n-6}return t}wordBox(){const e=20*Math.tan(z.degToRad(this.camera.fov/2)),n=e*this.camera.aspect;return{width:Math.min(11.5,n*.84),height:e*.36}}wordPositions(t){const n="400 220px Anton, 'Arial Narrow', sans-serif",i=document.createElement("canvas").getContext("2d");if(!i)return this.cloudPositions.slice();i.font=n;const s=Math.ceil(i.measureText(t).width),h=20,o=document.createElement("canvas");o.width=s+h*2,o.height=Math.round(220*1.1)+h*2;const l=o.getContext("2d");if(!l)return this.cloudPositions.slice();l.font=n,l.fillStyle="#fff",l.textBaseline="middle",l.textAlign="center",l.fillText(t,o.width/2,o.height/2);const f=l.getImageData(0,0,o.width,o.height).data,c=this.mobile?4:3,m=[];for(let r=0;r<o.height;r+=c)for(let g=0;g<o.width;g+=c)f[(r*o.width+g)*4+3]>128&&m.push(g,r);const p=m.length/2,u=new Float32Array(this.count*3);if(p===0)return this.cloudPositions.slice();const w=this.wordBox(),v=Math.min(w.width/s,w.height/(220*.74)),R=Math.floor(this.count*.86);for(let r=0;r<this.count;r+=1)if(r<R){const g=Math.floor(Math.random()*p);u[r*3]=(m[g*2]-o.width/2+(Math.random()-.5)*c)*v,u[r*3+1]=-(m[g*2+1]-o.height/2+(Math.random()-.5)*c)*v,u[r*3+2]=(Math.random()-.5)*.35}else u[r*3]=this.cloudPositions[r*3]*1.3,u[r*3+1]=this.cloudPositions[r*3+1]*1.3,u[r*3+2]=this.cloudPositions[r*3+2]-8;return u}ringPositions(t){const n=20*Math.tan(z.degToRad(this.camera.fov/2)),i=t/Math.max(this.canvas.clientHeight||window.innerHeight,1)*n,s=new Float32Array(this.count*3),h=Math.floor(this.count*.82);for(let o=0;o<this.count;o+=1)if(o<h){const l=Math.random()*Math.PI*2,c=Math.random()<.7?i+(Math.random()-.5)*i*.12:i*(1.25+Math.random()*.5);s[o*3]=Math.cos(l)*c,s[o*3+1]=Math.sin(l)*c,s[o*3+2]=(Math.random()-.5)*.6}else s[o*3]=this.cloudPositions[o*3]*1.3,s[o*3+1]=this.cloudPositions[o*3+1]*1.3,s[o*3+2]=this.cloudPositions[o*3+2]-8;return s}loadEmblem(t){if(this.emblem)return;const e=new V,i=new _().load(t);i.colorSpace=Y,i.anisotropy=4;const s=new M({map:i,transparent:!0,opacity:0,depthWrite:!1}),h=new P(new C(2.2,96),s),o=new M({color:13476645,transparent:!0,opacity:0,side:$,depthWrite:!1}),l=new P(new q(2.22,2.22,.16,96,1,!0),o);l.rotation.x=Math.PI/2,l.position.z=-.08;const f=new M({color:12160282,transparent:!0,opacity:0,depthWrite:!1}),c=new P(new C(2.22,96),f);c.rotation.y=Math.PI,c.position.z=-.16;const m=document.createElement("canvas");m.width=256,m.height=256;const p=m.getContext("2d");if(p){const v=p.createRadialGradient(128,128,0,128,128,128);v.addColorStop(0,"rgba(255, 214, 120, 0.55)"),v.addColorStop(.35,"rgba(232, 181, 44, 0.22)"),v.addColorStop(1,"rgba(232, 181, 44, 0)"),p.fillStyle=v,p.fillRect(0,0,256,256)}const u=new j({map:new N(m),transparent:!0,opacity:0,depthWrite:!1,blending:T}),w=new X(u);w.scale.set(11,11,1),w.position.z=-.4,e.add(w,c,l,h),e.position.set(0,this.emblemBaseY(),-30),e.scale.setScalar(this.mobile?.95:1.15),this.scene.add(e),this.emblem=e,this.emblemMaterials=[s,o,f,u]}emblemBaseY(){return 1.1}showEmblem(t,e=1.4){b.to(this.emblemFade,{value:t?1:0,duration:e,ease:"power2.out"})}setShape(t){var i;const e=t==="cloud"?this.cloudPositions:t==="field"?this.fieldPositions:t,n=t==="field"?1:0;(i=this.morphTween)==null||i.kill(),this.fromAttr.array.set(e),this.toAttr.array.set(e),this.fromAttr.needsUpdate=!0,this.toAttr.needsUpdate=!0,this.uniforms.uFromField.value=n,this.uniforms.uToField.value=n,this.uniforms.uProgress.value=1,this.uniforms.uBurst.value=0}morphTo(t,e={}){var i;const n=t==="cloud"?this.cloudPositions:t==="field"?this.fieldPositions:t;return(i=this.morphTween)==null||i.kill(),this.fromAttr.array.set(this.toAttr.array),this.toAttr.array.set(n),this.fromAttr.needsUpdate=!0,this.toAttr.needsUpdate=!0,this.uniforms.uFromField.value=this.uniforms.uToField.value,this.uniforms.uToField.value=t==="field"?1:0,this.uniforms.uProgress.value=0,this.uniforms.uBurst.value=e.burst??.8,this.morphTween=b.to(this.uniforms.uProgress,{value:1,duration:e.duration??1.2,ease:e.ease??"none"}),this.morphTween}shock(t,e=1,n=!1){var s;const i=t??(this.uniforms.uToField.value>.5?{x:0,y:-2.3,z:-9}:{x:0,y:0,z:0});this.uniforms.uShockOrigin.value.set(i.x,i.y,i.z),this.uniforms.uShockAge.value=0,this.uniforms.uShockStrength.value=e,(s=this.onShock)==null||s.call(this,e,n)}shockAtScreen(t,e,n=.7){const i=new K(t/window.innerWidth*2-1,-(e/window.innerHeight)*2+1),s=new J;s.setFromCamera(i,this.camera);const h=new Q(new y(0,1,0),2.3),o=new y;s.ray.intersectPlane(h,o)&&o.z<F?this.shock(o,n):this.shock(void 0,n*.8)}quake(t=1){b.fromTo(this.shake,{x:0,y:0},{keyframes:{x:[.22,-.18,.13,-.08,.04,0].map(e=>e*t),y:[-.15,.17,-.1,.06,-.02,0].map(e=>e*t)},duration:.5,ease:"none"})}setCamera(t,e=1.4){const n=t==="text"?{x:0,y:0,z:10}:{x:0,y:.7,z:6.5},i=t==="text"?{x:0,y:0,z:0}:{x:0,y:-2.1,z:-6};if(e===0){this.cameraPos.set(n.x,n.y,n.z),this.cameraLook.set(i.x,i.y,i.z);return}b.to(this.cameraPos,{...n,duration:e,ease:"power3.inOut"}),b.to(this.cameraLook,{...i,duration:e,ease:"power3.inOut"})}fadeTo(t,e=.8){b.to(this.uniforms.uAlpha,{value:t,duration:e,ease:"power2.out"})}showField(){this.introActive||(this.setShape("field"),this.setCamera("field",0),this.fadeTo(.9,1.2),this.showEmblem(!0,1.6))}attach(t,e){this.canvas.parentElement!==t&&t.prepend(this.canvas),this.canvas.classList.toggle("is-front",e),this.resize()}start(){if(this.running||this.disposed)return;this.running=!0,this.clock.getDelta();const t=()=>{this.running&&(this.render(Math.min(this.clock.getDelta(),.05)),this.frame=requestAnimationFrame(t))};this.frame=requestAnimationFrame(t)}stop(){this.running=!1,cancelAnimationFrame(this.frame)}render(t){this.uniforms.uTime.value+=t,this.uniforms.uShockAge.value+=t,this.scroll.current+=(this.scroll.target-this.scroll.current)*.08,this.uniforms.uScroll.value=this.scroll.current;const e=this.introActive?0:this.pointer.x,n=this.introActive?0:this.pointer.y;if(this.pointer.sx+=(e-this.pointer.sx)*.05,this.pointer.sy+=(n-this.pointer.sy)*.05,this.camera.position.set(this.cameraPos.x+this.pointer.sx*.45+this.shake.x,this.cameraPos.y-this.pointer.sy*.25+this.shake.y,this.cameraPos.z),this.camera.lookAt(this.cameraLook),this.emblem){const i=this.uniforms.uTime.value,s=this.emblemFade.value*(this.mobile?.3:1);this.emblem.rotation.y=Math.sin(i*.6)*.55,this.emblem.position.y=this.emblemBaseY()+Math.sin(i*.9)*.18,this.emblem.visible=s>.001;const[h,o,l,f]=this.emblemMaterials;h.opacity=s,o.opacity=s*.9,l.opacity=s,f.opacity=s*(.75+Math.sin(i*1.6)*.15),this.pulseClock+=t,this.emblemFade.value>.5&&!this.introActive&&this.pulseClock>6&&(this.pulseClock=0,this.uniforms.uShockAge.value>2.5&&this.shock({x:0,y:-2.3,z:-26},.75,!0))}this.renderer.render(this.scene,this.camera)}dispose(){this.disposed=!0,this.stop(),window.removeEventListener("resize",this.resize),window.removeEventListener("scroll",this.onScroll),window.removeEventListener("pointermove",this.onPointer),document.removeEventListener("visibilitychange",this.onVisibility),this.geometry.dispose(),this.material.dispose(),this.renderer.dispose(),this.canvas.remove()}}let A=null;function at(){return A||(A=(async()=>{try{const d=window.matchMedia("(max-width: 767px)").matches,t=new et({count:d?6e3:14e3,mobile:d});return document.body.prepend(t.canvas),t}catch{return null}})()),A}export{et as ImpactWorld,at as getWorld};
