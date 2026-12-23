import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const plates={chop:'__ART_chop__',cloud:'__ART_cloud__',metal:'__ART_metal__',stone:'__ART_stone__',surf:'__ART_surf__',rock:'__ART_rock__',stars:'__ART_stars__',deep:'__ART_deep__'}
const imageCache={},pending=[]
function plate(key,linear=false){
 let index=key+(linear?'Linear':'')
 if(!imageCache[index]){
 let m=new T.Texture(),image=new Image()
 pending.push(new Promise((res,rej)=>{image.onload=()=>{m.image=image;m.needsUpdate=true;res(m)};image.onerror=rej}))
 image.src=plates[key];m.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace
 m.wrapS=m.wrapT=T.MirroredRepeatWrapping;m.anisotropy=6;imageCache[index]=m
 }
 return imageCache[index]
}
function weld(p,deep=false){
 const groups=new Map()
 for(let item of [...p.children]){
 if(!item.isMesh||item.isInstancedMesh||item.material.transparent||item.isSkinnedMesh||item.userData.moving)continue
 item.updateMatrix()
 let key=item.material
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(item)
 }
 for(let [key,items] of groups){
 if(items.length<2)continue
 let geo=items.map(m=>{
 let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 if(!geo.attributes.uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2))
 return geo.applyMatrix4(m.matrix)
 })
 let merged=mergeGeometries(geo)
 if(!merged)continue
 for(let i of items)p.remove(i)
 mesh(p,merged,key)
 }
}
function patchUV(g,f){
 const uv=[]
 for(let i=0;i<g.attributes.position.count;i++)uv.push(...f(i))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g
}

