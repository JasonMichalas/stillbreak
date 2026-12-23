const rainFX=new T.BufferGeometry(),rainC=1400
const rainSeed=new Float32Array(6*rainC)
for(let i=0;i<rainC;i++){
 let x=rnd(-16,16),z=rnd(-16,16),y=rnd(0,20)
 rainSeed.set([x,y,z,x,y,z],i*6)
}
rainFX.setAttribute('position',new T.BufferAttribute(rainSeed,3))
const rainMat=new T.ShaderMaterial({
 uniforms:{t:timeU,amount:{value:0}},transparent:true,depthWrite:false,
 vertexShader:`
 uniform float t;uniform float amount;varying float weight;
 void main(){
 vec3 p=position;
 float h=mod(float(gl_VertexID),2.);
 float velocity=13.+4.*fract(position.x*.239);
 p.y-=t*velocity;p.x+=t*2.7;
 p=mod(p-cameraPosition+vec3(16.,10.,16.),vec3(32.,20.,32.))-vec3(16.,10.,16.);
 weight=amount*(1.-smoothstep(6.,15.,length(p)))*smoothstep(.85,3.,length(p))*(.32+.68*fract(position.z*1.93));
 p+=h*vec3(.039,-.24,.051);
 gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
 }`,
 fragmentShader:'varying float weight;void main(){gl_FragColor=vec4(.8,.91,1.,weight);}'})
const rain=new T.LineSegments(rainFX,rainMat);rain.frustumCulled=false;rain.renderOrder=12;world.add(rain)
function weather(t,s){
 let wet=isSky?S(35,91,s)*(1-S(152,218,s))+S(403,456,s)*(1-S(611,683,s)):S(0,43,s)*(1-S(271,295,s))+S(414,456,s)*(1-S(584,614,s))+S(749,801,s)*(1-S(873,923,s))
 rain.visible=!isSky&&wet>.004;rainMat.uniforms.amount.value=wet*.34
 finesse(t);airshow(t,s)
}
