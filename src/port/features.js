// The wake is made of small sheets, broken beads and larger intersecting arcs.
const sprayMat=new T.MeshBasicMaterial({color:0xb6f8ff,transparent:true,opacity:.64,depthWrite:false})
const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),sprayMat,376)
spray.frustumCulled=false;world.add(spray)
const beads=Array.from({length:376},()=>[rnd(),pick(signs),rnd(.12,1),rnd(),rnd(.006,.026)])
const fish=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshStandardMaterial({roughness:.27,metalness:.18}),920)
const tails=new T.InstancedMesh(new T.ConeGeometry(1,1,3),plain,920)
fish.frustumCulled=tails.frustumCulled=false
let school=[]
for(let i=0;i<920;i++){
 let k=[35,83,234,316,348,405,533,593,629,650,697,725,776,912,964][i%15],b=(i%15)%2?1:-1
 let r=rnd(.1,.24),s=k+rnd(-8,8),x=middle(s)+rnd(-11,11)
 let y=slope(s)+rnd(4.5,7.4)+1.4*cos(x*.39+s*.31)
 if(k>516&&k<749||k>900)y+=6
 school.push({x,y,s,b,r})
 let c=pick([0x398092,0x76b7bd,0x99deea,0xff8844,0xffb03a])
 school[i].tint=color(c);fish.setColorAt(i,color(c));tails.setColorAt(i,color(c))
}
if(!movie){fish.layers.set(3);tails.layers.set(3)}
world.add(fish,tails)
const fans=[]
for(let [s,x,y,r] of [[782,8,34,9],[829,-4,36,8],[941,0,71,7]]){
 let p=group(world,x,y,-s);fans.push({p,s})
 let brass=new T.MeshStandardMaterial({color:0xa96a3d,roughness:.31,metalness:.32})
 rod(p,ink,V(0,0,-13),V(),1.1);oval(p,brass,0,0,0,1.64,1.64,2.1)
 ring(p,gold,0,0,1.13,1.22,.13)
 for(let i=0;i<6;i++){
 let blade=group(p);blade.rotation.z=tau*i/6
 brass.side=T.DoubleSide
 mesh(blade,grid(18,18,(u,v)=>{let w=(.086+.171*v)*r*pow(sin(PI*v),.64);return [r*(.36*v*v-.039)+w*cos(u*tau),r*(.11+.88*v),r*.04*sin(u*tau)*sin(v*PI)+w*cos(u*tau)*(.83-.44*v)]}),brass)
 rod(blade,chrome,V(0,1.15,0),V(0,1.54,0),.34)
 }
}
const liner=airframe(world)
 liner.rotation.set(.16,-1.34,.14)
 liner.position.set(0,53,-875)
 // Broken frames of the seafront arcade and suspended fresco glass.
zone=89
for(let s of [297,322,358,398]){
 frame(middle(s),s>390?13:10.1,-s)
 for(let i=0;i<48;i++){
 let a=i*tau/48
 for(let r of [2.41,2.85,3.28]){
 B(i%2?gold:ivory,r*sin(a),r*cos(a),0,r*.139,.082,.14,0,0,-a)
 B([0xcc5523,0x42c8e8,0x33b6bb,0xffb343,0x213662][i%5],r*sin(a),r*cos(a),-.19,r*.12,.34,.051,0,0,-a)
 }
 if(i%3===0)B(gold,sin(a)*1.41,cos(a)*1.41,0,.071,2.78,.11,0,0,-a)
 }
}
for(let s of [137,164,217,247,276,425,521,572,760,862,922]){
 frame(middle(s),slope(s),-s)
 for(let j of signs){
 let r=breadth(s)+1.53
 for(let i=0;i<39;i++)B(pick([ivory,brick,ink,steel]),j*(r+rnd(-.3,4)),rnd(1.7,12),rnd(-6,6),rnd(.1,.81),rnd(.06,.41),rnd(.17,.8),rnd(-3,3),rnd(-2,2),rnd(-1,1))
 }
}
for(let s=749;s<924;s+=8){
 frame(middle(s),slope(s),-s)
 for(let j of signs){
 let l=floor(rnd(1,4)),r=13.7+rnd(-1,3)
 for(let k=0;k<l;k++){
 let h=2.76*k+rnd(.2,1.2)
 B(pick(containerColors),j*r,h,0,3.85,2.67,7.89)
 for(let m=-8;m<=8;m++)B(ink,j*(r-1.94),h,m*.44,.153,2.61,.062)
 }
 }
}
for(let s=212;s<286;s+=14){
 frame(middle(s),0,-s)
 for(let i=0;i<27;i++) {
 let t=(i-13)/13
 B(ink,10*t,6.11+t*t*1.04,0,.81,.039,.037,0,0,.21*t)
 if(i%2===0){C(ink,t*10,5.94+t*t,.0,.035,.28,.035);C(light,t*10,5.78+t*t,0,.14,.19,.14)}
 }
}
frame();batch()
// The curling sheet shares the road's curved coordinate system.

