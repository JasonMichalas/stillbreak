const airMap=plate('cloud',true),sheetMetal=plate('metal')
const envSky=plate('cloud');envSky.mapping=T.EquirectangularReflectionMapping
world.environment=envSky;world.environmentIntensity=.68
const atmospheric=shader(`
uniform sampler2D clouds;
uniform float planet;
void main(){
 vec3 d=normalize(wp-cameraPosition);
 float az=atan(d.x,-d.z);
 float alt=asin(clamp(d.y,-1.,1.));
 vec2 uv=vec2(az*.353+.436,.44+alt*.916);
 vec3 c=texture2D(clouds,vec2(uv.x,clamp(uv.y,.002,.998))).rgb;
 c=mix(c,vec3(.012,.036,.091),smoothstep(.41,1.3,alt));
 c=mix(c,vec3(.15,.23,.32),smoothstep(.455,1.24,-alt));
 if(planet>.5){
 vec3 axis=normalize(vec3(.20,.33,-1.)),e=normalize(cross(axis,vec3(0.,1.,0.))),v=cross(e,axis);
 vec2 p=vec2(dot(e,d),dot(v,d));p=mat2(.93,-.367,.367,.93)*p;
 float r=length(p),rad=.256;
 vec3 planetCol=c;
 if(dot(d,axis)>0.){
 if(r<rad){
 vec3 N=vec3(p/rad,sqrt(max(0.,1.-r*r/(rad*rad))));
 float h=N.y+.04*fb(11.*N.xy)+.013*fb(43.*N.xy);
 float q=fb(vec2(N.x*4.,h*29.));
 vec3 g=mix(vec3(.13,.33,.47),vec3(.98,.85,.67),smoothstep(.17,.79,q));
 planetCol=g*(.09+.86*max(dot(N,normalize(vec3(-1.,.91,.03))),0.))+vec3(.023,.105,.18)+pow(1.-N.z,4.)*vec3(.26,.64,.92);
 }else planetCol+=vec3(.18,.37,.45)*exp(-65.*(r-rad));
 float rr=length(p*vec2(1.,5.4));if(rr>.322&&rr<.68&&(p.y<0.||r>=rad)){
 float bands=.18+.69*n(vec2(rr*440.,.2))+.13*cos(rr*120.);
 bands*=1.-smoothstep(.59,.68,rr);
 if(abs(rr-.51)>.009)planetCol=mix(planetCol,vec3(1.,.84,.66),bands);}
 }
 c=mix(c,planetCol,smoothstep(.011,.26,d.y)*.87);
 }
 vec3 l=normalize(vec3(-.57,.063,-1.));float a=length(d-l);
 c+=vec3(1.,.63,.32)*(.25*exp(-5.*a)+.55*exp(-33.*a)+.7*(1.-smoothstep(.017,.021,a)));
 gl_FragColor=vec4(c,1.);
}`,{clouds:{value:airMap},planet:{value:isSky?1:0}})
sky.material=atmospheric
sunv.set(-.56,.54,-.74);sun.color.setHex(0xffdfb8);sun.intensity=2.65
fill.color.setHex(0xb6ddff);fill.intensity=.68
world.children.find(x=>x.isHemisphereLight).intensity=1.1
world.fog=new T.FogExp2(0xf3cdc1,isSky?.0038:.005)
R.shadowMap.type=T.PCFShadowMap
sun.shadow.radius=2
const aluminum=new T.MeshStandardMaterial({color:0xe9f0fc,map:sheetMetal,bumpMap:sheetMetal,bumpScale:.0018,roughness:.36,metalness:.34,side:T.DoubleSide})
const darkAlloy=new T.MeshStandardMaterial({color:0x435466,roughness:.28,metalness:.7,side:T.DoubleSide})
const brightRim=new T.MeshStandardMaterial({color:0xf9fcff,roughness:.14,metalness:.87,side:T.DoubleSide})
const emberPaint=new T.MeshStandardMaterial({color:0xe54010,roughness:.28,metalness:.22,side:T.DoubleSide})
const cockpitGlass=new T.MeshStandardMaterial({color:0x102d43,roughness:.09,metalness:.46,envMapIntensity:1.75,side:T.DoubleSide})
const optic=new T.MeshBasicMaterial({color:0xfe4620})
function paintMark(text,ink='#101d24',bg='#eee4c4',ratio=4){
 return new T.MeshStandardMaterial({map:texture(512,512/ratio,(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
 c.font='italic 1000 '+(h*.82)+'px Arial';c.fillText(text,w/2,h*.54,w*.945)
 }),side:T.DoubleSide,roughness:.48})
}
