// Render reflection and normal pass at the same cadence. Stop drawing batches only once virtually opaque fog hides them.
const horizonCull=[]
if(!movie){
 R.shadowMap.type=T.PCFSoftShadowMap
 for(const m of world.children){
  if(!m.isInstancedMesh||!m.material.fog)continue
  m.computeBoundingBox()
  horizonCull.push([m,-m.boundingBox.max.z-422,-m.boundingBox.min.z+422])
 }
}
const rt=new T.WebGLRenderTarget(movie?1344:640,movie?756:360),virtual=cam.clone(),ref=new T.Matrix4(),wetness={value:1}
function reflect(s){
 virtual.layers.set(0);let plane=slope(s),n=V(-sin(bank(s)),cos(bank(s)),(slope(s+1)-slope(s-1))*.5).normalize()
 wetness.value=1-S(553,569,s)+S(753,771,s)
 if(!wetness.value)return
 let tmp=cam.position.clone().sub(V(middle(s),plane,-s)),eye=cam.position.clone().addScaledVector(n,-2*tmp.dot(n))
 virtual.position.copy(eye)
 virtual.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n)
 virtual.lookAt(eye.clone().add(cam.getWorldDirection(V()).reflect(n)))
 virtual.aspect=cam.aspect;virtual.fov=cam.fov+5;virtual.updateProjectionMatrix();virtual.updateMatrixWorld()
 ref.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse)
 deckGroup.visible=false;R.shadowMap.autoUpdate=false
 R.setRenderTarget(rt);R.render(world,virtual);R.setRenderTarget(null);deckGroup.visible=true;R.shadowMap.autoUpdate=true
}
for(let material of [tiles,slate]){
 material.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,{mRefl:{value:ref},mirror:{value:rt.texture},washMap:{value:plate("surf",true)},tex:{value:noise},wetness,wake,time:timeU})
 sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwp=position;')
 sh.fragmentShader=glsl+'uniform mat4 mRefl;uniform sampler2D mirror;uniform sampler2D washMap;uniform float wetness;uniform vec3 wake;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec4 proj=mRefl*vec4(wp,1.);vec2 st=proj.xy/proj.w*.5+.5;
 vec2 v=wp.xz;
 float e=fb(v*.78+fb(v*2.7));float s=distance(wake,wp);
 float wet=smoothstep(.29,.64,e+.05);
 vec2 dif=(texture2D(tex,wp.xz*vec2(.013,.079)).gb-.5)*.021;
 float ripple=(n(v*vec2(2.,11.)+time*.25)-.5)*.0041+sin(s*16.-time*9.)*.0035*exp(-s*.23);
 vec3 refl=texture2D(mirror,clamp(st+dif*.39+vec2(.001,ripple),.001,.999)).rgb;
 float fres=1.-clamp(normal.z,0.,1.);
 vec2 border=smoothstep(vec2(.0),vec2(.17),min(st,vec2(1.)-st));
 float ratio=wetness*wet*(.18+.45*fres*fres)*border.x*border.y;
 outgoingLight=outgoingLight*(1.-ratio)*(.55+.35*e)+refl*ratio*vec3(.99,1.,1.);
 outgoingLight+=vec3(.007,.027,.059)*wet;
 float seam=min(abs(-wp.z-578.),abs(-wp.z-754.));
 if(seam<6.){
 vec3 lace=texture2D(washMap,wp.xz*vec2(.112,.147)+vec2(.14*time,.16*sin(.77*time))+.04*e).rgb;
 float tongue=seam-(.72+.57*sin(time*2.7+wp.x*.97)+1.4*e+.47*lace.r);
 float puddle=1.-smoothstep(-.61,.39,tongue);
 outgoingLight=mix(outgoingLight,vec3(.008,.22,.21)+.41*lace*lace,.89*puddle);
 float white=max((1.-smoothstep(.0,.68,abs(tongue)))*(.26+.36*e+lace.r),1.-smoothstep(.0,1.42,seam));
 outgoingLight=mix(outgoingLight,vec3(.56,.86,.89)*(.42+.64*e+.34*lace.r),clamp(white+lace.r*puddle*.44,.0,1.));
 }
 #include <opaque_fragment>`)
 }
}
plain.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,{tex:{value:noise},time:timeU})
 sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwp=worldPosition.xyz;')
 sh.fragmentShader=glsl+sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 faceUV=vec2(wp.x+wp.z,wp.y);
 float wear=n(faceUV*1.5)*.42+n(faceUV*16.)*.3+n(faceUV*vec2(5.,.53))*.28;
 float caustic=pow(abs(sin(wp.x*1.32+wp.z*1.68+wp.y*2.+n(faceUV)*2.)),12.);
 outgoingLight=outgoingLight*(.59+.47*wear)+vec3(.006,.019,.027)*caustic;
 #include <opaque_fragment>`)
}
function puff(x,y,z,c,size,alpha){
 let m=new T.Sprite(new T.SpriteMaterial({map:stamp,color:c,transparent:true,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false}))
 m.position.set(x,y,z);m.scale.setScalar(size);world.add(m);return m
}
const flare=puff(0,0,0,0xff9637,147,.34)
const littles=[]
for(let s=0;s<980;s+=2){
 let h=slope(s),x=middle(s)
 zone=30+floor(s/80)
 if(s>=128&&s<290&&s%6===0)for(let j of signs)puff(x+(breadth(s)-.41)*j,h+3.89,-s,0xffa33b,3.8,.54)
 if(s>290&&s<411&&s%6===0)for(let j of signs){puff(x+7*j,3,-s,0xff7822,10,.17);puff(x+8*j,8,-s,0x24cdff,13,.14)}
 if(s<100&&s%12===0)for(let j of signs){
 frame(x+5.73*j,h,-s)
 B(0x9f4b29,0,.36,0,1.1,.71,2.52);B(ivory,0,.69,0,1.24,.15,2.67)
 for(let i=0;i<45;i++){
 let X=rnd(-.47,.47),Z=rnd(-1.14,1.14),y=rnd(.8,1.23)
 part(palmG,pick([0x557227,0x567838,0x334023]),X,y,Z,.15,.54,.49,-1+rnd(-1,1),rnd(-1,1)*3,rnd(-1,1))
 if(i%2)part(budG,pick([0xff4479,0xff9b54,0xffede6]),X,y+.31,Z,.107,.087,.102)
 }
 if(j===1&&s%24===0)palm(x+j*5.8,h+.67,-s,.8)
 }
 if(s>753||s<579)for(let i=0;i<6;i++){
 let q=pick(signs)*rnd(.4,.91)*breadth(s),w=rnd(.029,.138)
 frame(middle(s)+q,deck(s)+.021,-s)
 B(pick([0xffad47,0xad4f23,0x744838,ivory]),0,0,0,w,.016,w*1.82,.016,rnd(-3,3))
 }
}
frame();batch()
function whale(x,y,s,scale,angle){
 const whale=group(world,x,y,-s);whale.scale.setScalar(scale);whale.rotation.y=angle
 let skin=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.48})
 skin.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,{tex:{value:noise},time:timeU})
 sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;')
 sh.vertexShader='uniform float tide;\n'+sh.vertexShader.replace('wp=position;', 'wp=position; transformed.y+=.92*sin(tide*1.63+position.x*.23)*smoothstep(3.,16.,position.x)+.62*cos(tide*1.3)*smoothstep(2.4,6.8,abs(position.z));')
 sh.uniforms.tide=timeU
 sh.fragmentShader=glsl+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float belly=1.-smoothstep(-.97,-.36,wp.y+.19*n(wp.xz*2.));vec2 uv=vec2(wp.x,wp.y+wp.z*.58);
 float v=fb(uv*1.6);float speckle=smoothstep(.54,.77,v+.19*n(uv*30.));
 vec3 c=mix(vec3(.016,.054,.107),vec3(.18,.36,.41),v*.7+speckle*.52);
 c=mix(c,vec3(.58,.68,.67)*(.62+.57*v),belly);
 c*=1.-.39*belly*pow(.5+.5*cos(wp.z*36.+sin(wp.x*.41)*2.),6.)*(1.-smoothstep(-2.,4.,wp.x));
 diffuseColor.rgb=c;`)
 }
 const outline=[[-16,.02,.02,-.25],[-15.72,.47,.77,-.27],[-14,1.12,1.72,-.16],[-10,1.99,2.43,.07],[-6,2.42,2.6,.12],[-2,2.63,2.64,.18],[3,2.29,2.11,.12],[8,1.45,1.31,.3],[11,.88,.71,.64],[14,.45,.43,1.53],[15,.17,.27,1.74]]
 function at(t){let i=min(outline.length-2,floor(t)),a=outline[i],b=outline[i+1];return a.map((v,k)=>mix(v,b[k],t-i))}
 mesh(whale,grid(80,60,(u,v)=>{let [x,a,b,h]=at(v*(outline.length-1));return [x,h+sin(u*tau)*a,cos(u*tau)*b]}),skin)
 const eyes=[]
 for(let j of signs){
 mesh(whale,grid(28,18,(u,v)=>{let w=sin(PI*v)**.62;return [14.4+3.4*v*v+cos(tau*u)*w*2.1,1.52+1.6*v*v+.35*w*sin(tau*u),j*(.01+5.41*v)]}),skin)
 mesh(whale,grid(28,18,(u,v)=>[v*6.37-5.8+1.31*cos(u*tau)*sin(v*PI)**.53,-.44-2.27*sin(v*1.94)+.29*sin(u*tau)*sin(v*PI),j*(2+v*5.11)]),skin)
 tube(whale,0x122432,[[-15.9,-.35,.18*j],[-14,-.38,1.71*j],[-10,-.62,2.34*j],[-8,-.81,2.32*j]],.068)
 let eye=group(whale,-7.36,-.31,2.53*j);eyes.push(eye)
 oval(eye,0x183545,0,0,0,.4,.25,.105);oval(eye,0xbc9142,0,0,j*.083,.189,.179,.077)
 oval(eye,0x080f20,0,0,j*.13,.141,.138,.07);oval(eye,light,-.041,.051,j*.204,.025,.025,.014)
 }
 littles.push({m:whale,s,y,eyes,fly:true,angle})
}
whale(-5,58,27,.98,-.32);whale(4,27,458,.97,.56);whale(3,24,613,1.12,-.06);whale(-10,14,681,1.39,-.87);whale(2,69,960,1.29,.21)
const containerColors=[0xd74c2c,0x21435a,0xe29d35,0x156367,0xe2ceb6,0x783125]
function ship(x,y,s,rx,ry,rz,size=1){
 zone=65+s
 const origin=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));origin.scale(V(size,size,size));origin.setPosition(x,y,-s);root.copy(origin)
 for(let k=0;k<37;k++){
 let w=11.6*(1-.79*S(9,18,k-18)-.21*S(10,18,18-k)),z=(k-18)*4
 B(0x12263a,0,0,z,w*2,8,4.12);B(0xb04832,0,-6.8,z,w*1.85,5.6,4.08)
 B(ivory,0,3.9,z,w*2+.23,.29,4.13)
 for(let j of signs)B(gold,j*w,3.1,z,.17,.21,4.13)
 }
 for(let i=-5;i<7;i++)for(let j=-2;j<3;j++){
 let n=floor(rnd(2,6))
 for(let k=0;k<n;k++){
 let c=pick(containerColors),z=i*8,x=j*3.94,y=5.56+k*3.16
 B(c,x,y,z,3.82,3.01,7.88)
 if(abs(j)===2)for(let a=-4;a<=4;a++)B(ink,x+Math.sign(j)*1.91,y,z+a*.831,.061,2.81,.095)
 }}
 B(ivory,0,13,-57,20,19,12)
 for(let i=0;i<4;i++){B(ink,0,14+i*2.23,-57,20.14,1.03,12.12);B(ivory,0,13+i*2.23,-57,21,.29,13)}
 C(ink,0,28,-57,.18,18,.18);B(ivory,0,33,-57,12,.26,.38)
 label('A U R E L I A',10.96,.07,-50,17,2.4,undefined,undefined,PI/2)
 frame()
}
ship(38,80,113,.39,.62,.48,.84);ship(39,44,788,-.14,.086,.79,1.12)
function tram(s,x,y,rx,ry,rz){
 zone=60;frame(x,y,-s,rx,ry,rz)
 B(0xe4c398,0,0,0,3.61,3.37,18);B(0xbe3019,0,-.96,0,3.68,1.36,18.05);B(ink,0,1.75,0,3.75,.31,18.21)
 B(ink,0,.58,9.02,3.12,1.46,.079)
 for(let j of signs){
 for(let k=-4;k<=4;k++){
 B(ink,1.803*j,.5,k*1.91,.083,1.5,1.66);B(k%3?0x426070:light,j*1.86,.52,k*1.91,.021,1.23,1.46)
 }
 for(let z of [-6,-5,5,6])C(ink,1.27*j,-1.86,z,.46,.39,.46,0,0,PI/2)
 C(light,j*1.22,-.76,9.08,.22,.11,.21,PI/2)
 }
 label('18  •  PORTO',0,1.49,9.11,2.61,.39);frame()
}
tram(197,-1,9,.14,1.11,.18);tram(491,10,12,.77,.26,-.35);tram(530,-7,7,-.61,-.23,.74)
for(let s=437;s<565;s+=16){
 zone=61;frame(middle(s),slope(s),-s)
 for(let j of signs){C(steel,j*5.7,2,0,.136,11,.136);B(ink,j*5.7,6.81,0,.55,.34,.43)}
 B(steel,0,7.3,0,8,.27,.25);B(light,0,7.24,0,4,.09,.43)
 for(let k of [-1,1])B(ink,k,6.82,0,.034,.035,17)
}
frame();batch()
const floats=[]
for(let i=0;i<34;i++){
 let s=pick([rnd(15,100),rnd(160,280),rnd(410,582),rnd(740,900)]),x=pick(signs)*rnd(10.2,21)+middle(s),y=slope(s)+rnd(3.41,16.3)
 let p=group(world,x,y,-s);p.rotation.set(rnd(-2,2),rnd(-1,1),rnd(-1,1))
 let c=pick(containerColors)
 round(p,c,0,0,0,1.91,.78,4.47);round(p,ink,0,.51,0,1.72,.63,2.61);round(p,c,0,.82,0,1.67,.14,2.29)
 for(let j of signs){
 for(let k of signs){axle(p,rubber,j*.87,-.25,k*1.37,.32,.383);axle(p,chrome,j*1.051,-.25,k*1.37,.04,.211)}
 round(p,light,j*.62,.17,2.22,.54,.18,.09)}
 for(let j of signs){
 box(p,chrome,j*.88,.36,0,.045,.045,2.79)
 box(p,c,j*.871,.54,0,.07,.53,.12)
 box(p,ink,j*.68,-.08,-2.23,.51,.21,.08)
 box(p,0xe33816,j*.68,.1,-2.23,.45,.16,.09)
 round(p,c,j*1.03,.44,.99,.27,.12,.19)
 }
 box(p,chrome,0,-.25,2.21,1.66,.08,.14)
 box(p,ink,0,.09,2.244,.71,.22,.036)
 for(let i=-2;i<3;i++)box(p,chrome,i*.13,.09,2.27,.028,.21,.042)
 if(!movie)weld(p)
 floats.push({p,s,y,x,a:p.rotation.x})
}
const drops=[],debris=new T.InstancedMesh(new T.IcosahedronGeometry(1,movie?1:0),new T.MeshStandardMaterial({metalness:.18,roughness:.16,color:0xbbfaff,transparent:true,opacity:.63,depthWrite:false}),3100)
if(!movie)debris.layers.set(3);debris.frustumCulled=false;world.add(debris)
for(let i=0;i<3100;i++)drops.push([rnd(-14,14),rnd(.13,11.44),rnd(-8,58),rnd(.007,.061)])
const bubbleGeo=new T.BufferGeometry(),pts=[],tints=[]
for(let i=0;i<53000;i++){
 let s=rnd(-24,1080),h=rnd(0,1),v=lip(s,rnd(.48,1))
 if(i<26000)v=[rnd(-43,44),slope(s)+rnd(1.7,30),-s]
 pts.push(v[0]+rnd(-4,4),v[1]+rnd(-4,4),v[2]);tints.push(1,1,1)
}
bubbleGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
world.add(new T.Points(bubbleGeo,new T.PointsMaterial({color:0xe5ffff,map:stamp,transparent:true,opacity:.85,size:.32,depthWrite:false})))
function resetFX(){}
function fx(t,s){
 for(let [m,startZ,endZ] of horizonCull)m.visible=s>=startZ&&s<=endZ
 flare.position.copy(cam.position).addScaledVector(V(-.338,.18,-1),315)
 for(let {m,s:k,y,eyes,angle} of littles){
 m.visible=movie||abs(k-s)<441;if(!m.visible)continue
 let a=S(k-30,k+18,s);m.position.y=y+.41*sin(t*.71+k)+sin(a*PI)*.91;m.rotation.x=.122*sin(a*PI);m.rotation.y=angle-.17*a
 for(let e of eyes)e.scale.y=.21+.79*S(k-22,k-5,s)
 }
 for(let {p,s:k,x,y,a} of floats){
 p.visible=abs(k-s)<181;p.scale.setScalar(1-S(116,181,abs(k-s)));let f=S(k-14,k+6,s)
 p.position.y=y-f*min(3,y-slope(k)-2.5);p.rotation.x=a+f*1.07
 }
 let i=0
 for(let [x,h,d,r] of drops){
 let u=Math.ceil((s-7-d)/66)*66+d
 
 let range=hypot(u-s,x+middle(u)-rig.position.x,h-1)
 let a=S(6+P.wake*5,0,range)
 tmp.position.set(middle(u)+x+a*x,h+slope(u)+a*(1.9+r*11),-u+a*1.64)
 let size=r*(.19+.45*S(100,50,abs(u-s)))*S(52,30,u-s)*S(-4,1,u-s)
 if(!movie&&size<.0022)continue
 tmp.scale.set(size,size*(1.4+1.3*a),size);tmp.rotation.set(a,.2,x*.062);tmp.updateMatrix();debris.setMatrixAt(i++,tmp.matrix)
 }
 debris.count=i;debris.instanceMatrix.needsUpdate=true
}



