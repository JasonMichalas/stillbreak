// Hand-built wall finishes and interior light for the waterfront buildings.
let archSeed=14611
const terraceRand=()=>((archSeed=Math.imul(archSeed,1664525)+1013904223>>>0)/4294967296)
function surfaceCoat(w,h,painter,rough=.76,metal=.02){
 const map=texture(w,h,painter);map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:rough,metalness:metal})
}
function glaze(c,x,y,w,h,tone){
 let sheen=c.createLinearGradient(x,y,x+w,y+h)
 sheen.addColorStop(0,'rgba(250,238,189,.11)');sheen.addColorStop(.4,'rgba(248,216,143,.26)');sheen.addColorStop(1,'rgba(9,24,41,.39)')
 c.fillStyle=tone;c.fillRect(x,y,w,h)
 c.fillStyle=sheen;c.fillRect(x,y,w,h)
}
const lime=surfaceCoat(512,1024,(c,w,h)=>{
 c.fillStyle='#ffedd1';c.fillRect(0,0,w,h)
 for(let i=0;i<23500;i++){
 c.fillStyle=terraceRand()>.33?'rgba(75,38,21,.037)':'rgba(255,244,198,.15)'
 c.fillRect(w*terraceRand(),h*terraceRand(),1+9*terraceRand()**3,1+36*terraceRand()**6)
 }
 for(let i=0;i<24;i++){
 let y=i*43;c.fillStyle='#87462938';c.fillRect(0,y,w,1.3);c.fillStyle='#fff9cead';c.fillRect(0,y+1.3,w,1)
 for(let j=0;j<6;j++){c.fillStyle='#92482d22';c.fillRect(104*j-(i%2)*52,y,1,44)}
 }
 let weather=c.createLinearGradient(0,0,0,h)
 weather.addColorStop(0,'#2a0a0277');weather.addColorStop(.048,'#9b410d23');weather.addColorStop(.65,'#dab96613');weather.addColorStop(1,'#29140aab')
 c.fillStyle=weather;c.fillRect(0,0,w,h)
})
const louver=surfaceCoat(128,512,(c,w,h)=>{
 c.fillStyle='#795640';c.fillRect(0,0,w,h)
 for(let y=10;y<h;y+=17){
 c.fillStyle='#39281b';c.fillRect(5,y,118,16)
 c.fillStyle='#e7d4be';c.fillRect(9,y+6,110,9)
 c.fillStyle='#fff5ca';c.fillRect(9,y+14,110,2)
 }
 for(let x of [1,116]){c.fillStyle='#e2d7b6';c.fillRect(x,0,11,h);c.fillStyle='#fff';c.fillRect(x,0,2,h)}
 for(let y of [0,243,493]){c.fillStyle='#efe2cd';c.fillRect(0,y,w,18);c.fillStyle='#fff8e2';c.fillRect(0,y,w,2)}
 for(let y of [30,452]){c.fillStyle='#130b06';c.fillRect(0,y,68,8);c.fillStyle='#d3a453';c.fillRect(3,y+1,8,6)}
})
const sash=surfaceCoat(224,384,(c,w,h)=>{
 c.fillStyle='#342d2a';c.fillRect(0,0,w,h)
 for(let y=0;y<3;y++)for(let x=0;x<2;x++){
 let left=x*110+5,top=y*126+5
 glaze(c,left,top,104,121,'#e1e4ed')
 c.fillStyle='#10172745';c.fillRect(left,top,104,11);c.fillRect(left,top,4,121)
 for(let j=0;j<7;j++){
 c.fillStyle='rgba(255,241,185,'+(.041+terraceRand()*.13)+')';c.fillRect(left+15*j,top+9,9,109)
 }
 }
},.17,.23)
const boutique=surfaceCoat(192,512,(c,w,h)=>{
 c.fillStyle='#352117';c.fillRect(0,0,w,h)
 for(let k=0;k<4;k++){
 let y=17+k*119
 let glow=c.createRadialGradient(91,y+38,2,91,y+38,109)
 glow.addColorStop(0,'#ffd392');glow.addColorStop(1,'#5e2712')
 c.fillStyle=glow;c.fillRect(5,y,182,106)
 for(let j=0;j<7;j++){
 let x=j*24+11,H=24+terraceRand()*41
 c.fillStyle=['#7b261c','#123c2a','#36261e','#b6844a','#23404c'][floor(terraceRand()*5)]
 c.fillRect(x,y+98-H,16,H);c.fillRect(x+4,y+86-H,7,18)
 c.fillStyle='#ffe2a8';c.fillRect(x+1,y+72,14,12);c.fillRect(x+2,y+97-H,2,H-6)
 }
 c.fillStyle='#ffd385';c.fillRect(4,y+106,184,3)
 }
},.27,.08)
boutique.emissiveMap=boutique.map;boutique.emissive.set(0xbe8858);boutique.emissiveIntensity=.76
const farFront=surfaceCoat(640,896,(c,w,h)=>{
 c.fillStyle='#ead5b6';c.fillRect(0,0,w,h)
 for(let y=0;y<7;y++)for(let x=0;x<5;x++){
 let X=x*128,Y=y*128
 c.fillStyle='#4b312d66';c.fillRect(X,Y,128,12)
 c.fillStyle='#fffae7';c.fillRect(X+24,Y+12,82,104)
 glaze(c,X+29,Y+17,72,94,terraceRand()<.31?'#ffa452':'#152b39')
 c.fillStyle='#46271d';c.fillRect(X+61,Y+19,5,92);c.fillRect(X+30,Y+52,71,5)
 c.fillStyle='#674334';c.fillRect(X+16,Y+72,96,5)
 for(let i=0;i<9;i++)c.fillRect(X+16+i*11,Y+77,3,36)
 c.fillStyle='#ffebc5';c.fillRect(X+8,Y+111,112,8)
 c.fillStyle='#5e3827';c.fillRect(X+9,Y+119,112,5)
 }
},.68)
function arcBox(surface,tint,...args){
 surface.userData.tint=true
 let material=surface,id=zone+'/'+boxGeo.id+'/'+surface.id
 if(!batches.has(id))batches.set(id,{geo:boxGeo,material,M:[],C:[],zone})
 const b=batches.get(id),[x,y,z,w,h,d,rx=0,ry=0,rz=0]=args
 tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
 b.M.push(tmp.matrix.clone().premultiply(root));b.C.push(color(tint))
}
const blooms=new T.IcosahedronGeometry(1,0)
function trimHouse(h,w,awning){
 for(let side of signs){
 let x=side*5.61
 B(0xb2794d,x,.45,.16,.49,.9,.42)
 B(ivory,x,2.38,.165,.29,3.8,.26)
 for(let y of [1.01,3.12,3.44,4.59])B(gold,x,y,.308,.426,.072,.46)
 B(ink,x,3.97,.45,.044,.061,.83)
 B(ink,x,3.86,.836,.26,.067,.25)
 B(light,x,3.62,.836,.205,.415,.194)
 B(ink,x,3.39,.836,.26,.073,.25)
 for(let y=5.28;y<h-.64;y+=.56)B(0xf4ddba,x,y,.075,.52,.52,.19)
 }
 for(let y=4.78;y<h;y+=3.52){
 B(0x89583a,0,y,.09,11.76,.11,.24)
 B(0xffe6be,0,y+.105,.14,11.81,.135,.29)
 }
 for(let y of [.22,h-.34,h-.07])B(ivory,0,y,.093,w+.18,.135,.28)
 for(let j=-10;j<=10;j++)B(0xdeb586,j*.54,h-.26,.2,.26,.24,.28)
}
function balconyDetail(X,y,h){
 B(0xf8dfb4,X,y+1.39,.18,2.43,.123,.414)
 B(0xd19a70,X,y+1.49,.18,2.14,.097,.288)
 B(0x552f28,X,y-1.42,.51,2.71,.095,1.18)
 for(let side of signs){
 B(gold,X+side*1.35,y-.4,1.17,.081,.083,.086)
 B(ink,X+side*1.35,y-.402,.66,.058,.06,1.09)
 B(ink,X+side*1.35,y-.92,1.17,.06,1.09,.061)
 B(0xad7954,X+side*.91,y-1.55,.47,.194,.31,.52,.4)
 }
 if(terraceRand()>.68)return
 B(0x95442f,X+.12,y-.81,1.26,1.55,.28,.31)
 B(0xd67945,X+.12,y-.66,1.26,1.64,.064,.354)
 for(let i=0;i<14;i++){
 let x=X-.54+1.36*terraceRand()
 let a=y-.71+terraceRand()*.281
 part(blooms,terraceRand()<.5?0x3e5924:0x517138,x,a,1.32,.19,.15,.23,terraceRand(),0,terraceRand())
 part(blooms,[0xff5863,0xffeee6,0xf6a456][floor(terraceRand()*3)],x,a+.09,1.48,.083,.089,.092,0,terraceRand(),0)
 }
}
