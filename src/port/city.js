// The rider stays near the local origin on the infinite wave. The scenery advances in metres.
const swell={on:false,d:0,period:384,origin:666}
const waveU=s=>tau*s/swell.period
const waveY=u=>8+2.08*sin(2*u-.53)+.98*sin(4*u-.3)+.49*sin(7*u+.64)+.22*cos(11*u)
const waveX=u=>3.16*sin(u*2)+1.55*sin(5*u+.38)
const waveB=u=>.264+.129*sin(u*4-1.6)+.081*sin(7*u-.9)+.052*sin(u*9)
const waveLen=s=>swell.d+s-swell.origin
const slope=s=>swell.on?waveY(waveU(waveLen(s))):46-46*S(45,161,s)+14*S(384,453,s)-11*S(549,607,s)+19*S(718,776,s)+32*S(840,933,s)
const middle=s=>swell.on?waveX(waveU(waveLen(s))):3*sin(s*.035)+2*sin(s*.072)-5*S(752,800,s)
const bank=s=>swell.on?waveB(waveU(waveLen(s))):(.39+.135*sin(s*.093)+.1*cos(s*.047))*S(578,627,s)*(1-S(697,751,s))
const breadth=s=>swell.on?8.6:6.4+3.1*S(110,159,s)-6.3*S(409,450,s)+5.4*S(540,588,s)
const lips=[[46,1.31],[173,.73],[283,1.23],[382,1.1],[487,.73],[546,1.47],[728,1.22],[838,1.12],[914,2.8]]
const deck=s=>swell.on?slope(s):slope(s)+lips.reduce((a,[x,h])=>a+(s>=x-7&&s<=x+.36?h*pow(clamp((s-x+7)/7),1.68):s>x+.36&&s<x+6?h*S(x+6,x+.36,s):0),0)
const track=(s,x,y=0)=>{let b=bank(s);return V(middle(s)+cos(b)*x-sin(b)*y,deck(s)+sin(b)*x+cos(b)*y,-s)}
const asphalt=plate('stone')
const tiles=new T.MeshStandardMaterial({map:asphalt,roughness:.42,bumpMap:asphalt,bumpScale:.008,side:T.DoubleSide})
const slate=tiles.clone();slate.color.set(0x727d86);slate.roughness=.21
const glass=tiles.clone();glass.color.set(0x8bc4ce);glass.roughness=.17
const deckGroup=group(world)
for(let s=-22;s<1010;s+=8){
 if(s>=578&&s<754)continue
 let g=grid(12,40,(i,j)=>{let k=s+8*j;return track(k,(i*2-1)*breadth(k)).toArray()})
 let uv=[];for(let i=0;i<g.attributes.position.count;i++){let p=V().fromBufferAttribute(g.attributes.position,i);uv.push((i%13-6)*breadth(-p.z)/21,-p.z/5.6)}
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 let m=mesh(deckGroup,g,s<116?tiles:slate);m.castShadow=false
}
const garage=texture(512,512,(c,w,h)=>{
 c.fillStyle='#221d27';c.fillRect(0,0,w,h)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 let x=i*64,y=j*64;c.fillStyle=pick(['#ffc074','#f89e4a','#323340','#47606a','#413332']);c.fillRect(x+3,y+8,56,52)
 c.fillStyle='#211f27';c.fillRect(x+30,y,3,64);c.fillRect(x,y+20,64,3)
 }
})
const houses=[0xffe6bc,0xe29b69,0xb65f4c,0xeca44d,0xf5cda9,0xaac6c5,0xf5f2d5,0xd18c66]
const win=[0x243b4c,0x2d4d59,0x364856,0x374051,0x444154,0xffc777]
const glassBlock=farFront
zone=-1
for(let j=-4;j<67;j++)for(let k=-13;k<=4;k++){
 let x=k*17+rnd(-2,2),s=j*17+rnd(-2,2)
 if(abs(x)<24||x>39&&s>90)continue
 let w=rnd(11,17),d=rnd(11,17),h=rnd(10,38)+(x<-125?rnd(0,56):0)
 if(s>355&&s<750)h*=.52;if(s<110&&x>-128)h*=.95
 frame(x,-8,-s,0,rnd(-.19,.19))
 B(pick(houses),0,h/2,0,w,h,d)
 B(ivory,0,h,0,w+.5,.43,d+.5)
 for(let a=0;a<3;a++)B(pick([ivory,steel,brick]),rnd(-4,4),h+.86,rnd(-4,4),rnd(1,4),1.64,2)
 if(j%3===0)C(steel,0,h+3,0,.1,6,.1)
 if(k%3===0||rnd()<.56)B(glassBlock,0,h*.53,0,w+.14,h*.82,d+.11)
 else for(let v=3;v<h-1;v+=3.4){
 B(pick(win),0,v,0,w+.04,1.63,d+.04);B(ivory,0,v-1,0,w+.34,.29,d+.34)}
 if(abs(x)<64){
 for(let f=3;f<h;f+=3.4){
 B(0xcaaf90,0,f,0,w+.18,.176,d+.16)
 for(let j of signs){B(ink,j*(w*.5+.147),f-.42,0,.083,.045,d+.22)
 for(let l=-3;l<=3;l++)B(ink,j*(w*.5+.134),f-.86,l*d*.119,.111,1.71,.133)}
 }
 for(let q of signs)B(0xc08d5f,q*w*.483,h+.46,0,.27,.68,d+.29)
}
 for(let t=-1;t<=1;t++)B(ivory,w*.29*t,h/2,0, .48,h,d+.44)
}
const names=['LIMONE','CAFFÈ 18','PORTO','MIRAGE','FIORI','DOLCE','ARCADIA','CINEMA','MARE','AURELIA','OSTERIA']
function build(x,s,j,h){
 frame(x,slope(s),-s,0,-j*PI/2);h-=slope(s);let c=pick(houses),awning=pick([brick,teal,0xe7a421]),w=11.8
 arcBox(lime,c,0,h*.5-3,-5,w,h+6,10);trimHouse(h,w,awning);B(ivory,0,h,-5,w+.44,.47,10.45)
 for(let i=-1;i<2;i++){
  B(pick([steel,ivory]),3.4*i,h+.67,-4,2,1.44,2)
  for(let y=6;y<h-1;y+=3.52){
   let X=i*3.47
   B(ivory,X,y,.04,1.97,2.63,.19);arcBox(sash,pick(win),X,y,.15,1.69,2.38,.094);balconyDetail(X,y,h)
   B(ivory,X,y,.235,.076,2.4,.076)
   for(let z of signs)arcBox(louver,awning,X+z*1.12,y,.12,.43,2.37,.19)
   B(ivory,X,y-1.28,.55,2.89,.2,1.4)
   B(ink,X,y-.4,1.18,2.85,.074,.07)
   for(let l=-4;l<=4;l++)B(ink,X+l*.338,y-.8,1.18,.042,.85,.047)
   if(rnd()<.42){B(brick,X-.5,y-.83,.73,1.34,.57,.53);B(0x495635,X-.51,y-.46,.73,1.47,.38,.59)}
  }
 }
 B(ink,0,1.93,.041,11.38,4.11,.22)
 for(let k=-4;k<=4;k++){
 let X=k*1.2;B(boutique,X,1.56,.21,1.04,3.06,.09)
 for(let t=0;t<3;t++){B(0xbe7e4f,X,.4+t*.81,.32,1.11,.088,.36)
 for(let l=-1;l<=1;l++){let tone=pick(houses),size=rnd(.19,.62);if(l===0)B(tone,X+l*.29,.52+t*.81,.33,.16,size*.6,.175)}}
 B(light,X,2.96,.28,1,.082,.12)
 }
 for(let k=-9;k<=9;k++){B(k%2?awning:ivory,k*.59,3.33,1,.59,.14,1.86,.31);B(k%2?awning:ivory,k*.59,3.01,1.86,.59,.31,.095)}
 B(ink,0,4,.11,8.12,1.12,.28);label(pick(names),0,4,.31,7.83,.97);for(let x of [-3.76,3.76])B(gold,x,4,.365,.061,.84,.05)
}
const leafG=grid(4,4,(u,v)=>[u-.5,.2*sin(v*PI)+.061*abs(u-.5),v-.5])
const palmG=grid(2,5,(u,v)=>[(u-.5)*pow(sin(v*PI),.45),.23*sin(v*PI)-.18*v+.11*abs(u-.5),v])
const stalkG=new T.CylinderGeometry(.8,1,1,8)
const budG=new T.IcosahedronGeometry(1,1)
function palm(x,y,z,sz=1){
 frame(x,y,z)
 for(let i=0;i<15;i++)part(stalkG,i%2?0x493729:0x806344,.041*i*sz,(.245+i*.48)*sz,0,.19*sz,.51*sz,.18*sz,0,0,-.085)
 for(let i=0;i<16;i++){
 let a=i*2.39,h=rnd(.3,2.2)
 for(let k=0;k<8;k++){
 let r=.38*(k+.5),leaf=rnd(.64,1)*sz
 let c=pick([0x4f7435,0x354229,0x75823c])
 let X=(.62+r*sin(a))*sz,Y=(7.11+h*r*.8-.37*r*r)*sz,Z=r*cos(a)*sz
 for(let j of signs)part(palmG,c,X,Y,Z,.3*leaf,.38*sz,leaf*(1-k/11)*.87,.63,a+j*.96,j*.26)
 part(leafG,0x635733,X,Y,Z,.078*leaf,.097,.57*sz,.64*r-h*.62,a)
 }}
 for(let j of signs)part(budG,0x534027,.69*sz,7.23*sz,j*.27*sz,.21*sz,.31*sz,.23*sz)
}

