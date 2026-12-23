// Sample the posed meshes on impact, quantise by local cell and throw the resulting coloured blocks.
const cubeLimit=760,shards=new T.InstancedMesh(boxGeo,new T.MeshLambertMaterial({emissive:0x101117}),cubeLimit)
shards.count=0;shards.frustumCulled=false;shards.instanceMatrix.setUsage(T.DynamicDrawUsage)
shards.setColorAt(0,color(0xffffff))
world.add(shards)
let brokenParts=[],hits=0
const chipSource=[]
rig.traverse(m=>{
 if(!m.isMesh||!m.material?.color||m.material.transparent||m.isInstancedMesh)return
 const attr=m.geometry.attributes.position
 if(!attr)return
 let stride=max(1,floor(attr.count/115)),points=[]
 for(let i=0;i<attr.count;i+=stride)points.push(V().fromBufferAttribute(attr,i))
 chipSource.push({m,points})
})
function explode(p){
 let dt=p.fall,side=Math.sign(p.x)||1
 rig.updateMatrixWorld(true)
 const unique=new Map(),tmpPos=V()
 for(let {m,points} of chipSource){
 for(let q of points){
 tmpPos.copy(q).applyMatrix4(m.matrixWorld).sub(rig.position)
 let x=Math.round(tmpPos.x*12),y=Math.round(tmpPos.y*12),z=Math.round(tmpPos.z*12),id=(x+42)*8192+(y+42)*84+z
 if(!unique.has(id))unique.set(id,[x/12,y/12,z/12,m.material.color])
 }}
 const pieces=[]
 let hash=3241
 const j=()=>((hash=Math.imul(hash,1664525)+1013904223>>>0)/4294967296)
 for(let [x,y,z,paint] of unique.values()){
 let impulse=.5+.5*j()
 const r=j()
 let tint=paint.clone().multiplyScalar(1.02+j()*.52)
 if(tint.r+tint.g+tint.b<.14)tint.addScalar(.015+j()*.027)
 if(r<.052)tint.set(0xffaf47)
 if(r>.944)tint.set(0x9fe5ff)
 pieces.push({x,y,z,ox:rig.position.x,oy:rig.position.y,oz:rig.position.z,
  vx:p.dx*.25+x*4.4+(j()-.5)*7.4*impulse,vy:(y-.74)*2.34+2.25+j()*3.24,
  vz:z*3.4+(j()-.5)*6.21-rev*p.vel*.111,
  spin:2+j()*12,rad:.061+j()*.051,h:j(),tint})
 }
 pieces.sort((a,b)=>a.h-b.h)
 brokenParts=pieces.slice(0,cubeLimit)
 brokenParts.forEach((v,i)=>shards.setColorAt(i,v.tint))
 shards.instanceColor.needsUpdate=true
 p.scattered=true
}
function breakRide(p,why){
 if(p.fall)return
 hits++;p.fall=.00001;p.failure=why;p.scattered=false;p.air=p.dive=false
 p.land=0;p.grind=false;p.balance=0;p.vel=max(p.vel,3)
 hit('crumble')
 if(!isSky&&waterAmt(p.s)>.12)hit('splash')
 if(!movie)flash(why)
}
function wreckStep(p,dt){
 p.fall+=dt
 if(p.fall<1.50)return
 let t=clock,v=clamp(p.vel*.61,6,16),forward=keys.has('KeyW')||keys.has('ArrowUp'),hold=[...keys].filter(k=>['KeyW','ArrowUp','ShiftLeft','ShiftRight'].includes(k))
 let to=isSky?checkpoint:p.save,loop=!isSky&&swell.on
 let flow=loop?swell.d:0
 start(to);clock=t
 if(loop){swell.d=flow;P.vel=19.2}
 for(const k of hold)keys.add(k)
 if(forward||movie)P.vel=v
 if(!movie)flash(loop?'Back on the wave':'Back in   /   '+Math.round(to)+' m')
}
function piecesAt(p){
 if(!p.fall){shards.count=0;rig.visible=true;return}
 for(let m of shadows)m.visible=false
 const surf=!isSky&&p.failure==='WASHED OUT'
 if(surf){
  let j=S(0,.224,p.fall)
  rig.position.x+=Math.sign(p.x)*j*.78
  rig.position.y-=.49*j
  rig.rotation.z-=.62*j*Math.sign(p.x)
 }
 let t=surf?(p.fall-.224)*.466:(p.fall-.13)*.438
 if(t<=0){if(!surf)rig.rotation.z-=.44*S(.0,.13,p.fall)*Math.sign(p.x);return}
 if(!p.scattered)explode(p)
 rig.visible=false
 let cnt=0
 for(let q of brokenParts){
 let age=max(0,t-q.h*.04),a=.5*age+1.5*age*age
 let scale=q.rad*(1-S(.36+.105*q.h,.62,age))
 if(scale<.003)continue
 tmp.position.set(q.ox+q.x+q.vx*a,q.oy+q.y+q.vy*a-14.4*a*a,q.oz+q.z+q.vz*a)
 tmp.rotation.set(q.spin*a*.68,a*(q.h*16-8),q.spin*a)
 tmp.scale.setScalar(scale);tmp.updateMatrix()
 shards.setMatrixAt(cnt++,tmp.matrix)
 }
 shards.count=cnt;shards.instanceMatrix.needsUpdate=true
}
function crashView(p,look){
 if(!p.fall)return
 let f=S(.0,.64,p.fall)
 const focus=rig.position.clone().add(V(p.dx*.059,.91,-rev*.31))
 cam.position.lerp(focus.clone().add(V(-Math.sign(p.x)*1.59,1.08+f*.74,rev*3.79)),f*.72)
 look.lerp(focus,f)
}

