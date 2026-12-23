const rig=group(world),pivot=group(rig,0,.79,0),bike=group(pivot,0,-.79,0),fork=group(bike,0,.34,-.53)
const chrome=new T.MeshStandardMaterial({color:0xb8dde3,roughness:.22,metalness:.31}),rubber=0x10141d,caseC=0x243040,orange=0xff4a0b,red=0xe52e07
const cloth=texture(256,256,(c,w,h)=>{c.fillStyle='#eeeeee';c.fillRect(0,0,w,h);for(let i=0;i<256;i+=2){c.fillStyle='rgba(0,0,0,.11)';c.fillRect(0,i,w,1);c.fillRect(i,0,1,h)}})
cloth.repeat.set(3,3)
const twill=c=>new T.MeshStandardMaterial({color:c,map:cloth,roughness:.82,bumpMap:cloth,bumpScale:.001})
const jacket=twill(orange),jeans=twill(0x192331),patina=twill(0x283a4a)
function axle(p,c,x,y,z,len,r){return rod(p,c,V(x-len/2,y,z),V(x+len/2,y,z),r)}
function wheel(parent,y,z){
 let p=group(parent,0,y,z)
 ring(p,rubber,0,0,0,.302,.044,0,PI/2);ring(p,chrome,0,0,0,.26,.014,0,PI/2)
 axle(p,ink,0,0,0,.31,.026)
 for(let j of signs){ring(p,0xc99468,j*.039,0,0,.284,.008,0,PI/2);ring(p,ink,.028*j,0,0,.269,.012,0,PI/2);axle(p,chrome,j*.127,0,0,.096,.022)}
 for(let i=0;i<40;i++){let a=tau*i/40;rod(p,chrome,V(.044*(i%2?1:-1),sin(a+.23)*.04,cos(a+.23)*.04),V(0,sin(a)*.26,cos(a)*.26),.0025)}
 for(let i=0;i<72;i++){let a=i*tau/72;box(p,0x1d2128,0,sin(a)*.345,cos(a)*.345,.052,.016,.005,-a).rotation.x=-a}
 return p
}
const front=wheel(fork,0,0),rear=wheel(bike,.344,.53)
let crank=group(bike,0,.32,.067),stem=V(0,.676,.226),head=V(0,.74,-.42)
for(let j of signs){
 let rearAx=V(j*.068,.344,.53)
 rod(bike,chrome,stem,rearAx,.019);rod(bike,chrome,crank.position,rearAx,.022)
 rod(fork,chrome,V(j*.063,0,0),V(j*.048,.345,.098),.025)
 rod(fork,ink,V(.053*j,.475,.13),V(.218*j,.653,.103),.017)
 axle(fork,rubber,j*.3,.653,.103,.188,.024);axle(fork,gold,j*.21,.653,.103,.022,.026)
 rod(crank,ink,V(j*.091,0,0),V(j*.091,0,j*.171),.017)
 tube(bike,ink,[[.088,.429,.073],[.091,.39,.45],[.091,.344,.585],[.091,.279,.53],[.089,.21,.067],[.088,.32,-.033],[.088,.429,.073]],.009)
}
rod(bike,chrome,crank.position,head,.036);rod(bike,chrome,stem,head,.028);rod(bike,chrome,crank.position,V(0,.78,.26),.024)
round(bike,rubber,0,.776,.257,.16,.076,.248)
rod(fork,ink,V(0,.307,.095),V(0,.485,.13),.04)
axle(fork,chrome,0,.65,.103,.67,.015);axle(fork,chrome,0,.55,.124,.24,.012)
tube(fork,rubber,[[.24,.66,.11],[.28,.45,-.03],[.01,.36,-.11],[-.15,.42,.14]],.006)
ring(crank,ink,.076,0,0,.102,.016,0,PI/2);axle(crank,chrome,0,0,0,.21,.03)
for(let i=0;i<6;i++)rod(crank,gold,V(.075,0,0),V(.075,.1*sin(i*PI/3),.1*cos(i*PI/3)),.011)
const body=group(bike),helmet=group(body,0,.704,-.012)
function profile(p,c,rows,N=24){
 const g=grid(N,rows.length-1,(u,v)=>{let [y,w,d,z=0]=rows[Math.round(v*(rows.length-1))],f=1+.016*sin(u*51+y*18);return [sin(tau*u)*w*f,y,z+cos(tau*u)*d*f]})
 const uv=[];for(let i=0;i<rows.length;i++)for(let j=0;j<=N;j++)uv.push(j/N,i/(rows.length-1))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 let m=mesh(p,g,c);m.material.side=T.DoubleSide;return m
}
profile(body,jacket,[[-.055,0,0],[-.043,.182,.147],[.001,.195,.16],[.056,.167,.144],[.086,.19,.15],[.153,.171,.136],[.253,.203,.146],[.422,.24,.15],[.49,.215,.13],[.546,.11,.094],[.55,0,0]])
oval(body,jeans,0,-.021,0,.18,.124,.13)
oval(body,red,0,.505,.111,.217,.092,.146);oval(body,jacket,0,.49,.133,.214,.079,.148)
round(body,jeans,0,.289,.158,.313,.406,.149)
round(body,patina,0,.26,.234,.255,.258,.047)
for(let j of signs){
 round(body,rubber,j*.118,.28,.261,.025,.296,.009)
 round(body,0x647782,j*.118,.215,.271,.039,.047,.012)
 box(body,ivory,j*.035,.335,.264,.021,.081,.008).rotation.z=j*.66
 tube(body,ink,[[j*.1,.39,.18],[j*.185,.51,.027],[j*.19,.39,-.114],[j*.174,.11,-.109],[j*.114,.121,.189]],.028)
}
round(body,red,0,.166,.268,.108,.028,.009)
oval(helmet,rubber,0,0,0,.154,.177,.176);oval(helmet,0x344452,0,.054,.006,.162,.135,.178)
oval(helmet,0x073244,0,-.023,-.082,.159,.094,.142)
round(helmet,0x172028,0,.078,-.142,.316,.025,.18)
for(let j of signs){
 round(helmet,ink,j*.145,-.079,-.048,.029,.138,.18).rotation.x=.34
 round(helmet,orange,j*.084,.05,.156,.014,.073,.018).rotation.z=-j*.42
 for(let i=0;i<3;i++)round(helmet,0x0b1722,j*(.027+i*.034),.116,.122-i*.014,.021,.035,.038)
}
round(helmet,0xe54412,0,-.036,.176,.173,.016,.013)
const arms=[],legs=[]
function limb(arr,j,colorA,colorB,r1,r2){
 let top=group(bike),lo=group(bike),hand=group(bike)
 for(let [piece,c,r] of [[top,colorA,r1],[lo,colorB,r2]]){
  profile(piece,c,[[0,.54*r,.62*r],[.05,r,r],[.23,1.08*r,r],[.53,r,r],[.71,r*.88,r*.91],[.78,r*.95,r*.91],[.84,r*.83,r*.82],[.95,r*.87,r*.84],[1,r*.48,r*.52]])
  oval(piece,c,0,.066,0,r,.176,r)
 }
 if(arr===arms){
  for(let n of [.25,.39])rod(top,ivory,V(0,n,0),V(0,n+.074,0),r1*1.096)
  rod(lo,rubber,V(0,.836,0),V(0,.99,0),r2*.936)
  round(hand,ivory,0,0,0,.108,.098,.099)
  round(hand,ink,0,.036,.006,.073,.039,.08)
 }else{
  round(top,patina,j*.066,.413,0,.084,.345,.169)
  round(lo,ink,0,.14,-.024,.157,.394,.153)
  round(hand,rubber,0,-.043,-.021,.151,.137,.29)
  round(hand,ivory,0,-.09,-.022,.158,.05,.292);round(hand,red,0,-.025,.112,.105,.055,.033)
  round(hand,ink,0,-.133,-.067,.168,.034,.103)
 }
 arr.push({top,lo,hand,j})
}
for(let j of signs){limb(arms,j,jacket,jacket,.086,.073);limb(legs,j,jeans,jeans,.102,.078)}
function solve({top,lo,hand},a,b,h,L){
 let d=b.clone().sub(a),l=d.length();d.normalize();h.addScaledVector(d,-h.dot(d)).normalize()
 const k=a.clone().lerp(b,.5).addScaledVector(h,sqrt(max(.002,L*L-l*l*.25)))
 for(let [p,A,D] of [[top,a,k],[lo,k,b]]){
  let dir=D.clone().sub(A);p.position.copy(A);p.scale.y=dir.length();p.quaternion.setFromUnitVectors(up,dir.normalize())
 }hand.position.copy(b)
}
const shadows=[-.53,.53,0].map((z,i)=>shade(world,0,0,z,i===2?1.39:.29,i===2?2.12:.7,i===2?.52:1))
function pose(t){
 let {vel,cycle,air,lean,compression,gesture}=P,k=clamp(vel/14),f=air?S(P.trigger||0,1,P.u):0,v=sin(PI*f),a=cycle
 front.rotation.x=rear.rotation.x=-P.dist/.345;crank.rotation.x=a
 let fly=gesture===5||gesture===16
 let spin=gesture===0||gesture===13||gesture===17
 let flare=gesture===12||gesture===13
 let bar=gesture===2||gesture===14||gesture===17
 let bend=compression*.107+.05*v
 body.position.set(.033*sin(a)*k,.924+.069*k+.021*cos(a*2)*k-bend,.143-.058*k+.081*v+(fly?.12*v:0))
 body.rotation.set(-.49-.133*k-.25*bend,.068*sin(a)*k,.049*sin(a)*k-lean*.17)
 if(fly)body.rotation.x-=.4*v
 if(gesture===11)body.rotation.y+=v*.76
 if(gesture===15)body.rotation.z+=.59*v
 if(gesture===10)body.rotation.y-=.53*v
 helmet.rotation.x=-body.rotation.x*.73
 fork.rotation.y=.071*sin(a)*k-.26*lean+(bar?(gesture===14?2:1)*tau*f:0)
 pivot.rotation.set(gesture===1||gesture===12?tau*f:gesture===8?-tau*f:.17*v,spin?tau*f:gesture===4?2*tau*f:gesture===9?PI*v:0,gesture===3||gesture===13?1.27*v:gesture===12?.93*v:.06*v,'YXZ')
 body.updateMatrix();fork.updateMatrix()
 for(let item of legs){let j=item.j,foot=V(j*.134,-j*.171*sin(a)+.127,.067+j*.171*cos(a)+.063).add(crank.position)
  foot.z-=.067
  if(fly)foot.lerp(V(j*(gesture===16?.53:.21),.98,1.03),v)
  if(gesture===10&&j>0)foot.lerp(V(-.44,1,.045),v)
  if(gesture===11)foot.lerp(V(j*.53,.74,.563),v)
  if(gesture===15&&j<0)foot.lerp(V(-.61,.91,.52),v)
  solve(item,V(.122*j,0,.013).applyMatrix4(body.matrix),foot,V(.17*j,.07,-1),.43)
  item.hand.rotation.x=.175*j*sin(a)
 }
 for(let arm of arms){let j=arm.j,tgt=V(j*.283,.669,.107)
 if(gesture===7||gesture===16&&j>0)tgt.lerp(V(j*.83,.98,.17),v).applyMatrix4(fork.matrix);else if(gesture===15&&j>0)tgt.lerp(V(.44,1.45,.077),v).applyMatrix4(fork.matrix);else if(!bar)tgt.applyMatrix4(fork.matrix);else{tgt.add(fork.position);tgt.x+=j*.19*v;tgt.y+=v*.12}
 solve(arm,V(.213*j,.422,0).applyMatrix4(body.matrix),tgt,V(.66*j,-.5,.8),.339)}
}
