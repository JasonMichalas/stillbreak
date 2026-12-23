// One continuous breaking surface. The two tire probes evaluate the same wave train as the vertex shader.
const waterAmt=s=>swell.on?1:S(578,584,s)*(1-S(747,754,s))
const seaLevel=(at,x,t)=>{const s=swell.on?waveLen(at):at;return waterAmt(at)*(.112*sin(x*.93+s*.34-t*2.83)+.066*cos(x*1.72-s*.43-t*3.23)+.039*sin(x*2.51+s*.83-t*4.55)+.019*cos(s*1.97-x*1.43+t*5.2))}
const waterPower=(p)=>(p.fall?0:waterAmt(p.s))*S(1,20,p.vel)*(1-S(.01,.21,p.y))
function waterProbe(p,t){
 let s=p.s,x=p.x,F=seaLevel(s+.54,x,t),B=seaLevel(s-.54,x,t),k=waterAmt(s),touch=1-S(0,.27,p.y)
 return [(F+B)*.5-k*(.145-.022*S(4,30,p.vel)+.064*(p.land>0?sin(PI*p.land/.32):0)),(F-B)*.82*touch,(seaLevel(s,x+.29,t)-seaLevel(s,x-.29,t))*.74*touch]
}
function rollingLip(s,u){
 let f=S(578,627,s)*(1-S(702,754,s))
 let a=u*(1.64+f*3.02+.112*sin(s*.12)+.042*sin(s*.42))
 let r=7.41+.34*sin(s*.24+u*5)+.19*sin(s*.59+u*6)
 let inward=(3.8+9*f)*S(.12,1,u)
 let t=track(s,breadth(s)+r*sin(a)-inward,r*(1-cos(a))+.41*sin(1.69*s)*pow(u,7)-9.8*u*u*(1-S(578,595,s)+S(733,754,s)))
 return t
}
const chop=plate('chop',true)
chop.wrapS=chop.wrapT=T.RepeatWrapping
chop.anisotropy=movie?4:2
if(!movie){plate("surf",true).anisotropy=3;airMap.anisotropy=3}
const brine={clock:timeU,detail:{value:chop},foamTex:{value:plate('surf',true)},tire:{value:new T.Vector4()},carve:{value:new T.Vector4()},solar:{value:airMap}}
const waveVertex=`
uniform float clock;
attribute vec4 sheet;
varying vec4 strand;
varying vec3 wp,smN;
void main(){
 float x=sheet.x,s=sheet.w,b=sheet.z,t=clock,c=sheet.y;
 float on=smoothstep(578.,584.,s)*(1.-smoothstep(747.,754.,s));
 float h=.112*sin(x*.93+s*.34-t*2.83)+.066*cos(x*1.72-s*.43-t*3.23)+.039*sin(x*2.51+s*.83-t*4.55)+.019*cos(s*1.97-x*1.43+t*5.2);
 wp=position;
 smN=normal;
 wp.xy+=vec2(-sin(b),cos(b))*on*h*(1.-smoothstep(.0,.31,c));
 wp+=normal*on*smoothstep(.0,.31,c)*(.22*sin(.41*s+1.23*x-t*3.4)+h*1.45);
 wp.xy+=on*pow(max(0.,c),4.)*vec2(.31*cos(s*.88-t*3.1),.57*sin(s*.67+t*3.76));
 strand=sheet;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const hydroMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:brine,vertexShader:waveVertex,fragmentShader:`
 uniform sampler2D detail,foamTex,solar;uniform vec4 tire,carve;uniform float clock;
 varying vec3 wp,smN;varying vec4 strand;
 float sat(float x){return clamp(x,0.,1.);}
 void main(){
 float x=strand.x,s=strand.w,c=strand.y,t=clock;
 vec3 v=cameraPosition-wp;
 float d=length(v);v=normalize(v);
 float reach=1.-smoothstep(22.,88.,d);
 vec2 p=vec2(x,s);
 vec2 a=p*vec2(.086,.119)+vec2(-.192,.067)*t;
 vec3 low=texture2D(detail,a).rgb-.5;
 vec3 mid=texture2D(detail,vec2(p.x*.229-p.y*.12,p.y*.31+p.x*.18)+vec2(-.271,-.074)*t+.033*low.b).rgb-.5;
 vec3 fine=texture2D(detail,vec2(p.x*.81,p.y*.69)+vec2(-.62,.24)*t+.038*mid.rb).rgb-.5;
 vec2 shift=low.rg*.332+mid.rg*.194+fine.rg*.096*reach;
 vec3 geo=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 lab=normalize(smN);lab*=sign(dot(geo,lab));
 vec3 base=normalize(mix(geo,lab,.46));
 vec3 U=normalize(cross(vec3(0.,0.,1.),base)),D=cross(U,base);
 vec3 N=normalize(base+U*shift.x-D*shift.y);
 float nv=sat(dot(v,N)),ramp=smoothstep(.004,.43,c);
 float fres=.021+.979*pow(1.-nv,4.04);
 float fold=smoothstep(578.,635.,s)*(1.-smoothstep(700.,754.,s));
 vec3 R=reflect(-v,N);
 vec3 sun=normalize(vec3(-.338,.18,-1.));
 float shine=sat(dot(R,sun)),pass=sat(dot(-v,sun));
 float cloud=texture2D(solar,.5+R.xz*vec2(.28,.18)+R.y*.27).r;
 vec3 refl=mix(vec3(.015,.149,.206),mix(vec3(.92,.836,.67),vec3(.16,.44,.63)+cloud*.31,smoothstep(.01,.69,R.y)),smoothstep(-.24,.19,R.y));
 float sheetShadow=smoothstep(.12,.82,fold)*(.33+.67*smoothstep(-.37,.69,R.y));
 refl=mix(refl,vec3(.052,.37,.398)+vec3(.44,.55,.49)*smoothstep(.4,.96,cloud+R.x*.26),sheetShadow*.78);
 vec2 w=p*vec2(.037,.049)+vec2(-t*.124+.023*low.g,t*.019+.021*low.b);
 vec3 tide=texture2D(foamTex,w).rgb;
 vec3 lace=texture2D(foamTex,w.yx*vec2(1.71,2.1)+vec2(.13*t,.06*t)+.009*mid.bg).rgb;
 float crest=smoothstep(.72,.995,c+.085*mid.g+.069*low.b);
 float bend=.5+.5*sin(p.x*1.1+p.y*.33-t*2.84);
 float caustic=smoothstep(.1,.71,tide.r*.65+lace.r*.68+.041*mid.g);
 float scatter=sat(.09+low.b*.39+mid.b*.16+.12*bend+.36*tide.g+.14*ramp+.22*smoothstep(.18,.62,c)+.17*pass-.14*sheetShadow);
 vec3 col=mix(vec3(.009,.058,.108),vec3(.013,.66,.689),scatter);
 col+=vec3(.085,.29,.26)*sat(.58*caustic+.28*lace.g+.72*smoothstep(.18,.85,c)+.38*crest);
 col*=.89+.15*low.b+.14*mid.b;
 col+=vec3(.25,.34,.29)*caustic*caustic;
 col=mix(col,refl,sat(.108+.68*fres+.077*nv));
 col+=vec3(1.,.823,.542)*(.32*pow(shine,21.)+.82*pow(shine,138.)+.73*pow(shine,402.))*(1.-.56*sheetShadow);
 col+=vec3(.32,.68,.69)*pow(sat(dot(R,normalize(vec3(.41,.19,-1.)))),95.);
 // The tires open a pair of white, scalloped cuts. The line follows the last part of the steering path.
 float behind=(tire.y-s)*carve.w;
 float drift=x-tire.x+carve.x*clamp(behind,-1.,5.);
 float dx=abs(drift+.12*low.g+.026*mid.r);
 float chord=max(0.,behind+.48);
 float span=chord*(.205+.059*tire.w)+.056;
 float track=abs(dx-span+.049*low.b+min(1.,chord)*(.089*mid.g+.15*tide.r));
 float thick=.125+.19*chord;
 float trail=(1.-smoothstep(.012,thick,track))*smoothstep(-.66,-.16,behind)*(1.-smoothstep(1.1,10.4,chord));
 float cut=exp(-dx*dx/(.009+.083*chord))*smoothstep(-.64,-.25,behind)*(1.-smoothstep(.47,6.1,behind));
 float burst=sat(1.-abs(length(vec2(dx,behind))-carve.z*2.4)*3.)*(1.-carve.z)*carve.y;
 float churn=sat((trail*1.29+cut*.75+burst)*tire.z)*(.71+.31*mid.g+lace.r*.5+.65*low.b+.32*fine.b);
 float foamLine=(1.-smoothstep(.0,2.7,min(s-578.,754.-s)+.8*mid.b+.7*low.b+.83*lace.r));
 float froth=.88*foamLine+.86*smoothstep(.35,.91,caustic*.39+.41*lace.r+.29*tide.r+.93*crest+.14*smoothstep(.1,.55,c)+.39*smoothstep(6.6,11.,-x)+mid.b*.12);
 vec3 white=vec3(.75,.926,.932)+(.065+fine.g*.12+mid.b*.16+low.r*.11);
 col=mix(col,white,sat(froth*.89+churn));
 col=mix(col,vec3(.65,.855,.888),.92*smoothstep(29.,154.,d));
 gl_FragColor=vec4(col,1.);
 }`})
// x is distance across the unrolled wave. Extending the face to the left puts the edge well below the crest.
const waveCols=movie?232:158,waveRows=movie?1032:694,layout=[]
const hydroGrid=grid(waveCols,waveRows,(u,v)=>{
 let s=578+176*v,b=bank(s),r=breadth(s),face=u*(r+20+40)-20
 if(face<=r){
 layout.push(face,0,b,s)
 return track(s,face,-pow(max(0,-face-9.2),2)*.08).toArray()
 }
 let f=(face-r)/40
 layout.push(face,f,b,s)
 return rollingLip(s,f).toArray()
})
hydroGrid.setAttribute('sheet',new T.Float32BufferAttribute(layout,4))
const tubeWave=mesh(world,hydroGrid,hydroMat)
 // The leading edge of the wave is visible in the road reflection.
tubeWave.castShadow=false


// Preserve each throw of water in world coordinates after the tire leaves it.
const jetBuffer=new T.BufferGeometry(),maxJet=movie?4600:2750
for(let [n,d] of [['position',3],['ballistic',4],['droplet',3]])jetBuffer.setAttribute(n,new T.BufferAttribute(new Float32Array(maxJet*d),d).setUsage(T.DynamicDrawUsage))
const jetUniforms={clock:timeU,height:{value:720}}
const jetMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:jetUniforms,
 vertexShader:`
 uniform float clock,height;
 attribute vec4 ballistic;attribute vec3 droplet;
 varying float alpha,size;varying vec3 tint;
 void main(){
 float age=clock-ballistic.w;
 float u=age/max(.0001,droplet.x);
 if(age<0.||u>=1.||droplet.x<=0.){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;return;}
 vec3 pos=position+age*ballistic.xyz;
 pos.y-=7.65*age*age;
 pos.x+=.127*age*sin(droplet.z*42.+age*13.);
 vec4 p=modelViewMatrix*vec4(pos,1.);
 size=droplet.y;
 gl_PointSize=clamp(height*size*(.84+u*.36)/max(.4,-p.z),1.,height*.103);
 alpha=(1.-smoothstep(.41,1.,u))*smoothstep(.25,1.66,-p.z)*(.53+.45*droplet.z);
 tint=mix(vec3(.48,.85,.904),vec3(1.0,1.0,.993),droplet.z);
 gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 varying float alpha,size;varying vec3 tint;
 void main(){
 vec2 a=gl_PointCoord*2.-1.;float q=dot(a,a);
 if(q>=1.)discard;
 float mist=smoothstep(.03,.095,size);
 vec3 col=tint+vec3(.31)*exp(-9.*dot(a+.28,a+.28));
 gl_FragColor=vec4(col,alpha*mix(.84*(1.-smoothstep(.24,1.,q)),.17*(1.-q)*(1.-q),mist));
 }`})
let jetHead=0
const jetSystem=new T.Points(jetBuffer,jetMat)
jetSystem.renderOrder=10;jetSystem.frustumCulled=false;world.add(jetSystem)
function resetSurf(){
 jetBuffer.attributes.droplet.array.fill(0);jetBuffer.attributes.droplet.needsUpdate=true
 jetHead=0
 swell.d=0
}
function kickSurf(p,t){
 let strength=waterPower(p)
 if(strength<.01)return
 if(!p.air&&strength>.04)p.lastWake={tide:swell.d,s:p.s,x:p.x,dx:p.dx,v:p.vel,t,rev,amount:strength}
 let slam=clamp(p.land*3.125)
 let boost=clamp(p.vel/28,.33,1.47),cur=clamp(p.dx/7.6,-1,1)
 let count=Math.floor((movie?43:27)*strength*(1+.88*slam))
 for(let i=0;i<count;i++){
 let k=jetHead++%maxJet,front=i%4===0,j=pick(signs)
 let d=(front?.54:-.53)*rev,z=p.s+d,x=p.x+rnd(-.039,.039)+d*p.dx/max(3,p.vel)
 let start=track(z,x,seaLevel(z,x,t)+.018);if(swell.on)start.z-=swell.d
 let a=bank(z),b=rnd(.32,1.04),power=(1.12+.32*boost+.69*slam)*(front?.76:1)*(.98-.47*j*cur)
 let side=(1.24+4.41*b)*j*power,up=(1.75+rnd(1.32,6.56)*b)*power
 let mist=i%5===1
 jetBuffer.attributes.position.setXYZ(k,start.x,start.y,start.z)
 jetBuffer.attributes.ballistic.setXYZW(k,side*cos(a)-up*sin(a),up*cos(a)+side*sin(a),rev*rnd(-.72,.12)*p.vel,t)
 jetBuffer.attributes.droplet.setXYZ(k,rnd(.16,.42)*(.57+.69*b),(mist?rnd(.082,.43):rnd(.007,.041))*boost,rnd())
 }
}
const ribbonMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:brine,
 vertexShader:`
 varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform float clock;uniform sampler2D foamTex,detail;varying vec2 uv0;
 void main(){
 float y=uv0.y,x=uv0.x;
 vec2 p=vec2(1.85*x-clock*3.6,.41*y-.62*clock);
 vec3 ch=texture2D(detail,p*.56).rgb;
 vec3 a=texture2D(foamTex,p+.068*ch.rb).rgb;
 float l=.62+.28*ch.b+.31*a.r;
 float edge=1.-smoothstep(l-.31,l,y);
 float density=.64*a.r+.39*a.g+.41*ch.g+.22*(1.-y);
 vec3 col=mix(vec3(.19,.708,.77),vec3(.98,1.,.992),smoothstep(.18,.84,density));
 gl_FragColor=vec4(col,edge*(1.-smoothstep(.18,1.,x))*(.16+.78*smoothstep(.12,.79,density)));
 }`})
const ribbons=[]
for(let side of signs)for(let wheel of [-1,1]){
 let g=patchUV(grid(32,6,()=>[0,0,0]),i=>[i%33/32,floor(i/33)/6])
 let m=mesh(world,g,ribbonMat);m.frustumCulled=false;m.castShadow=false;m.renderOrder=8
 ribbons.push({m,side,wheel})
}
// Whitewater folds over the lip and breaks up into windblown mist.
let fallGrid=patchUV(grid(614,18,(u,v)=>{
 let k=578+u*176,q=rollingLip(k,1)
 let on=S(578,624,k)*(1-S(700,754,k))
 q.y-=v*(2.18+on*9.15+.93*sin(k*.86)+.57*cos(k*.38))
 q.x-=v*(1.9+.38*sin(k*.38))+1.55*sin(v*PI)*on
 return q.toArray()
}),i=>[i%615/614,floor(i/615)/18])
const fallMat=new T.ShaderMaterial({uniforms:brine,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
 uniform float clock;varying vec2 sheet;
 void main(){sheet=uv;vec3 p=position;
 p.xy+=vec2(.31*cos(-p.z*.88-clock*3.1),.57*sin(-p.z*.67+clock*3.76));
 p.x+=sheet.y*.27*sin(clock*3.+p.z*2.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`
 uniform float clock;uniform sampler2D foamTex,detail;varying vec2 sheet;
 void main(){
 vec2 uv=vec2(sheet.x*24.+clock*.21,sheet.y*.76-clock*.75);
 vec3 a=texture2D(detail,uv*.27).rgb;
 vec3 b=texture2D(foamTex,uv+a.xy*.11).rgb;
 float f=b.r*.63+a.b*.75+.23;
 float dense=1.-smoothstep(f-.23,f+.062,sheet.y);
 gl_FragColor=vec4(mix(vec3(.23,.71,.765),vec3(.92,1.,1.),smoothstep(.19,.91,f)),dense*min(1.,.39+.61*f));
 }`})
const whiteFall=mesh(world,fallGrid,fallMat)
whiteFall.castShadow=false;whiteFall.renderOrder=7
const billowData=[],billowPos=[]
for(let i=0;i<6000;i++){
 let s=rnd(579,754),p=rollingLip(s,rnd(.954,1))
 billowData.push(rnd(),rnd(.51,1.42),rnd(-1.36,.29));billowPos.push(p.x,p.y,p.z)
}
const mists=new T.BufferGeometry()
mists.setAttribute('position',new T.Float32BufferAttribute(billowPos,3))
mists.setAttribute('seed',new T.Float32BufferAttribute(billowData,3))
const plume=new T.Points(mists,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:jetUniforms,
 vertexShader:`
 uniform float clock,height;attribute vec3 seed;varying float bright;
 void main(){
 float f=fract(seed.x+clock*seed.y);
 vec3 m=position+vec3(seed.z*f*4.2,-f*f*10.86+f*2.15,-3.47*f);
 vec4 pos=viewMatrix*vec4(m,1.);
 gl_Position=projectionMatrix*pos;
 bright=.33*sin(f*3.141593)*smoothstep(1.,7.,-pos.z)*(1.-smoothstep(49.,88.,-pos.z));
 gl_PointSize=clamp(height*(.05+seed.x*seed.x*1.6+f*.23)/max(-pos.z,1.),2.,height*.2);
 }`,
 fragmentShader:`varying float bright;void main(){float v=clamp(1.-2.*length(gl_PointCoord-.5),0.,1.);gl_FragColor=vec4(.84,.972,1.,v*v*bright);}`}))
if(!movie){plume.layers.set(3);whiteFall.layers.set(3)}
plume.renderOrder=9;world.add(plume)
function drawHydro(t,s){
 let lastSpray=P.lastWake
 let age=lastSpray?t-lastSpray.t:1,coast=lastSpray&&age<.52
 let wet=coast?lastSpray.amount*(1-S(.025,.52,age)):waterPower(P),v=coast?lastSpray.v:P.vel,slam=P.land/.32
 let dx=coast?lastSpray.dx:P.dx,ax=coast?lastSpray.x:P.x,as=coast?lastSpray.s+(swell.on?lastSpray.tide-swell.d:0):s,dir=coast?lastSpray.rev:rev
 let bend=clamp(dx/max(v,5),-.8,.8)
 brine.tire.value.set(ax,swell.on?waveLen(as):as,wet,clamp(v/27))
 brine.carve.value.set(bend,P.land>0?1:0,1-slam,dir)
 jetUniforms.height.value=R.domElement.height
 for(let a of Object.values(jetBuffer.attributes))a.needsUpdate=true
 jetSystem.position.z=swell.on?swell.d:0
 jetSystem.visible=s>560&&s<783
 whiteFall.visible=plume.visible=tubeWave.visible=s>388&&s<903
 for(let {m,side,wheel} of ribbons){
 m.visible=wet>.015
 if(!m.visible)continue
 let a=m.geometry.attributes.position
 let power=wet*(1-.46*side*clamp(dx/7.45,-1,1))*(wheel>0?.68:1)*(1+.5*slam)
 for(let i=0;i<33;i++){
 let f=i/32,w=sin(f*PI),h=(.68+.55*S(10,33,v))*power*(.81+.12*sin(35*f-19*t)+.18*cos(9*f-t*9))
 let d=f*min(5.5,v*.208)*(wheel>0?.61:1)-wheel*.527
 let k=as-d*dir
 for(let j=0;j<=6;j++){
 let q=j/6,x=ax-d*bend+side*(.033+f*(1.1+q*2.39)*power+.13*w*q)
 let loc=track(k,x,seaLevel(k,x,t)-.028+q*w*h+.03*q-(coast?age*age*4.3:0))
 a.setXYZ(j*33+i,loc.x,loc.y,loc.z)
 }}
 a.needsUpdate=true
 }
}
