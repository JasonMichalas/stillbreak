// Endless break. Only the distant, fogged-out sections recycle. Positions, air time,
// the foam coordinates and particle birth times stay continuous under the wheels.
const tideWorld=new T.Scene(),fronts=[],blocks=[],visitors=[]
tideWorld.environment=world.environment
tideWorld.environmentIntensity=world.environmentIntensity
tideWorld.background=world.background
tideWorld.fog=new T.FogExp2(0xcedfe4,.0124)
const orbit=(s,l=swell.period)=>s-l*floor(s/l+.5)
const flowU={value:0}
const sharedSurf=[rig,shards,sky,jetSystem,...ribbons.map(a=>a.m),...world.children.filter(m=>m.isLight),sun.target]
let madeCurrent=false
function tideTrack(s,x=0,height=0){
 let u=waveU(s),b=waveB(u)
 return V(waveX(u)+x*cos(b)-height*sin(b),waveY(u)+height*cos(b)+x*sin(b),-s)
}
function curlAmt(u){return .25+.75*S(-.56,.75,.73*sin(2*u-.53)+.57*sin(5*u+.29)+.24*sin(9*u))}
function loopLip(s,f){
 let u=waveU(s),on=curlAmt(u)
 let a=f*(1.55+3.12*on+.113*sin(7*u)+.064*cos(26*u))
 let radius=7.65+.55*sin(14*u+f*5)+.28*sin(36*u+6*f)+.6*cos(3*u)
 let reach=(4.3+8.8*on)*S(.12,1,f)
 let crest=.38*sin(103*u)*pow(f,7)
 return tideTrack(s,8.6+radius*sin(a)-reach,radius*(1-cos(a))+crest)
}
function makeCurrent(){
 if(madeCurrent)return
 madeCurrent=true
 const seaFloor=sea.clone()
 seaFloor.position.y=-4.5
 tideWorld.add(seaFloor)
 const currentMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...brine,offset:flowU},
 vertexShader:waveVertex.replace('uniform float clock;','uniform float clock,offset;')
 .replace('s=sheet.w','s=offset-((modelMatrix*vec4(position,1.)).z+666.)')
 .replace(/float on=[^;]*;/,'float on=1.;')
 .replace('wp=position;','wp=(modelMatrix*vec4(position,1.)).xyz;')
 .replace('strand=sheet;','strand=vec4(sheet.xyz,s);'),
 fragmentShader:hydroMat.fragmentShader
 .replace(/float fold=[^;]*;/,'float u=s*.016362461737;float fold=.25+.75*smoothstep(-.56,.75,.73*sin(2.*u-.53)+.57*sin(5.*u+.29)+.24*sin(9.*u));')
 .replace(/float foamLine=[^;]*;/,'float foamLine=.91*smoothstep(7.51,9.3,abs(x)+.65*mid.g+.5*low.b+.51*lace.r)*(1.-smoothstep(.0,.13,c));')
 .replace('.92*smoothstep(29.,154.,d)','smoothstep(42.,145.,d)')})
 const rainSheet=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...brine,offset:flowU},
 vertexShader:fallMat.vertexShader.replace('uniform float clock;', 'uniform float clock,offset;')
 .replace('vec3 p=position;', 'vec3 p=(modelMatrix*vec4(position,1.)).xyz;float s=offset-(p.z+666.);sheet.x=s*.124/24.;')
 .replace('-p.z*.88','s*.88').replace('-p.z*.67','s*.67').replace('clock*3.+p.z*2.','clock*3.-s*2.'),
 fragmentShader:fallMat.fragmentShader})
 const mistShader=new T.ShaderMaterial({uniforms:jetUniforms,transparent:true,depthWrite:false,
 vertexShader:plume.material.vertexShader.replace('pos=viewMatrix*','pos=modelViewMatrix*'),
 fragmentShader:plume.material.fragmentShader})
 // Sample both sides of each section for shared border normals.
 const nx=movie?222:148,ny=movie?172:106,L=32
 let restore=seed
 for(let k=0;k<swell.period;k+=L){
  let g=group(tideWorld),attr=[]
  let geo=grid(nx,ny+2,(a,v)=>{
   let s=k+L*((v*(ny+2)-1)/ny),x=a*68.6-20,b=waveB(waveU(s))
   let f=max(0,(x-8.6)/40)
   attr.push(x,f,b,s)
   return (f?loopLip(s,f):tideTrack(s,x,-pow(max(0,-x-9.2),2)*.092)).toArray()
  })
  geo.setDrawRange(nx*6,nx*ny*6)
  geo.setAttribute('sheet',new T.Float32BufferAttribute(attr,4))
  let face=new T.Mesh(geo,currentMat)
  g.add(face)
  let nx2=movie?167:104
  let cascade=patchUV(grid(nx2,16,(a,v)=>{
   let s=k+a*L,q=loopLip(s,1),u=waveU(s),on=curlAmt(u)
   q.y-=v*(2.15+on*9.3+.89*sin(53*u)+.46*cos(23*u))
   q.x-=v*(1.9+.38*sin(23*u))+1.55*sin(v*PI)*on
   return q.toArray()
  }),i=>[i%(nx2+1)/nx2,floor(i/(nx2+1))/16])
  let cap=new T.Mesh(cascade,rainSheet)
  cap.renderOrder=7;g.add(cap)
  let mistPos=[],mistSeed=[]
  for(let i=0;i<764;i++){
   let p=loopLip(k+rnd(0,L),rnd(.958,1))
   mistPos.push(p.x,p.y,p.z);mistSeed.push(rnd(),rnd(.52,1.49),rnd(-1.48,.21))
  }
  let fog=new T.BufferGeometry()
  fog.setAttribute('position',new T.Float32BufferAttribute(mistPos,3))
  fog.setAttribute('seed',new T.Float32BufferAttribute(mistSeed,3))
  let haze=new T.Points(fog,mistShader);haze.renderOrder=9;g.add(haze)
  fronts.push({k:k+16,g,cap,haze})
 }
 // Reuse the port's hand-built balconies, shutters, flower boxes, signs and copper domes.
 for(let k=0;k<swell.period;k+=32){
  let row=group(tideWorld)
  let x=-26.5+3*sin(k*.079)
  let j=world.children.length
  zone=422
  if(k===64||k===224) tower(-29,666,0)
  else {
   for(let f=0;f<=(k%96===0?0:1);f++){
    const frontage=x-1.6*f,level=rnd(15,27),site=666+13*f
    build(frontage,site,-1,level)
    frame(frontage-5,0,-site)
    for(let edge of signs){
     for(let h=5.1;h<level-.96;h+=3.53){
      B(0xffe6c6,0,h-.78,edge*5.96,9.92,.17,.28)
      for(let x0 of [-3.34,0,3.34]){
       B(ivory,x0,h+.61,edge*6,1.67,2.38,.11)
       arcBox(sash,0x537a83,x0,h+.61,edge*6.084,1.48,2.19,.113)
       B(ivory,x0,h-.53,edge*6.2,1.89,.16,.44)
      }
     }
    }
   }
   frame(x,1.4,-666)
   let len=k%96===0?13:26,mid=k%96===0?0:-6.5
   arcBox(lime,0xb7b2ac,0,-4.86,mid,5.1,14.4,len)
   for(let h of [1.73,2.42])B(ivory,0,h,mid,5.58,.27,len+.22)
   for(let n=0;n<len;n+=3){
    B(ink,2.63,-3.9,6.1-n,.8,11.67,.51)
    B(0xaa8146,2.63,1.42,6.1-n,.97,.34,.68)
    B(ink,2.26,2.95,6.1-n,.12,1.11,.12)
   }
   B(ink,2.26,3.44,mid,.13,.115,len)
  }
  for(let side of signs){
   for(let z=0;z<3;z++){
    let h=rnd(13,42)
    frame(side*(side<0?54:69)+rnd(-4,4),-12,-666-z*10,0,rnd(-.19,.19))
    B(pick(houses),0,h*.5,0,14,h,9.8)
    B(ivory,0,h,0,14.4,.51,10.06)
    B(glassBlock,0,h*.51,0,14.12,h*.88,9.91)
    for(let n=1;n<4;n++)B(ink,0,h+.89,1.8*n-4,2,.97,2)
   }
  }
  frame();batch()
  for(let m of world.children.slice(j)){row.add(m);m.castShadow=false}
  blocks.push({k,row})
 }
 for(let i of [1,2,3]){
  let guest=littles[i].m.clone()
  guest.scale.setScalar(i===3?1.18:.91)
  tideWorld.add(guest);visitors.push(guest)
 }
 for(let m of squad.slice(0,2)){let a=m.clone();a.scale.setScalar(.81);tideWorld.add(a);visitors.push(a)}
 seed=restore
}
function tideMode(on){
 if(on===swell.on)return
 if(on)makeCurrent()
 swell.on=on;swell.d=0
 const scene=on?tideWorld:world
 for(let m of sharedSurf)scene.add(m)
}
function drawCurrent(t){
 let d=swell.d,at=swell.origin
 flowU.value=d
 for(let {k,g,cap,haze} of fronts){
  let range=orbit(k-d)
  g.position.z=k-at-range
  g.visible=abs(range)<178
  cap.visible=abs(range)<138;haze.visible=abs(range)<111
 }
 for(let {k,row} of blocks){
  let range=orbit(k-d)
  row.position.z=-range
  row.visible=abs(range)<174
 }
 for(let [i,m] of visitors.entries()){
  let jet=i>2
  let r=jet?orbit((i===3?80:109)+46*t-d,382):orbit([43,159,285][i]-t*(2.1+i*.7)-d)
  m.visible=abs(r)<161
  let side=i===1||i===3?1:-1
  let x=jet?side*(9.6+2.7*sin(.91*t+i)):side*(8.1+3*sin(.37*t+i))
  m.position.set(x,jet?22.5+3*sin(.54*t+i)+r*r*.0017:waveY(waveU(d+r))+10.5+1.68*sin(.84*t+i),-at-r)
  if(jet)m.rotation.set(.05+.15*cos(t*.62),.09*cos(.91*t+i),side*(.21+.15*sin(t*.71)))
  else m.rotation.set(.069*cos(t*.64+i),-.62+sin(t*.19+i)*.32,.08*sin(.63*t+i))
  m.scale.setScalar((jet?.81:i===2?1.22:.94)*(1-S(122,159,abs(r))))
 }
 finesse(t);drawHydro(t,at)
 R.render(tideWorld,cam)
}
