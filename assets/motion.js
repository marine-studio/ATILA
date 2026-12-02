import { gsap } from "https://cdn.jsdelivr.net/npm/gsap@3.14.2/index.js";
import { ScrollTrigger } from "https://cdn.jsdelivr.net/npm/gsap@3.14.2/ScrollTrigger.js";
(() => {
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches, fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
 gsap.registerPlugin(ScrollTrigger);
 const bar=document.createElement("div");bar.className="motion-progress";bar.innerHTML="<span></span>";document.body.append(bar);
 const curtain=document.createElement("div");curtain.className="page-transition";curtain.innerHTML='<b>ATILA<span>.</span></b>';document.body.append(curtain);
 const hero=document.querySelector(".hero");
 if(hero){
  const stage=document.createElement("div");stage.className="hero-art";stage.setAttribute("aria-hidden","true");stage.innerHTML='<div class="hero-art__ring"></div><div class="hero-art__ring hero-art__ring--alt"></div><div class="hero-art__core"></div>';hero.prepend(stage);
  const h=hero.querySelector("h1");if(h&&!h.dataset.split){h.dataset.split="1";const words=h.textContent.trim().split(/\s+/);h.textContent="";words.forEach((w,i)=>{const s=document.createElement("span");s.className="title-word";s.textContent=w;h.append(s);if(i<words.length-1)h.append(" ");});}
  if(!reduced){gsap.timeline({defaults:{ease:"power4.out"}}).from(".hero-art__core",{scale:.25,rotate:-60,opacity:0,duration:1.6}).from(".hero-art__ring",{scale:.45,rotate:70,opacity:0,stagger:.15,duration:1.4},.1).from(".hero .eyebrow",{y:25,opacity:0,duration:.7},.2).from(".title-word",{yPercent:120,rotateX:-70,opacity:0,stagger:.08,duration:1.05},.32).from(".hero .lead",{y:24,opacity:0,duration:.8},.75);
   gsap.to(stage,{yPercent:20,scale:1.1,ease:"none",scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:1}});
   gsap.to(".hero .inner",{yPercent:-14,opacity:.35,ease:"none",scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:1}});
  }
  if(!reduced&&innerWidth>680&&navigator.hardwareConcurrency>4) import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js").then(T=>{
   const canvas=document.createElement("canvas");canvas.className="hero-webgl";stage.prepend(canvas);
   const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,100);camera.position.z=5.1;
   const geometry=new T.IcosahedronGeometry(1.25,5);
   const material=new T.ShaderMaterial({uniforms:{time:{value:0},pointer:{value:new T.Vector2()}},vertexShader:`uniform float time;uniform vec2 pointer;varying vec3 nrm;varying vec3 pos;void main(){vec3 p=position;float w=sin(p.y*4.0+time*.7)*.055+cos(p.x*3.0-time*.5)*.045;p+=normal*(w+pointer.x*.035*normal.y+pointer.y*.035*normal.x);nrm=normalize(normalMatrix*normal);pos=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float time;varying vec3 nrm;varying vec3 pos;void main(){vec3 n=normalize(nrm);float d=max(dot(n,normalize(vec3(-.5,.8,1.))),0.);float rim=pow(1.-max(dot(n,vec3(0.,0.,1.)),0.),2.);vec3 c=mix(vec3(.10,.17,.27),vec3(.78,.68,.56),clamp(d*.7+rim*.3,0.,1.));c+=.03*sin(pos.y*7.+time);gl_FragColor=vec4(c,.94);}`,transparent:true});
   const orb=new T.Mesh(geometry,material);scene.add(orb);const resize=()=>{const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();};resize();addEventListener("resize",resize);
   const pointer=new T.Vector2();addEventListener("pointermove",e=>{pointer.set((e.clientX/innerWidth-.5)*2,-(e.clientY/innerHeight-.5)*2);},{passive:true});
   let t=0;const draw=()=>{if(!document.hidden){material.uniforms.time.value=t*.012;material.uniforms.pointer.value.lerp(pointer,.035);orb.rotation.y+=.0025;orb.rotation.x+=.001;renderer.render(scene,camera);}t++;requestAnimationFrame(draw);};draw();
  }).catch(()=>{});
 }
 gsap.utils.toArray(".tile,.product,.statement,.support,.auth>div,.content>section:not(.catalog-grid)").forEach((el,i)=>{if(!reduced)gsap.fromTo(el,{y:48,opacity:0,rotateX:2},{y:0,opacity:1,rotateX:0,duration:1,ease:"power3.out",delay:(i%3)*.07,scrollTrigger:{trigger:el,start:"top 88%",toggleActions:"play none none reverse"}})});
 gsap.to(".motion-progress span",{scaleX:1,ease:"none",scrollTrigger:{trigger:document.documentElement,start:"top top",end:"bottom bottom",scrub:.15}});
 if(!reduced&&fine)document.querySelectorAll(".tile").forEach(card=>{card.addEventListener("pointermove",e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;gsap.to(card,{rotateY:x*7,rotateX:-y*6,y:-6,transformPerspective:1000,duration:.45});});card.addEventListener("pointerleave",()=>gsap.to(card,{rotateX:0,rotateY:0,y:0,duration:.8,ease:"elastic.out(1,.55)"}));});
 const page=location.pathname.split("/").pop()||"index.html";document.querySelectorAll("nav a").forEach(a=>{if(a.getAttribute("href")===page)a.setAttribute("aria-current","page")});
 if(!reduced){gsap.set(curtain,{yPercent:100});document.querySelectorAll('a[href]').forEach(a=>{const href=a.getAttribute("href");if(!href||href.startsWith("#")||href.startsWith("mailto:")||href.startsWith("tel:")||a.target==="_blank"||a.origin!==location.origin||a.hasAttribute("download"))return;a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();gsap.timeline({onComplete:()=>location.assign(a.href)}).to(curtain,{yPercent:0,duration:.62,ease:"power4.inOut"}).to(".page-transition b",{y:0,opacity:1,duration:.3},.2);});});addEventListener("pageshow",()=>gsap.set(curtain,{yPercent:100}));}else curtain.remove();
 const nav=document.querySelector(".top");if(nav)ScrollTrigger.create({start:20,onUpdate:s=>nav.classList.toggle("is-scrolled",s.scroll()>20)});
})();
