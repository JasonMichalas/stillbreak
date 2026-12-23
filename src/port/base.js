import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,sqrt,PI,pow,abs,atan2,exp,floor,min,max,hypot}=Math,tau=2*PI,V=(...a)=>new T.Vector3(...a),color=x=>new T.Color(x),clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,S=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},ease=(a,b,t)=>mix(a,b,1-exp(-t))
let seed=9854
const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(rnd(0,a.length))],signs=[-1,1]
const Q=new URLSearchParams(location.search),movie=Q.has('capture'),$=x=>document.getElementById(x)
const world=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.045,1450),R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:movie})
document.body.prepend(R.domElement)
function size(){
 const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.updateProjectionMatrix();R.setPixelRatio(movie?1:min(devicePixelRatio,1920/w,1280/h));R.setSize(w,h)
}
size();addEventListener('resize',size)
world.background=color(0xffe6c6);world.fog=new T.FogExp2(0xffebcc,.0061)
cam.layers.enable(3);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xffdfae,2.1),sunv=V(-.61,.62,-.54)
world.add(sun,sun.target,new T.HemisphereLight(0xcbeaff,0xe8a588,1.42))
sun.castShadow=true;sun.shadow.mapSize.setScalar(movie?3072:1536)
Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:1,far:180})
sun.shadow.bias=-.00024;sun.shadow.normalBias=.021
const fill=new T.DirectionalLight(0x7deaff,1.01);fill.position.set(1,.2,-.15);world.add(fill)
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const materials=new Map()
function mat(c){if(c.isMaterial)return c
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.65}))
 return materials.get(c)}
const boxGeo=new T.BoxGeometry(),roundGeo=new RoundedBoxGeometry(1,1,1,movie?2:1,.14),ballGeo=new T.SphereGeometry(1,movie?24:16,movie?16:12),rodGeo=new T.CylinderGeometry(1,1,1,12)
function mesh(p,geo,c,x=0,y=0,z=0){let m=new T.Mesh(geo,mat(c));p.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
function shape(p,g,c,x,y,z,w,h,d){let m=mesh(p,g,c,x,y,z);m.scale.set(w,h,d);return m}
const box=(p,c,...a)=>shape(p,boxGeo,c,...a),round=(p,c,...a)=>shape(p,roundGeo,c,...a),oval=(p,c,...a)=>shape(p,ballGeo,c,...a)
const up=V(0,1,0)
function rod(p,c,a,b,r,r2=r){let d=b.clone().sub(a),m=mesh(p,r===r2?rodGeo:new T.CylinderGeometry(r2/r,1,1,16),c);m.position.lerpVectors(a,b,.5);m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(up,d.normalize());return m}
function ring(p,c,x,y,z,r,w,ax=0,ay=0){let m=mesh(p,new T.TorusGeometry(r,w,movie?9:6,movie?56:40),c,x,y,z);m.rotation.set(ax,ay,0);return m}
function tube(p,c,points,r,n=24){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),n,r,8),c)}
function texture(w,h,fn,srgb=true){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const noise=texture(512,512,(c,w,h)=>{let im=c.createImageData(w,h);for(let i=0;i<im.data.length;i+=4){im.data[i]=rnd(0,256);im.data[i+1]=rnd(0,256);im.data[i+2]=rnd(0,256);im.data[i+3]=255}c.putImageData(im,0,0)},false)
if(!movie)noise.anisotropy=1
const gold=0xf9b84e,ink=0x172638,ivory=0xffecd0,brick=0xb34b30,teal=0x126369,steel=0x536675
const light=new T.MeshBasicMaterial({color:0xffefb5}),blue=new T.MeshBasicMaterial({color:0x74ffff})
const stamp=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.33,'rgba(255,255,255,.52)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)})
function shade(p,x,y,z,w,h,a=.68){let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x091927,map:stamp,transparent:true,opacity:a,depthWrite:false}),x,y,z);m.rotation.x=-PI/2;m.castShadow=false;return m}
const tmp=new T.Object3D(),batches=new Map(),plain=movie?new T.MeshStandardMaterial({roughness:.71}):new T.MeshStandardMaterial({roughness:.71,envMapIntensity:.91}),far=new T.MeshLambertMaterial()
let root=new T.Matrix4(),zone=0
function part(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let material=c.isMaterial?c:zone===-1?far:plain
 let id=zone+'/'+geo.id+'/'+material.id+(!movie&&zone===-1?'/'+Math.floor(root.elements[14]/115):'')
 if(!batches.has(id))batches.set(id,{geo,material,M:[],C:[],zone})
 const b=batches.get(id)
 tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
 b.M.push(tmp.matrix.clone().premultiply(root));if(!c.isMaterial)b.C.push(color(c))
}
const B=(...a)=>part(boxGeo,...a),C=(...a)=>part(rodGeo,...a)
function frame(x=0,y=0,z=0,rx=0,ry=0,rz=0){root.makeRotationFromEuler(new T.Euler(rx,ry,rz));root.setPosition(x,y,z)}
function batch(){
 for(let {geo,material,M,C,zone} of batches.values()){
  let m=new T.InstancedMesh(geo,material,M.length)
  M.forEach((v,i)=>{m.setMatrixAt(i,v);if(C.length)m.setColorAt(i,C[i])})
  if(zone===-9)m.layers.set(3);m.castShadow=zone>=0&&!material.isMeshBasicMaterial;m.receiveShadow=zone!==-1;world.add(m)
 }batches.clear()
}
const labels={}
function label(text,x,y,z,w,h,bg='#113344',fg='#ffe6b4',rot=0){
 let key=text+bg+fg
 if(!labels[key])labels[key]=new T.MeshBasicMaterial({map:texture(768,160,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(9,9,W-18,H-18);c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.font='bold 92px Georgia';c.fillText(text,W/2,80,710)})})
 B(labels[key],x,y,z,w,h,.045,0,rot)
}
const glsl=`
uniform sampler2D tex;
uniform float time;
varying vec3 wp;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tex,(i+f+.5)/512.,-9.).r;}
float fb(vec2 p){float v=.0,a=.53;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.7,-1.23,1.23,1.7)*p;a*=.49;}return v;}
`
let timeU={value:0}
function shader(fs,more={},extra={}){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tex:{value:noise},time:timeU,...more},vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:glsl+fs,...extra})
}
const sky=mesh(world,new T.SphereGeometry(1060,36,22),shader(`
void main(){
 vec3 d=normalize(wp-cameraPosition);float t=max(d.y,0.);
 vec3 col=mix(vec3(1.,.79,.58),vec3(.17,.48,.68),smoothstep(.0,.63,t));
 vec2 p=d.xz/(t+.08)*1.6;float f=fb(p+fb(p*2.));col=mix(col,mix(vec3(.69,.61,.62),vec3(1.,.91,.73),smoothstep(.42,.75,f)),smoothstep(.36,.67,f)*smoothstep(.0,.15,t));
 float l=length(d-normalize(vec3(-.338,.18,-1.)));
 col+=vec3(1.,.62,.31)*(.41*exp(-4.3*l)+.65*exp(-18.*l)+1.4*(1.-smoothstep(.049,.051,l)));
 gl_FragColor=vec4(col,1.);}`))
