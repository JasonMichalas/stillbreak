// The nose points down local -Z. Slices define station, width, height, Y offset.
function shell(p,material,sections,repeat=2,N=44){
 const path=new T.CatmullRomCurve3(sections.map(([z,w,h])=>V(z,w,h)))
 const M=sections.length*4
 let g=grid(N,M,(u,v)=>{
 let v1=v*(sections.length-1),i=min(floor(v1),sections.length-2)
 let q=path.getPoint(v),offset=mix(sections[i][3]||0,sections[i+1][3]||0,v1-i)
 return [sin(u*tau)*q.y,cos(u*tau)*q.z+offset,q.x]
 })
 patchUV(g,i=>[i%(N+1)/N*repeat,g.attributes.position.getZ(i)/6.7])
 return mesh(p,g,material)
}
function foil(p,c,k,sections,thickness=.072){
 const N=32,L=sections.length
 let g=grid(N,L-1,(u,v)=>{
 const [x,y,z,chord]=sections[Math.round(v*(L-1))]
 const a=u*tau,b=(1-cos(a))*.5
 return [k*x,y+thickness*chord*(.9-.59*b)*sin(a),z+chord*b]
 })
 patchUV(g,i=>[g.attributes.position.getX(i)/5,g.attributes.position.getZ(i)/7])
 return mesh(p,g,c)
}
const navred=new T.MeshBasicMaterial({color:0xff360d}),navgreen=new T.MeshBasicMaterial({color:0x00ffca})
const rotorList=[],flapList=[]
const jetTitle=paintMark('A U R E L I A','#1b2a46','#c2c9cb',6)
const serial=paintMark('09','#ffdb86','#192634',1.45)
const lipChrome=brightRim.clone();lipChrome.metalness=.67
const airframePaint=aluminum.clone();airframePaint.color.setHex(0xfafaff);airframePaint.metalness=.28
function engineJet(p,x,y,z,r){
 let hub=group(p,x,y,z);hub.scale.setScalar(r)
 shell(hub,airframePaint,[[-1.21,.99,.99],[-1.14,1.05,1.05],[-.65,1.08,1.08],[.64,1.01,1.01],[1.53,.81,.81]])
 shell(hub,brightRim,[[-1.14,.91,.91],[-1.23,.944,.944],[-1.25,1,1],[-1.14,1.057,1.057]])
 shell(hub,darkAlloy,[[-1.15,.924,.924],[-.69,.86,.86],[.1,.77,.77]])
 shell(hub,darkAlloy,[[1.51,.816,.816],[1.86,.75,.75],[2.13,.554,.554]])
 ring(hub,emberPaint,0,0,-.8,1.082,.04)
 ring(hub,brightRim,0,0,1.85,.743,.023)
 rod(hub,rubber,V(0,0,-.65),V(0,0,.2),.88)
 rod(hub,rubber,V(0,0,1.95),V(0,0,2.13),.55)
 rod(hub,steel,V(0,0,2.12),V(0,0,2.47),.31,.037)
 let fan=group(hub);rotorList.push(fan)
 for(let i=0;i<24;i++){
 let g=grid(5,9,(u,v)=>{
 let angle=i*tau/24+.63*v*v+(u-.5)*.24
 let r=.158+v*.723
 return [sin(angle)*r,cos(angle)*r,-.74+.13*u-.051*v]
 })
 mesh(fan,g,darkAlloy)
 }
 oval(hub,ink,0,0,-.73,.218,.218,.342)
 ring(hub,brightRim,0,0,-.86,.2,.018)
 ring(hub,brightRim,0,0,-1.035,.095,.013)
 weld(fan);weld(hub)
}
function airframe(p){
 let g=group(p)
 shell(g,airframePaint,[[-28,.026,.026,-.66],[-27.8,.56,.42,-.63],[-26,1.86,1.48,-.41],[-23.2,2.69,2.41,-.09],[-20,2.87,2.89],[-13,2.94,2.96],[0,2.94,2.96],[12,2.92,2.95],[16,2.79,2.79,.1],[21,2.1,2.02,.52],[26,1.04,1.11,1.26],[29,.18,.23,1.83]],3)
 for(let j of signs){
 // Trace the shell radius at each cockpit station so the windshield follows the compound nose curvature.
 const map=g.children[0].geometry.attributes.position
 const pt=(i,j)=>V().fromBufferAttribute(map,j*45+i)
 let pane=(a,b)=>{
 let z=-27.52+a*3.74+.79*b, y=.16+b*.84+.11*a
 let t=7
 while(pt(0,t).z<z&&t<38)t++
 let fac=clamp((z-pt(0,t-1).z)/(pt(0,t).z-pt(0,t-1).z))
 let section=i=>pt(i,t-1).lerp(pt(i,t),fac)
 let i=1
 while(section(i).y>y&&i<16)i++
 let p=section(i-1),q=section(i)
 let f=clamp((y-p.y)/(q.y-p.y))
 p.lerp(q,f)
 return V(j*(p.x+.035),p.y,p.z-.032)
 }
 for(let [a,b] of [[.105,.47],[.499,.766],[.799,1.]]){
 let glass=grid(12,5,(u,v)=>pane(a+u*(b-a),v).toArray())
 mesh(g,glass,cockpitGlass)
 for(let row of [0,1])tube(g,brightRim,Array.from({length:10},(_,i)=>pane(mix(a,b,i/9),row).toArray()),.035,12)
 }
  for(let w=-20;w<=16;w++){
 let x=j*(2.926-.018*max(0,abs(w)-14))
 if(![-19,-1,14].includes(w)){
  round(g,brightRim,x,.51,w,.122,.52,.352)
  round(g,cockpitGlass,x+.061*j,.51,w,.09,.43,.294)
 }else{
 round(g,steel,x,.04,w,.14,2.4,1.27)
 round(g,ivory,x+.04*j,.04,w,.14,2.29,1.17)
 round(g,ink,x+.13*j,.53,w,.07,.45,.32)
 box(g,emberPaint,x+.132*j,.03,w,.05,.083,.46)
 }
 }
 box(g,emberPaint,2.84*j,-.74,-2,.092,.156,36)
 box(g,darkAlloy,2.785*j,-.96,-2,.108,.13,36)
 box(g,jetTitle,2.655*j,1.44,-12,.055,.88,7.36)
 foil(g,airframePaint,j,[[1,-.82,-6,12],[5,-.83,-4.7,10.8],[10,-.49,-2,7.1],[19,.7,2.93,4.35],[25,1.77,6.3,2.24],[28,2.67,8.52,1.12],[28.73,3.55,9.33,.12]])
 foil(g,emberPaint,j,[[26.5,2.18,7.37,1.74],[28,2.71,8.48,1.18],[29.1,5.08,10.3,.44]])
 rod(g,brightRim,V(j*3,-.84,-5.43),V(j*25,1.77,6.31),.094)
 for(let i=0;i<5;i++){
 let x=6+3.68*i
 box(g,steel,j*x,-1.24+.141*(x-6),6+.19*(x-6),.25,.25,2.84).rotation.x=.062
 }
 let flap=group(g,15*j,.11,5.42);flap.rotation.y=-j*.218
 foil(flap,aluminum,j,[[-3.2,-.33,0,1.1],[3.2,.43,0,.78]])
 flapList.push([flap,j])
 foil(g,airframePaint,j,[[0,1,17,7.4],[5,1.7,19.5,5.6],[10,2.62,23.5,2.46],[11.3,2.86,24.85,.17]])
 oval(g,j<0?navred:navgreen,j*28.9,4.91,10.36,.166,.146,.24)
 box(g,darkAlloy,j*9,-1.67,-3,.74,2.3,4.32).rotation.x=.11
 engineJet(g,j*9,-3.3,-4.82,1.92)
 }
 let tail=group(g,0,1.82,0);tail.rotation.z=PI*.5
 foil(tail,emberPaint,1,[[0,0,10,16],[3,0,17,9.8],[9.4,0,23,5.26],[9.75,0,23.74,4.14]],.04)
 foil(tail,darkAlloy,1,[[7.9,0,21.5,6.55],[8.65,0,22.26,5.94]],.05)
 oval(g,navred,0,3,-4,.137,.109,.138)
 weld(tail);weld(g)
 return g
}
function dart(){
 let g=group(world)
 shell(g,aluminum,[[-6.9,.012,.012],[-5,.47,.42],[-3.4,.74,.57],[-1.95,.83,.68],[-.55,.93,.74],[1.94,.76,.61],[3.77,.52,.45],[5,.025,.11]],2,32)
 shell(g,cockpitGlass,[[-4.7,.04,.05,.33],[-3,.53,.58,.52],[-2.2,.53,.56,.58],[-1,.48,.42,.55],[.95,.25,.24,.46],[1.9,.01,.01,.45]],1,24)
 for(let z of [-3,-1.39]){
 let arch=grid(20,1,(u,v)=>[.544*cos(u*PI),.54+(.6-(z+3)*.07)*sin(u*PI),z+v*.072])
 mesh(g,arch,brightRim)}
 for(let j of signs){
 foil(g,aluminum,j,[[.41,0,-3.3,6],[1.44,.05,-1.66,4.76],[4.54,.195,2,1.56],[5.41,.331,2.77,.87],[5.53,.39,3.21,.2]],.06)
 foil(g,emberPaint,j,[[3.64,.18,.99,2.55],[4.13,.207,1.51,2.11]],.072)
 foil(g,darkAlloy,j,[[.88,0,2.69,2.77],[3.28,.421,4.53,.765],[3.55,.42,5.08,.12]])
 let fin=group(g,j*1.03,.22,0);fin.rotation.z=j*1.09
 foil(fin,emberPaint,j,[[0,0,.7,3.89],[2.43,0,3.19,1.38],[2.54,0,3.49,.99]])
 foil(fin,darkAlloy,j,[[1.65,0,2.28,2.42],[2.28,0,3.01,1.62]])
 let motor=group(g,j*.966,-.052,0)
 shell(motor,aluminum,[[-2.13,.46,.39],[-1.62,.59,.56],[1.11,.654,.656],[3.29,.62,.585]],1,24)
 shell(motor,darkAlloy,[[3.29,.618,.585],[3.46,.653,.644],[4.46,.52,.52]],1,24)
 for(let z of [-1.4,2.8,3.4,4.23,4.42])ring(motor,z===2.8?emberPaint:brightRim,0,0,z,z>4?.533:.627,.034)
 for(let q=0;q<14;q++){
 let a=q*tau/14
 rod(motor,steel,V(.644*sin(a),.644*cos(a),3.51),V(.514*sin(a),.514*cos(a),4.52),.029)
 }
 rod(motor,ink,V(0,0,-2.14),V(0,0,-1.92),.413)
 ring(motor,blue,0,0,4.447,.421,.047)
 oval(motor,light,0,0,4.467,.334,.334,.121)
 let flame=mesh(motor,new T.ConeGeometry(.38,2.4,20,1,true),new T.MeshBasicMaterial({color:0x59d8ff,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false}),0,0,5.62);flame.rotation.x=PI*.5;flame.castShadow=false
 let shine=new T.Sprite(new T.SpriteMaterial({map:stamp,color:0x52cfff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 shine.position.z=4.78;shine.scale.setScalar(3.4);motor.add(shine)
 oval(g,j===1?navgreen:navred,j*5.387,.39,3.14,.083,.086,.173)
 box(g,serial,j*2.88,.234,1.92,.887,.031,.8)
 rod(g,darkAlloy,V(j*5.37,.362,2.05),V(j*5.37,.362,4.21),.074)
 weld(motor)
 }
 weld(g)
 return g
}
const squad=Array.from({length:3},()=>dart())
function airshow(t,s){
 for(let fan of rotorList)fan.rotation.z=t*1.53
 for(let [m,k] of flapList)m.rotation.x=.1+.16*sin(.68*t+k)
 for(let [i,f] of squad.entries()){
 let k=i===0?1:-1
 let d=(t*25.8+182+i*71)%238-164
 let y=5.1+1.85*sin(t*.71+i*4)+.0023*d*d
 let x=10+.0019*d*d+2.6*sin(.82*t+i)+4.3*sin(.039*d+i)
 let active=isSky?1:S(415,450,s)*(1-S(548,586,s))+S(750,780,s)*(1-S(899,935,s))
 f.visible=d<72&&d>-130&&active>.005
 if(!f.visible)continue
 f.position.set(middle(s)+k*x,slope(s)+y,-s-d)
 f.rotation.set(atan2(.0046*d*25.8+1.314*cos(t*.71+i*4),25.8+P.vel),-k*atan2(.0038*d*25.8+.168*25.8*cos(.039*d+i)+2.13*cos(.82*t+i),25.8+P.vel),k*(.22+.33*sin(t*.82+i)+.21*sin(d*.039+i)),'YXZ')
 f.scale.setScalar(S(-130,-88,d)*(1-S(42,72,d))*active)
 }
}

