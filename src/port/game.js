let P={},clock=0,keys=new Set(),record=false,mode='menu',last=0,bankTime=0,shot=0,pan=0,drag=0,view=0,paused=false
let rideIndex=0,chosen=6,zoom=5.1,flashing=0,trail=new Set(),pace=1,rev=1,showHud=true,turnCam=0
const stations=[0,147,292,414,568,638,754],areas=['Hanging Gardens','Glass Avenue','Drowned Cathedral','Floating Express','Leviathan','Inside the Wave','Inverted Harbor']
const titles=['360','BACKFLIP','BARSPIN','TABLETOP','720','SUPERMAN','BUNNY HOP','NO HANDER','FRONTFLIP','HALF CAB','CAN-CAN','NO FOOTER','FLAIR','SPIN TABLE','DOUBLE BAR','ONE HANDER','STARFISH','TRUCK DRIVER']
function start(s=0){shards.count=0;rig.visible=true;turnCam=0;rev=1;flashing=0;pace=1;P={s,save:s,x:0,turn:0,grindLift:0,grindX:0,wheel:0,dx:0,vel:0,air:false,u:0,lean:0,cycle:0,compression:0,gesture:6,dist:0,y:0,land:0,wake:0,boost:0,last:0};pan=drag=0;clock=0;shot=0;keys.clear();resetFX();resetSurf()}
const fullTake=movie&&Q.has('ride')
const tideTake=movie&&Q.has('endless')
const demoSurf=movie&&Q.has('surfrun')
if(tideTake)tideMode(true)
start(tideTake?swell.origin:demoSurf?539:0)
const step=1/120
function surface(s){
 return deck(s)-slope(s)
}
function jump(g=6,len=.96){
 if(P.air||P.fall)return
 P.trigger=0;P.lip=surface(P.s);P.gesture=g;P.air=true;P.u=0;P.length=len;P.land=0;P.last=clock;P.compression=0;hit('jump')
}
function trick(n){if(n==null)return;chosen=n
 if(P.air&&P.u<.36&&P.gesture===6){P.trigger=P.u;P.gesture=n}
 flash(titles[n])
}
function tick(dt,film=false){
 let p=P,s=p.s
 clock+=dt
 if(p.fall){if(swell.on)swell.d+=p.vel*rev*dt*exp(-p.fall*6.4)
  wreckStep(p,dt);return
 }
 let move=film?1:keys.has('KeyW')||keys.has('ArrowUp')?1:0
 let sprint=keys.has('ShiftLeft')||keys.has('ShiftRight'),brake=keys.has('KeyS')||keys.has('ArrowDown')
 let surf=waterAmt(s),boost=S(570,611,s)*(1-S(711,762,s))
 let speed=film?((demoSurf||fullTake)?16+10*boost:16):brake?0:move?sprint?23+15*boost:15.5+11.5*boost:p.vel*(.75-.32*surf)
 if(fullTake&&s>775){if(p.finalV==null)p.finalV=(960-s)/max(dt,60-clock+dt);speed=p.finalV}
 if(swell.on)speed=film?25.6:brake?0:move?sprint?37:27:19.2
 p.vel=film?speed:ease(p.vel,speed,dt*(brake?3.5:1.55))
 let v=p.vel
 let steer=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 if(film)steer=mix(.48*sin(s*.084)+.48*cos(s*.049),.79*cos((s-590)*.094),S(562,591,s)*(1-S(740,769,s)))
 let failedLine=fullTake&&!swell.on&&!hits&&s>569
 if(failedLine)steer=mix(steer,-1,S(569,585,s))
 steer*=rev
 p.grind=!p.air&&(s<143||s>416&&s<573||s>755)&&keys.has('KeyF')&&abs(p.x)>breadth(s)*.53
 p.grindLift=ease(p.grindLift,p.grind?.7:0,dt*14)
 if(p.grind)steer=0
 p.dx=ease(p.dx,steer*min(v*.79,7.3),dt*(p.air?3:7))
 let r=breadth(s)-(s<101?1.44:s>289&&s<415?3.46:1.04)
 if(!film)r=Infinity
 p.x=film?mix((.93*sin(s*.076)+.54*sin(s*.119))*min(breadth(s)*.42,1.3),2.21*sin((s-590)*.094),S(562,591,s)*(1-S(740,769,s))):clamp(p.x+dt*p.dx,-r,r)
 if(tideTake){
  const u=(clock-.65)*1.13
  p.x=2.98*sin(u)+1.55*sin(.55*u-.49)
  p.dx=3.37*cos(u)+.963*cos(.55*u-.49)
  steer=clamp(p.dx/5.33,-1,1)
  for(const [at,n] of [[2.28,1],[7.42,3],[12.72,0],[16.65,8]])if(clock>=at&&clock-dt<at)jump(n,1.19)
 }
 if(failedLine)p.x=mix(p.x,-.82-10.12*S(577,634,s),S(569,581,s))
 p.lean=ease(p.lean,steer*(.49+.123*surf),dt*6)
 if(!film){
 const width=breadth(s)

 p.grindX=ease(p.grindX,p.grind?Math.sign(p.x)*(width-.19)-p.x:0,13*dt)
 if(p.grind)p.x=clamp(p.x,-width+.3,width-.3)
 turnCam=ease(turnCam,rev===1?0:PI,dt*5.2)
 p.turn=ease(p.turn,rev===1?0:PI,dt*8)
 }
 if(swell.on)swell.d+=dt*v*rev
 else p.s=max(0,p.s+dt*v*rev)
 p.dist+=dt*v;p.cycle-=dt*((move&&!p.air)?min(8,v*.52):0)
 p.land=max(0,p.land-dt)
 p.pitch=ease(p.pitch||0,p.air?.18*Math.cos(PI*p.u)*S(.85,.52,p.u):clamp(atan2(surface(s)-surface(s-.9),.9),-.4,.44),dt*16)
 if(p.air){p.u+=dt/p.length;if(p.u>=1){p.air=false;p.land=.32;if(!film){trail.add(p.gesture);flash(titles[p.gesture]+'   /   '+trail.size+' of 18')} p.u=0;hit(surf>.4?'splash':'land')}}
 for(let [i,[at,h]] of lips.entries())if(s<=at&&p.s>at&&!p.air&&v>3){jump(film?[1,2,3,0,5,1,2,0,4][i]:chosen,1.12+h*.455);p.lip=h}
 if((demoSurf||fullTake)&&s<624&&p.s>=624)jump(1,1.19)
 if(!film||fullTake){
  if(abs(p.x)>breadth(p.s)+(p.air?.35:0)&&!p.grind){
   breakRide(p,s>578&&s<754?'WASHED OUT':'OFF THE EDGE');return
  }
  if(!swell.on&&!p.air&&abs(p.x)<breadth(p.s)-1.25){
   for(const at of [0,63,117,147,211,256,299,354,414,458,518,568,638,698,765,817,876,943]){
    if(rev===1?at>p.save&&p.s>=at&&p.s<at+35:at<p.save&&p.s<=at&&p.s>at-35)p.save=at
   }
  }
 }
 if(!film){
  if(p.s===0&&rev===-1){rev=1;p.vel=0;flash('Rooftop')}
  for(let n of [24,455,604,681,945])if(s<n&&p.s>=n)hit('whale')
  for(let n of [294,330,372,403])if(s<n&&p.s>=n)hit('bell')
  if(s<925&&p.s>=925){p.wake=1.5;hit('wake')}
 }
 p.y=(p.air?4*p.u*(1-p.u)*(p.length*2.56)+(p.lip||0)*S(.46,0,p.u):0)
 p.followHeight=ease(p.followHeight||0,max(p.y,surface(p.s)),dt*9.8)
 p.compression=ease(p.compression,.93*surf*S(0,20,p.vel)*(1-S(0,.27,p.y))+(p.land>0?sin(PI*p.land/.32)*1.36:keys.has('Space')?1:0),dt*29)
 p.wake=max(0,p.wake-dt)
 if(s<580&&p.s>=580&&!p.air&&p.vel>5)hit('splash')
 if(surf>.001)kickSurf(p,clock)
 if(p.s>960&&!film){mode='finish';keys.clear();panel();musicPause()}
}
function draw(film=false){
 let p=P,s=p.s,t=clock,z=bank(s),surf=waterAmt(s),a=atan2(slope(s+1)-slope(s-1),2)
 const lift=surface(s)
 const dh=deck(s)-slope(s),ramp=p.air?max(0,p.lip||0)*S(.14,0,p.u):0
 let [sink,chopPitch,chopRoll]=waterProbe(p,t)
 rig.position.copy(track(s,p.x+p.grindX,max(p.y,lift)+p.grindLift-dh+sink*(1-S(.0,.32,p.y))))
 a+=chopPitch*rev;z+=chopRoll
 a+=p.pitch||0
 rig.rotation.set(a,p.turn-.117*clamp(p.dx/5,-1,1),z-p.lean,'ZXY')
 p.balance=ease(p.balance||0,p.air?0:keys.has('KeyB')?.4:keys.has('KeyN')?-.41:0,.14)
 rig.rotation.x+=p.balance;rig.position.y+=abs(p.balance)*.5
 pose(t)
 for(let [i,m] of shadows.entries()){m.visible=surf<.12;m.position.copy(track(s,p.x+p.grindX,.04));m.position.z+=[-.53,.53,0][i];m.position.y-=[-.53,.53,0][i]*Math.tan(a);m.rotation.set(a,0,z,'ZXY');m.material.opacity=(i===2?.52:1)/(1+p.y*1.6)}
 const offset=film?-.29*sin(s*.025)+.095:pan
 let back=view===1?6.6:view===2?2.81:4.29,ht=view===1?2.73:1.22
 let look=V(p.x*.73+middle(s+3),slope(s)+1.23+(p.followHeight||0)*.58,-s-3)
 let roll=z*.76
 let follow=V(p.x+middle(s),slope(s)+.94+(p.followHeight||0)*.68,-s)
 let high=film?.54*S(24,48,s)*(1-S(85,109,s)):0
 let rot=offset-high*.86-.49*(1-S(4,36,s))
 cam.position.copy(follow).add(V(sin(rot)*back,ht+high*1.71+drag,cos(rot)*back))
 look.x-=sin(rot)*2.65
 look.z+=3*(1-cos(rot))
 look.y+=sin(z)*p.x+.47*S(545,594,s)*(1-S(602,627,s))+.18*(1-S(15,35,s))
 let weight=S(513,580,s)*(1-S(730,762,s))
 if(weight){
 let pivot=rig.position.clone().add(V(-sin(z),cos(z),0).multiplyScalar(1.05))
 cam.position.lerp(pivot.clone().add(V(-sin(z)*1.57,cos(z)*1.57,5.23)),weight)
 look.lerp(pivot.clone().add(V(-sin(z)*.29,cos(z)*.29,-1.7)),weight)
 }
 let groundUnder=slope(-cam.position.z);
 cam.position.y+=groundUnder-slope(s);
 let hill=S(.04,1.94,abs(groundUnder-slope(s)))
 let center=rig.position.clone().add(V(-sin(z)*1.01,cos(z)*1.02,0))
 look.lerp(center,max(hill*.94,.85*clamp(p.y*.35),S(536,558,s)*(1-S(571,597,s))))
 if(film){
 const orbit=S(905,956,s)
 const aim=rig.position.clone().add(V(0,1,0))
 const dir=V(-sin(orbit*2.11)*(6+orbit*3.1),2.1+orbit*.8,cos(orbit*2.11)*(6+orbit*3.1))
 cam.position.lerp(aim.clone().add(dir),S(905,925,s))
 look.lerp(aim,S(906,924,s))
 }
 cam.position.y+=1.36*S(904,913,s)*(1-S(915,923,s));cam.position.y=max(cam.position.y,slope(-cam.position.z)+.38)
 if(!film){
 let photo=mode==='photo',az=pan+turnCam
 const focus=rig.position.clone().add(V(-sin(z)*.92,cos(z)*.92,0))
 const height=photo?drag+.85:ht+drag
 let arm=V(sin(az)*back,height,cos(az)*back)
 if(photo)arm=V(sin(az)*cos(drag)*zoom,sin(drag)*zoom,cos(az)*cos(drag)*zoom)
 if(!photo)arm.applyAxisAngle(V(0,0,1),z)
 let aim=focus.clone().add(arm)
 if(!photo)aim.y+=slope(-aim.z)-slope(s)
 aim.y=max(aim.y,slope(-aim.z)+.28)
 if(photo||rev===-1||turnCam>.005||abs(pan)+abs(drag)>.01){
  let k=photo?1:clamp(abs(pan)*1.5+abs(drag)+turnCam)
  cam.position.lerp(aim,k)
  look.lerp(focus,k)
  roll=photo?0:roll*cos(turnCam)
 }else if(!film){
  let bias=clamp(abs(p.x)/4)
  cam.position.lerp(aim,.8*bias);look.lerp(focus,bias)
 }
 }
 if(mode!=='photo'&&!p.fall&&turnCam<.04&&abs(pan)<.04){
 let target=rig.position.clone().add(V(-.87*sin(z),.87*cos(z),0))
 let gapH=target.y-look.y
 look.y+=clamp(gapH,-1,.0)*.39
 }
 if(mode!=='photo'&&s>561&&s<771){
 const amount=S(561,590,s)*(1-S(744,771,s))*(film?1:1-clamp(abs(pan)+abs(drag)))
 let azimuth=(tideTake?-.45-.74*sin(.83*t)-.19*cos(.39*t):film?-.71+.44*sin((s-590)*.066):-.31-.14*sin(s*.091))+turnCam
 let boom=tideTake?4.12+.6*sin(1.7*t)+.44*sin(.732*t):film?3.76+.55*cos(s*.17):view===1?6.1:view===2?2.36:3.85
 let jumpOffset=sin(PI*p.u)*.67
 let bankAngle=bank(s),ty=(p.followHeight||0)*.62+1.12
 const aim=track(s,p.x,ty-lift)
 let arm=V(sin(azimuth)*boom,(tideTake?.67+.49*sin(.91*t+.9):film?.43+.19*sin(.09*s):view===1?1.26:.53)+jumpOffset,cos(azimuth)*boom)
 arm.applyAxisAngle(V(0,0,1),bankAngle)
 let eye=aim.clone().add(arm),k=-eye.z
 eye.y+=slope(k)-slope(s)
 eye.y=max(eye.y,deck(k)+(eye.x-middle(k))*Math.tan(bank(k))+.45)
 cam.position.lerp(eye,amount)
 look.lerp(aim.clone().add(V(-sin(azimuth)*1.62,-.13+.47*jumpOffset,-cos(azimuth)*1.75)),amount)
 roll=mix(roll,bankAngle*.42*cos(turnCam),amount)
 }
 piecesAt(p);crashView(p,look)
 cam.lookAt(look);cam.rotateZ(roll+.022*p.lean)
 cam.fov=max(56+min(p.vel,26)*.355+4*surf*S(0,23,p.vel),cam.aspect<1?78:56);cam.updateProjectionMatrix()
 sky.position.copy(cam.position);sun.target.position.copy(follow);sun.position.copy(follow).addScaledVector(sunv,87)
 wake.value.copy(rig.position);timeU.value=clock
 if(swell.on)drawCurrent(t)
 else{fx(t,s);features(t,s);weather(t,s)
 reflect(s);R.render(world,cam)}
 if(!movie){
 $('speed').textContent=Math.round(p.vel*3.6)
 $('area').textContent=p.air?titles[p.gesture]:surf>.42&&p.vel>6?(abs(p.dx)>2?'CARVING':'SKIMMING'):p.grind?'PEG GRIND':s<147?'01   /   THE HANGING GARDENS':s<292?'02   /   GLASS AVENUE':s<413?'03   /   THE CATHEDRAL':s<568?'04   /   FLOATING EXPRESS':s<638?'05   /   LEVIATHAN':s<754?'06   /   THE BARREL':'07   /   INVERTED HARBOR'
 if(p.fall)$('area').textContent='WIPEOUT'
 else if(!p.air&&abs(p.x)>breadth(s)-1.21&&!p.grind)$('area').textContent='EDGE'
 if(swell.on&&!p.fall&&!p.air&&abs(p.x)<=breadth(s)-1.21)$('area').textContent='ENDLESS   /   '+Math.floor(p.dist)+' M'
 $('meter').style.width=swell.on?'100%':s/9.6+'%'
 $('trick').textContent=(rev<0?'←  ':'')+titles[p.air?p.gesture:chosen]
 $('flash').style.opacity=clamp((flashing-clock)*3)
 $('wake').style.opacity=.83*clamp(p.wake)
 $('wake').style.transform='scale('+(1-.31*p.wake)+')'
 }
}