sky.castShadow=false;sky.renderOrder=5
const waveFS=`
uniform vec3 wake;uniform sampler2D breakers;
void main(){
 vec3 p=wp,dir=normalize(p-cameraPosition);float d=distance(p,cameraPosition);
 float h=p.y*.041+p.x*.043;
 h+=.53*fb(p.xz*.08+p.y*.1);
 vec2 u=vec2(p.z*.067+h*.45,h*1.31);float t=time*.036+exp(-distance(p,wake)*.065)*.92;
 float a=fb(u+vec2(.1*t,.0));vec2 q=u*vec2(2.4,1.45)+vec2(a*2.,a*.49-t);
 float b=fb(q);float c=fb(q*3.1+vec2(b*2.,t));float f=.5*a+.32*b+.18*c;
 vec3 col=mix(vec3(.011,.047,.165),vec3(.025,.574,.644),smoothstep(.19,.77,f));
 float light=pow(max(0.,dot(dir,normalize(vec3(.38,.68,-.65)))),3.);
 col+=light*vec3(.23,.32,.23)*(.3+b);
 float ca=pow(1.-abs(2.*c-1.),8.);
 col+=vec3(.08,.26,.23)*ca*smoothstep(.3,.68,b);
 float film=fb(p.xz*.42+p.y*.21+vec2(c*3.,b*2.));
 float foam=smoothstep(.686,.913,.56*f+.44*film+.17*smoothstep(75.,112.,p.y));
 col+=vec3(.09,.19,.18)*smoothstep(.59,.8,film+b*.16);
 if(p.y<14.)col+=vec3(.06,.12,.19)*smoothstep(.29,.83,film);
 float nearWheel=length(wake.xy-p.xy);
 float wakeWidth=.32+max(0.,p.z-wake.z)*.37;
 float trail=exp(-abs(nearWheel-wakeWidth+.26*(b-.5)+.19*(film-.45))*5.)*smoothstep(.0,.44,p.z-wake.z)*(1.-smoothstep(.7,5.,p.z-wake.z));
 col=mix(col,vec3(.86,.99,.96),clamp(foam+trail*(.27+.63*smoothstep(.35,.76,film)),0.,1.));
 vec2 flow=vec2(p.z*.043,(p.x*.82+p.y)*.048);
 vec3 real=texture2D(breakers,flow+vec2(time*.013+.03*b,time*.061+.038*a)).rgb;
 vec3 glaze=texture2D(breakers,vec2(flow.x*.53,flow.y*.78)-vec2(.02*time,.027*time)).rgb;
 col=mix(col,real*vec3(.82,1.,1.12)+glaze*.12,.54);
 col+=vec3(.44,.55,.49)*smoothstep(.38,.87,glaze.r)*smoothstep(.47,.81,b);
 col=mix(col,vec3(.91,.85,.73),smoothstep(74.,540.,d)*.8);
 gl_FragColor=vec4(col,1.);}`
let wake={value:V()},water=shader(waveFS,{wake,breakers:{value:plate('surf',true)}})
function grid(nx,ny,fn){
 let pos=[],ix=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  pos.push(...fn(i/nx,j/ny));let k=j*(nx+1)+i
  if(j*i)ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g
}
function lip(s,a){
 const f=S(485,615,s)*(1-S(730,812,s)),r=60+7*sin(s*.047)+3*sin(s*.17),k=sin(PI*a)
 return [53+12*sin(s*.026)-f*27+r*sin(a*4.05)-18*a+2*sin(s*.51+9*a)*k,-13+r*(1-cos(3.57*a))+sin(4.44*a+s*.18)*3+sin(s*1.19)*a*1.9,-s]
}
let wave=mesh(world,grid(movie?1440:928,movie?112:76,(u,v)=>lip(-235+u*1510,v)),water);wave.castShadow=false;wave.renderOrder=4
let sea=mesh(world,new T.PlaneGeometry(2000,2400),water,0,-6,-480);sea.rotation.x=-PI/2;sea.castShadow=false;sea.renderOrder=4