const gliders=[]
for(let j=0;j<7;j++){
 const m=group(world)
 let body=mesh(m,grid(32,12,(u,v)=>{
 let x=u*2-1,w=1-abs(x)
 return [x*4, .45*sin(x*PI)**2-.22*v,2.4*(v-.5)*w+1.4*abs(x)]}),new T.MeshStandardMaterial({color:0x114e65,side:T.DoubleSide,roughness:.27}))
 body.material.onBeforeCompile=sh=>{
 sh.uniforms.tex={value:noise}
 sh.vertexShader='varying vec3 localPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;')
 sh.fragmentShader='varying vec3 localPos;uniform sampler2D tex;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float pearl=texture2D(tex,localPos.xz*.014).r;
 float band=abs(sin(abs(localPos.x)*6.7+localPos.z*5.+sin(localPos.z*7.)));
 diffuseColor.rgb+=vec3(.11,.41,.38)*(smoothstep(.88,1.,band)*.33+smoothstep(.73,.975,pearl));
 if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.62,.65),.62);
 `)
 }
 let outline=tube(m,blue,[[-4,0,1.4],[-2,.45,.1],[0,0,-1.2],[2,.45,.1],[4,0,1.4]],.032)
 oval(m,0x0b243c,0,0,0,.61,.32,1.52)
 tube(m,ink,[[0,0,1],[0,.2,2.1],[.18,.06,3.8],[.16,-.32,5]],.059)
 for(let k of signs)oval(m,light,.4*k,.17,-.87,.071,.066,.14)
 for(let g of [body,outline]){g.geometry.userData.pos=g.geometry.attributes.position.array.slice()}
 gliders.push({m,body,outline})
}
function barrel(t,s){
 drawHydro(t,s)
 gliders.forEach(({m,body,outline},j)=>{
 let d=((t*16+j*25)%175)-45
 let x=(j%2?1:-1)*(5.2+sin(t*.72+j)*1.6+abs(d)*.11)
 m.visible=s<133||s>410&&s<605||s>737
 if(!m.visible)return
 m.position.set(middle(s)+x,slope(s)+4.75+1.4*sin(j+t*.75)+abs(d)*.073,-s-d)
 m.rotation.set(.16,.18*sin(t+j),.4*sin(j+t*.72))
 m.scale.setScalar((.54+.15*(j%4))*S(-45,-24,d)*(1-S(74,128,d))*(1-S(105,133,s)+S(410,452,s)*(1-S(567,605,s))+S(737,771,s)))
 for(let g of [body,outline]){
 let a=g.geometry.attributes.position,b=g.geometry.userData.pos
 for(let i=0;i<a.count;i++)a.setY(i,b[3*i+1]+.12*a.getX(i)**2*sin(t*2.55+j-abs(a.getX(i))*.51))
 a.needsUpdate=true
 }
 })
}

function features(t,s){
 barrel(t,s)
 let v=P.vel,h=P.y; spray.visible=waterAmt(s)<.18
 let i=0
 for(let [age,j,f,d,r] of beads){
 let u=(t*2.7+age)%1
 let speed=clamp(v/11)*(1-clamp(h*2)),impact=P.land>0?sin(PI*P.land/.32)*2.1:0
 let q=(1-waterAmt(s))*(1.6*impact+P.wake+speed*.45)
 let loc=track(s-.55-u*min(4.5,v*.32),P.x+j*u*f*q*.56,.038+4*u*(1-u)*d*d*.51*q)
 tmp.position.copy(loc);let k=(1-u)*r*min(1.83,q)
 tmp.scale.set(k,k,k*(1+v*.09));tmp.rotation.set(.09,u*j,0);tmp.updateMatrix();spray.setMatrixAt(i++,tmp.matrix)
 }
 spray.instanceMatrix.needsUpdate=true
 let idx=0
 for(let i=0;i<school.length;i++){
 let a=school[i],d=s-a.s,k=S(-21,6,d)
 if(!movie&&abs(d)>146)continue
 let x=a.x+a.b*(k*3+sin(t*.72+i)*.22),y=a.y+k*.77*cos(t+i);if(s>919)y-=S(922,955,s)*4.7
 tmp.position.set(x,y,-a.s);tmp.scale.set(a.r,a.r*.35,a.r*.206);tmp.rotation.set(0,sin(i+t*2)*.23,cos(i+t)*.12);tmp.updateMatrix();fish.setMatrixAt(idx,tmp.matrix);if(!movie)fish.setColorAt(idx,a.tint)
 tmp.position.x-=a.b*a.r*1.16;tmp.scale.set(a.r*.47,a.r*.7,a.r*.19);tmp.rotation.set(0,0,-a.b*PI/2);tmp.updateMatrix();tails.setMatrixAt(idx,tmp.matrix);if(!movie)tails.setColorAt(idx,a.tint);idx++
 }
 fish.count=tails.count=idx
 if(!movie)fish.instanceColor.needsUpdate=tails.instanceColor.needsUpdate=true
 fish.instanceMatrix.needsUpdate=tails.instanceMatrix.needsUpdate=true
 for(let {p,s:k} of fans)p.rotation.z=.03*k+1.6*S(-44,2,s-k)+1.34*S(922,956,s)
 liner.position.y=57+sin(t*.71)-1.9*S(813,884,s);liner.rotation.z=.065-.126*S(832,899,s);liner.position.x=-6+15*S(760,925,s);liner.visible=s>620
}