function flash(msg){$('flash').textContent=msg;flashing=clock+1.55}
function panel(){
 $('cover').hidden=mode==='play'||mode==='photo';$('hud').hidden=mode!=='play'||!showHud
 $('photo').hidden=mode!=='photo'
 $('go').textContent=mode==='finish'?'Ride again  ↗':mode==='pause'?'Resume  ↗':'Start riding  ↗'
 $('heading').textContent=mode==='finish'?'ONE SECOND':mode==='pause'?'PAUSED':'STILLBREAK'
 $('intro').innerHTML=mode==='finish'?'You reached the crest. '+trail.size+' of 18 moves landed.<br>Choose a district to try another line.':'The city has one second left.<br>Ride the wave before time catches up.'
 $('guide').hidden=true
}
function play(){
 if(mode!=='pause'){start(swell.on?swell.origin:stations[rideIndex]);if(swell.on)P.vel=19.2;if(bed)cueTrack(stations[rideIndex]/16)}
 mode='play';panel();soundStart();last=performance.now()
}
function pause(){
 if(mode==='play'){mode='pause';keys.clear();panel();musicPause()}
 else if(mode==='pause')play()
}
function photo(){
 if(mode==='photo'){mode='play';drag=pan=0;last=performance.now();panel();soundStart();return}
 if(mode==='play'){mode='photo';keys.clear();drag=.26;pan=.4;zoom=5.1;panel();musicPause();draw()}
}
function district(i){
 tideMode(false)
 $('quickSurf').textContent='Ride the wave  ∞'
 rideIndex=(i+7)%7
 $('district').textContent=String(rideIndex+1).padStart(2,'0')+'   /   '+areas[rideIndex]
 mode='menu';start(stations[rideIndex]);panel();draw()
}
$('next').onclick=()=>district(rideIndex+1)
$('prev').onclick=()=>district(rideIndex-1)
$('go').onclick=play
$('quickSurf').onclick=()=>{
 if(swell.on){district(0);return}
 tideMode(true);mode='menu';$('quickSurf').textContent='City ride';$('district').textContent='∞   /   Endless wave';play();flash('Endless wave')
}
$('guideButton').onclick=()=>{$('guide').hidden=false}
$('close').onclick=()=>{$('guide').hidden=true}
$('moves').innerHTML=titles.map((n,i)=>'<button data-index="'+i+'"><i>'+ (i<10?i:'⇧ '+(i-10))+'</i>'+n+'</button>').join('')
for(let el of $('moves').children)el.onclick=()=>{trick(+el.dataset.index);$('guide').hidden=true;play()}
function press(k,shift){
 if(k==='KeyP'){photo();return}
 if(k==='Escape'){if(!$('guide').hidden){$('guide').hidden=true;return}if(mode==='photo')photo();else pause();return}
 if(mode!=='play'&&mode!=='photo'&&['Enter','KeyW','Space'].includes(k))play()
 if(mode!=='play')return
 keys.add(k)
 if(P.fall&&k!=='KeyR')return
 if(k==='KeyR'){const keep=[...keys].filter(k=>['KeyW','ArrowUp','ShiftLeft','ShiftRight'].includes(k));start(swell.on?swell.origin:stations[rideIndex]);if(swell.on)P.vel=19.2;for(let key of keep)keys.add(key);flash('Reset')}
 if(k==='KeyC'){view=(view+1)%3;pan=drag=0}
 if(k==='KeyT'){P.wake=1.5;hit('wake');flash('Time wake')}
 if(k==='KeyH'){showHud=!showHud;panel()}
 if(k==='KeyM')mute()
 if(k==='KeyV'&&!P.air){rev*=-1;P.vel*=.21;pan=drag=0;flash('Turn around')}
 if(k==='KeyG'){pause();$('guide').hidden=false}
 if(k==='KeyL'){pace=pace===1?.4:1;flash(pace===1?'Full speed':'Slow motion')}
 if(k.startsWith('Digit'))trick((Number(k[5])+(shift?10:0))%18)
 if(k==='KeyQ'&&P.air)trick(1);if(k==='KeyE'&&P.air)trick(0)
}
function release(k){
 if(keys.has('Space')&&k==='Space'&&mode==='play')jump(keys.has('KeyQ')?1:keys.has('KeyE')?0:chosen,1.19)
 keys.delete(k)
}
addEventListener('keydown',e=>{if(e.repeat)return;if(['Space','Enter','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();press(e.code,e.shiftKey)})
addEventListener('keyup',e=>release(e.code))
addEventListener('blur',()=>{keys.clear();if(mode==='play'&&!movie)pause()})
for(let node of document.querySelectorAll('[data-k]')){
 node.onpointerdown=e=>{e.preventDefault();node.setPointerCapture(e.pointerId);if(node.dataset.k==='pause')pause();else if(node.dataset.k==='move')trick((chosen+1)%18);else press(node.dataset.k)}
 node.onlostpointercapture=()=>release(node.dataset.k)
}
R.domElement.onpointermove=e=>{if(e.buttons===1){pan-=e.movementX*.006;drag=clamp(drag+e.movementY*.01,-1.2,mode==='photo'?1.5:4);if(mode==='photo')draw()}}
R.domElement.onwheel=e=>{if(mode==='photo'){zoom=clamp(zoom+.012*e.deltaY,1.7,22);draw()}else if(mode==='play')trick((chosen+18+Math.sign(e.deltaY))%18)}
R.domElement.onpointerdown=e=>{if(e.button===0&&mode==='play'&&P.air&&P.u<.32)trick(floor(rnd(0,6)));if(e.button===2)keys.add('KeyB')}
R.domElement.onpointerup=()=>keys.delete('KeyB')
oncontextmenu=e=>e.preventDefault()
function loop(n){
 let dt=min(.08,(n-last)/1000);last=n
 if(mode==='play'){
 bankTime+=dt*(P.fall?1:pace)
 while(bankTime>=step&&mode==='play'){tick(step);bankTime-=step}
 draw();audioFrame()}
 requestAnimationFrame(loop)
}
let cursor=0
if(movie)window.shot=(k)=>{if(cursor>k){hits=0;if(tideTake)tideMode(true)
start(tideTake?swell.origin:demoSurf?539:0);cursor=0}
 if(k===0&&tideTake){P.vel=25.6;P.x=-3.19;P.lean=.38}
 if(k===0&&!tideTake){P.vel=16;P.x=(.93*sin(P.s*.076)+.54*sin(P.s*.119))*min(breadth(P.s)*.42,1.3)}
 while(cursor<k){tick(step,true);tick(step,true);cursor++}
 draw(true);return [P.s,R.info.render.calls,R.info.render.triangles,hits,shards.count,P.x]}
if(Q.has('test'))window.inspectRide=()=>({mode,travel:swell.d,dist:P.dist,endless:swell.on,fall:P.fall,hits,broken:shards.count,save:P.save,why:P.failure,s:P.s,vel:P.vel,x:P.x,rev,gesture:P.gesture,air:P.air,chosen,landed:[...trail],audio:ctx?.state,theme:bed?.currentTime,wake:P.wake,jet:jetHead,wet:waterPower(P),pos:rig.position.toArray()})
addEventListener('resize',()=>{if(mode!=='play')draw()})
Promise.all(pending).then(()=>{
 panel();draw();window.ready=true
 document.getElementById('wait').remove()
 
if(!movie)requestAnimationFrame(loop)
 }).catch(e=>{document.getElementById('wait').textContent='Unable to load. Enable WebGL 2 and reload.';console.error(e)})
