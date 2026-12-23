let ctx,master,bed,bedVol,rumble,rumbleVol,muted=false,wind,nextSpoke=0,underFilter,buf
function soundStart(){
 if(movie)return
 if(!ctx){
 ctx=new AudioContext()
 master=ctx.createGain();master.gain.value=.78;master.connect(ctx.destination)
 underFilter=ctx.createBiquadFilter();underFilter.type='lowpass';underFilter.frequency.value=18000;underFilter.connect(master)
 bed=new Audio()
 const bytes=Uint8Array.from(atob('__THEME__'.split(',')[1]),s=>s.charCodeAt(0))
 bed.src=URL.createObjectURL(new Blob([bytes],{type:'audio/ogg'}))
 bed.loop=true
 if(rideIndex)bed.addEventListener('loadedmetadata',()=>cueTrack(stations[rideIndex]/16),{once:true})
 bedVol=ctx.createGain();bedVol.gain.value=.72
 ctx.createMediaElementSource(bed).connect(bedVol).connect(underFilter)
 buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 rumble=ctx.createBufferSource();rumble.buffer=buf;rumble.loop=true
 rumbleVol=ctx.createGain();rumbleVol.gain.value=0
 wind=ctx.createBiquadFilter();wind.type='lowpass';wind.frequency.value=450
 rumble.connect(wind).connect(rumbleVol).connect(master);rumble.start()
 }
 if(!isSky&&!waveSound)openWakeAudio();ctx.resume();bed.play().catch(()=>{})
}
function cueTrack(at){if(bed.readyState>0&&Number.isFinite(bed.duration))bed.currentTime=at%bed.duration}
function musicPause(){if(ctx){ctx.suspend();bed.pause()}}
function mute(){if(!ctx)return;muted=!muted;master.gain.setTargetAtTime(muted?0:.78,ctx.currentTime,.015);flash(muted?'Sound off':'Sound on')}
function hit(what){
 if(!ctx)return
 const now=ctx.currentTime
 const tone=(f,f2,g,d,delay=0)=>{
 let a=ctx.createOscillator(),v=ctx.createGain(),t=now+delay
 a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(f2,t+d)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(v).connect(underFilter);a.start(t);a.stop(t+d+.01)
 }
 const hiss=(f,h,g,d)=>{
 let a=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),v=ctx.createGain();a.buffer=buf
 bp.type='bandpass';bp.frequency.setValueAtTime(f,now);bp.frequency.exponentialRampToValueAtTime(h,now+d)
 v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(g,now+.017);v.gain.exponentialRampToValueAtTime(.0001,now+d)
 a.connect(bp).connect(v).connect(master);a.start(now);a.stop(now+d+.03)
 }
 if(what==='flyby'){tone(164,66,.19,1.48);tone(55,38,.22,1.94);hiss(208,2200,.15,1.53)}
 if(what==='splash'){tone(122,38,.26,.24);hiss(454,102,.76,.72);hiss(4011,620,.47,1.24);hiss(9600,3250,.19,.62)}
 if(what==='crumble'){
  hiss(6130,262,.36,.38);tone(126,34,.5,.56)
  for(let i=0;i<14;i++)tone(856+120*(i%4),Math.max(92,410-i*27),.068,.108+i*.006,.072+.019*i)
 }
 if(what==='land'){tone(134,38,.51,.46);hiss(290,3800,.29,.49);tone(393,112,.14,.12,.034);for(let i=0;i<8;i++)tone(450+248*i,989+i*360,.032,.069,i*.028)}
 if(what==='jump'){hiss(343,1962,.13,.72);tone(132,49,.16,.13)}
 if(what==='click')tone(P.grind?689:2106,1228,.032,.018)
 if(what==='whale'){tone(109,55,.21,3.8);tone(224,130,.15,3.42,.51);tone(213,361,.13,2.7,.35)}
 if(what==='bell'){for(let i=0;i<4;i++)tone([294,442,587,740][i],293+147*i,.093,1.98,.11*i)}
 if(what==='wake'){tone(37,161,.23,1.51);tone(91,420,.15,1.24);hiss(2440,320,.29,1.44)}
}
let waveSound
function openWakeAudio(){
 function stream(type,freq,q,pan,rate){
 const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),amp=ctx.createGain(),lr=ctx.createStereoPanner()
 src.buffer=buf;src.loop=true;src.playbackRate.value=rate
 bp.type=type;bp.frequency.value=freq;bp.Q.value=q;lr.pan.value=pan;amp.gain.value=0
 src.connect(bp).connect(amp).connect(lr).connect(master);src.start(0,(pan+1)*1.23)
 return (a,f,n)=>{amp.gain.setTargetAtTime(a,n,.046);bp.frequency.setTargetAtTime(f,n,.061)}
 }
 waveSound=[stream('lowpass',220,1,.08,.51),stream('bandpass',1198,.71,-.78,.818),stream('bandpass',1519,.83,.78,1.12),stream('highpass',6430,.58,.06,1.27),stream('bandpass',426,.91,0,.62)]
}
function audioFrame(){
 if(!ctx)return
 let now=ctx.currentTime,v=P.vel,wet=isSky?0:waterAmt(P.s)
 if(!isSky&&waveSound){
 const t=clock,d=clamp(P.dx/7.1,-1,1),base=S(541,591,P.s)*(1-S(740,787,P.s))
 const cut=waterPower(P),rise=.33*(1+sin(t*3.1))+.29*(1+sin(t*4.9+1))
 const speed=clamp(v/32),grit=.91+.13*sin(t*35)+.12*sin(11*t+.65*sin(17*t))+.08*sin(41.47*t)
 const amp=cut*(.084+speed*.097)*grit
 waveSound[0](base*(.32+.14*rise)+.082*cut,134+44*rise+71*speed,now)
 waveSound[1](amp*(1+.57*d)+base*.019,1140+1540*speed+551*sin(t*4.1),now)
 waveSound[2](amp*(1-.57*d)+base*.017,904+1168*speed+548*sin(t*3.9+1.6),now)
 waveSound[3](cut*(.012+.027*speed+.017*abs(d))*grit,4971+700*sin(t*6.4),now)
 waveSound[4](cut*(.17+.12*abs(d))*grit,317+214*speed+83*sin(t*14.1),now)
 }
 
 wind.frequency.setTargetAtTime(P.dive?428+1681*P.u:P.air?316:P.grind?3610:290+v*22,now,.08)
 rumbleVol.gain.setTargetAtTime(clamp(v/18)*(P.dive?.20:.126*(1-.81*wet)),now,.05)
 underFilter.frequency.setTargetAtTime(P.dive?5732:16000-4750*wet,now,.41)
 bedVol.gain.setTargetAtTime(P.wake>0?.36:P.dive?.54:.75-.19*wet,now,.22)
 if(!P.air&&!P.fall&&wet<.14&&v>2&&now>nextSpoke){nextSpoke=now+.9/v;hit('click')}
}