function lamp(x,y,z){
 frame(x,y,z)
 C(ink,0,1.91,0,.067,3.82,.067);C(ink,0,.32,0,.19,.64,.19)
 for(let t of [3.51,4.24,.66])C(gold,0,t,0,.18,.09,.18)
 B(light,0,3.89,0,.41,.69,.41);B(ink,0,4.29,0,.65,.1,.65)
 for(let i=0;i<5;i++){B(ink,0,4.36+i*.048,0,.53-.075*i,.063,.53-.075*i)}
 for(let y of [3.51,3.64,4.13])B(gold,0,y,0,.47,.031,.47)
 part(budG,gold,0,4.62,0,.066,.094,.066)
 for(let i of signs)for(let k of signs)B(ink,i*.207,3.87,k*.207,.047,.75,.047)
}
for(let s=-16;s<1010;s+=2){
 zone=floor(s/65)+2
 let x=middle(s),y=slope(s),r=breadth(s),angle=bank(s),tilt=Math.atan((slope(s+1)-slope(s-1))*.5)
 frame(x,y,-s,tilt,0,angle)
 let train=s>=430&&s<564,waveRide=s>=578&&s<754
 if(!waveRide){
 let save=zone;zone=-9;B(train?ivory:0x655a54,0,-.82,0,r*2,1.08,2.54)
 if(!train)arcBox(lime,0xc8afa0,0,-32,0,2*r-.68,62.76,2.21);zone=save
 }
 for(let j of signs){
 let edge=r*j
 if(!waveRide)B(gold,edge*.936,.025,0,.052,.034,2.02)
 if(!waveRide){
 B(train?ink:ivory,edge,.035,0,.26,.18,2.13)
 if(s<143||s>416&&s<573||s>755){
 B(steel,edge,-.065,0,.086,.14,.12);B(chrome,edge,.101,0,.074,.073,2.07)
 }
 if(train){
 B(0x12435a,edge,-1.69,0,.16,2.54,2.08)
 B(light,edge+j*.1,-1.51,0,.068,.88,1.57)
 B(red,edge,-2.86,0,.3,.22,2.08)
 B(chrome,edge*.75,.06,0,.12,.075,2.08)
 }}
 }
 if(s%6===0&&s<564&&!train)for(let j of signs){
 if(s>114&&s%12===0&&!(s>287&&s<411))build(x+j*(r+4.3),s,j,y+rnd(7,22))
 if((s<280||s>401)&&s>90){
 if(j===1&&s%18===0)palm(x+j*(r+1),y,-s,.89)
 else lamp(x+j*(r-.41),y,-s)
 }}
}
function arch(x,y,z,R,H,side=false){
 frame(x,y,z,0,side?PI/2:0)
 for(let j of signs){
 for(let alt of [0,.38,.7,H-.54,H])B(alt===.38?gold:0x90614b,j*R,alt,0,1.76,.29,1.88)
 C(0xc0956e,j*R,H/2,0,.691,H,.69)
 for(let k of signs)C(ivory,j*R+.47*k,H/2,.45,.196,H,.196)
 }
 for(let n=0;n<26;n++){
 let a=(n+.5)*PI/26
 B(n%2?0xe8c296:0xdcb98a,cos(a)*R,H+sin(a)*R,0,R*.126,.92,1.21,0,0,a+PI/2)
 B(gold,cos(a)*(R-.47),H+sin(a)*(R-.47),0,R*.122,.12,1.25,0,0,a+PI/2)
 }
}
for(let s=294;s<=408;s+=6){
 zone=9+floor((s-294)/55);let x=middle(s)
 arch(x,0,-s,9.1,10.6)
 for(let j of signs){
 frame(x,0,-s)
 B(0x41383a,j*5,20,0,12.6,.47,6.6,0,0,-.58*j)
 arcBox(lime,0xaa7455,j*11,8,0,1,24,6.14)
 for(let v=0;v<6;v++)for(let k=0;k<4;k++){
 B([blue,light,0x289ba2,0xce5433,0x4968c9][(k+v+s)%5],j*10.4,5+1.86*v,k*1.14-1.76,.13,1.73,1.03)
 }
 B(0x682929,j*5,.055,0,.18,.042,6.06)
 for(let k of [-1,1]){B(0x5e3426,7.3*j,.55,k*1.54,2.4,1.14,.153);B(0x844a31,7.3*j,.51,k*1.54+.34,2.41,.2,.77)}
 }
 if(s%18===0){
 C(ink,0,14,0,.06,11,.06)
 for(let k=0;k<24;k++){let a=tau*k/24
 B(gold,2*cos(a),8.56,2*sin(a),.31,.15,.56,0,-a);C(light,2*cos(a),8.98,2*sin(a),.055,.79,.055)}
 }
}
function tower(x,s,y){
 frame(x,y,-s);arcBox(lime,0xb28972,0,11,0,8,38,8);for(let side of signs)for(let y of [13,21,27]){arcBox(sash,0x354157,side*4.06,y,0,.12,3,2.5);arcBox(sash,0x354157,0,y,side*4.06,2.5,3,.12)}
 for(let v of [10,18,26,29,30])B(ivory,0,v,0,9,.54,9)
 for(let side of signs)for(let k of signs){C(0xe4c398,side*3.84,20,k*3.84,.477,24,.477)}
 C(teal,0,31,0,4,3.4,4)
 for(let k=0;k<15;k++)C(0x22776f,0,32+k*.53,0,4-k*.25,.56,4-k*.25)
 C(gold,0,41,0,.14,4,.14)
 for(let a=0;a<4;a++){
 frame(x,y,-s,0,a*PI/2)
 C(gold,0,22,4.1,3.13,.34,3.13,PI/2);C(ink,0,22,4.32,2.89,.1,2.89,PI/2)
 for(let i=0;i<12;i++)B(light,sin(i*PI/6)*2.48,22+cos(i*PI/6)*2.48,4.41,.113,.39,.09,0,0,-i*PI/6)
 B(ivory,-1,22.17,4.5,2.15,.146,.1,0,0,-.17);B(ivory,-.27,21.28,4.5,.18,1.57,.14,0,0,-.37)
 }
}
zone=1;tower(-24,56,25);tower(-19,294,0);tower(24,299,0);frame()
batch()

