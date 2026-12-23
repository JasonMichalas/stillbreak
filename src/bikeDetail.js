// Bearing races, drivetrain, contact hardware and protective gear
chrome.metalness=.79;chrome.roughness=.21
const frameCoat=new T.MeshStandardMaterial({color:0xf9b735,metalness:.61,roughness:.22})
const latch=new T.MeshStandardMaterial({color:0x374150,metalness:.6,roughness:.38})
const pad=twill(0x151d27)
const seam=twill(0x7d1a09)
const badge=paintMark('VX // 09','#eff2e1','#162229')
const rearLamp=new T.MeshBasicMaterial({color:0xff3711})
const pedals=[]
for(let j of signs){
 let p=group(crank,j*.144,0,j*.171);pedals.push(p)
 axle(p,brightRim,0,0,0,.127,.013)
 for(let q of signs){
 box(p,latch,q*.046,0,0,.014,.021,.111)
 box(p,frameCoat,0,0,.048*q,.098,.021,.014)
 for(let b of [-1,0,1])box(p,chrome,.046*q,.013,.036*b,.004,.006,.007)
 }
 weld(p)
 for(let n=0;n<11;n++)axle(fork,latch,j*(.243+n*.012),.653,.103,.003,.0249)
 tube(fork,brightRim,[[j*.209,.636,.087],[j*.251,.611,.043],[j*.303,.612,.048]],.006)
 tube(fork,rubber,[[j*.191,.63,.089],[j*.17,.59,-.076],[j*.062,.444,-.092],[j*.063,.231,.061],[j*.084,.047,.052]],.004)
 axle(fork,darkAlloy,.056*j,.477,.12,.099,.03)
 for(let q of [-1,1])axle(fork,brightRim,j*.088,.477+.019*q,.119,.024,.006)
 tube(bike,latch,[[.032*j,.71,-.411],[.031*j,.663,-.31],[.033*j,.672,.121],[.065*j,.414,.498]],.005)
 rod(bike,frameCoat,V(j*.063,.354,.46),V(j*.074,.342,.55),.024)
 tube(body,seam,[[j*.18,.12,.064],[j*.146,.23,.094],[j*.199,.413,.086],[j*.14,.491,.056]],.0045)
 tube(body,ivory,[[j*.139,.091,.18],[j*.146,.189,.236],[j*.148,.382,.226],[j*.127,.475,.19]],.004)
 round(body,darkAlloy,j*.112,.114,.238,.042,.039,.037)
 tube(body,pad,[[j*.124,.4,.239],[j*.081,.439,.25],[j*.026,.439,.253]],.012)
 for(let q=0;q<4;q++)round(body,latch,j*.134,.2+q*.055,.246,.033,.014,.019)
 round(body,frameCoat,j*.142,.38,.249,.011,.036,.012).rotation.z=j*.32
 let leg=legs.find(e=>e.j===j),arm=arms.find(e=>e.j===j)
 for(let q=0;q<5;q++){
 box(leg.hand,rubber,j*.072,-.085,.057-q*.045,.013,.013,.027)
 box(leg.hand,ivory,0,.023,-.035-q*.023,.109,.007,.006).rotation.z=.15
 box(arm.hand,rubber,j*.035,.015,.04-q*.019,.035,.057,.015).rotation.z=.15*j
 }
 round(leg.hand,latch,0,-.015,.113,.108,.042,.021)
 round(leg.hand,optic,0,-.015,.125,.061,.011,.004)
 for(let y of [.23,.7])rod(leg.lo,pad,V(0,y,0),V(0,y+.045,0),.087)
 round(leg.top,latch,j*.113,.442,0,.009,.052,.171)
 round(leg.top,frameCoat,j*.119,.443,.045,.009,.055,.022)
 for(let y of [.55,.7,.74])rod(arm.lo,seam,V(0,y,0),V(0,y+.031,0),.072)
 round(arm.lo,pad,0,.11,.041,.14,.29,.118)
 for(let item of [leg,arm])for(let part of [item.top,item.lo,item.hand])weld(part)
 axle(helmet,latch,.157*j,-.041,-.028,.039,.045)
 axle(helmet,brightRim,.181*j,-.041,-.028,.006,.03)
 axle(helmet,rubber,.186*j,-.041,-.028,.009,.018)
 tube(helmet,brightRim,[[j*.16,-.016,-.05],[j*.134,-.048,.116],[j*.073,-.049,.157],[0,-.05,.174]],.004)
 tube(helmet,frameCoat,[[j*.089,.125,-.117],[j*.115,.149,-.033],[j*.109,.136,.091],[j*.064,.069,.158]],.005)
}
for(let wheelGroup of [rear,front]){
 let disc=group(wheelGroup,-.051,0,0)
 ring(disc,brightRim,0,0,0,.073,.008,0,PI/2);ring(disc,darkAlloy,0,0,0,.062,.007,0,PI/2)
 for(let i=0;i<8;i++){
 let a=i*tau/8
 rod(disc,darkAlloy,V(0,0,0),V(0,.068*sin(a),.068*cos(a)),.006)
 axle(disc,chrome,-.005,.044*sin(a),.044*cos(a),.012,.003)
 }
 weld(disc)
 for(let j of signs){
 for(let q=0;q<3;q++){
 let r=.273+q*.009
 ring(wheelGroup,j===1?latch:frameCoat,j*.042,0,0,r,.0018,0,PI/2)}
 for(let i=0;i<54;i++){
 let a=tau*(i+.22*j)/54
 box(wheelGroup,latch,j*.024,.339*sin(a),.339*cos(a),.023,.008,.01).rotation.set(-a,0,.26*j)
 }
 }
 weld(wheelGroup)
}
for(let i=0;i<26;i++){
 let a=tau*i/26
 box(crank,brightRim,.076,.114*sin(a),.114*cos(a),.011,.012,.014).rotation.x=-a
}
rod(bike,frameCoat,V(0,.37,.017),V(0,.697,-.375),.0375)
rod(bike,emberPaint,V(0,.717,-.213),V(0,.738,-.402),.029)
rod(bike,latch,V(0,.38,.094),V(0,.66,.217),.026)
round(bike,frameCoat,0,.74,.255,.118,.013,.167)
tube(body,latch,[[-.079,.466,.19],[-.045,.52,.174],[.046,.52,.174],[.082,.466,.19]],.013)
round(body,badge,0,.248,.273,.157,.041,.006)
round(body,latch,0,.159,.265,.19,.057,.034)
round(body,rearLamp,0,.161,.284,.154,.018,.006)
round(helmet,badge,0,.019,.182,.123,.032,.006)
round(helmet,rearLamp,0,-.037,.181,.122,.009,.004)
for(let i=0;i<7;i++)round(helmet,rubber,.018*(i-3),.181-.002*abs(i-3),-.001,.009,.013,.094)
helmet.children[1].material=darkAlloy;helmet.children[2].material=cockpitGlass
const reflectorGlow=mesh(body,new T.PlaneGeometry(.31,.185),new T.MeshBasicMaterial({map:stamp,transparent:true,color:0xff2e0c,blending:T.AdditiveBlending,opacity:.6,depthWrite:false}),0,.157,.292)
reflectorGlow.castShadow=false
for(let item of [fork,crank,bike,helmet,body])weld(item)
function finesse(t){
 for(let p of pedals)p.rotation.x=-crank.rotation.x
 helmet.rotation.y=P.lean*.47+.048*sin(t*2.7)
 helmet.rotation.z=-body.rotation.z*.61
 reflectorGlow.material.opacity=.58+.16*sin(4*t)
}

