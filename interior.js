
// Architectural finishes. These textures are built once and also work offline.
const plaster=new T.MeshLambertMaterial({color:0xffffff,emissive:0x777878})
const downlight=new T.MeshBasicMaterial({color:0xfffdfb})
const timber=new T.MeshLambertMaterial({map:texture(256,1024,(c,w,h)=>{
 c.fillStyle='#aa7550';c.fillRect(0,0,w,h)
 for(let i=0;i<1450;i++){c.fillStyle=i%2?'#60340d19':'#fed0861c';c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,Math.random()*460)}
})})
const daylight=new T.MeshBasicMaterial({transparent:true,opacity:.46,depthWrite:false,map:texture(512,512,c=>{
 c.filter='blur(8px)';const f=c.createLinearGradient(0,0,0,510);f.addColorStop(0,'#fffdf9a8');f.addColorStop(.9,'#fffaeec7');f.addColorStop(1,'#ffffed00');c.fillStyle=f
 c.transform(1,0,.39,1,16,6)
 for(let x of [0,151])for(let [z,h] of [[10,304],[335,150]])c.fillRect(x,z,133,h)
})})
const city=new T.MeshBasicMaterial({map:texture(1024,512,(c,w,h)=>{
 const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#91bfdf');gr.addColorStop(.4,'#e1f4ff');gr.addColorStop(.66,'#fffdf4');gr.addColorStop(1,'#afc7ca');c.fillStyle=gr;c.fillRect(0,0,w,h)
 c.filter='none';c.fillStyle='#ffffff76'
 for(let i=0;i<30;i++){c.beginPath();c.ellipse(Math.random()*w,Math.random()*222,Math.random()*178,i%27,-.16,0,pi*2);c.fill()}
 for(let i=0;i<3;i++){c.filter='none';c.globalAlpha=.38+i*.12
  for(let x=0;x<w;){
   const b=38+Math.floor(Math.random()*56),y=248+i*58+Math.random()*124
   c.fillStyle=['#a0bdcc','#a1b7bd','#778e9c'][i];c.fillRect(x,y,b,h)
   c.fillStyle='#f8fcff88';c.fillRect(x,y,b*.29,h)
   for(let u=x+6;u<x+b-7;u+=10)for(let v=y+9;v<h;v+=13)c.fillRect(u,v,6,6)
   x+=b+Math.random()*30
  }
 }
 c.globalAlpha=1;c.filter='none'
 for(let i=0;i<580;i++){const a=Math.random()*w;c.beginPath();c.fillStyle=['#58847e40','#859f7933','#d9dea06b'][i%3];c.arc(a,h-32+Math.sin(.017*a)*29+Math.random()*52,Math.random()*48,0,pi*2);c.fill()}
 c.filter='blur(4px)';c.drawImage(c.canvas,0,0);c.filter='none';c.fillStyle='#ffffff30';c.fillRect(0,0,w,h);c.fillStyle='#ffffff25';c.beginPath();c.moveTo(547,0);c.lineTo(862,0);c.lineTo(586,512);c.lineTo(251,512);c.fill()
})})
const mural=faceMaterial(texture(2048,512,(c,w,h)=>{
 c.fillStyle='#282d32';c.fillRect(0,0,w,h)
 for(let x=450;x<2520;x+=66){
  c.beginPath();c.moveTo(x,0);c.lineTo(x-302,h);c.strokeStyle='#373e45';c.lineWidth=28;c.stroke()
 }
 c.save();c.translate(503,115);c.scale(9,9);c.fillStyle='#ff5a22';c.fill(new Path2D('M0 30 17 2h10L10 30zm15 0 6-10h8l-4-7 6-10 11 27z'));c.restore()
 c.fillStyle='#fcfbf8';c.font='italic 900 106px Arial';c.fillText('ALIV',896,302);c.fillStyle='#ff6938';c.fillText('SPORT',1156,302)
}))
const satinPanel=faceMaterial(texture(512,512,c=>{
 const gr=c.createLinearGradient(0,0,180,512);gr.addColorStop(0,'#9babb7');gr.addColorStop(.21,'#c7d4da');gr.addColorStop(.68,'#e1e6e9');gr.addColorStop(.697,'#b5bdc0');gr.addColorStop(1,'#93a0a9');c.fillStyle=gr;c.fillRect(0,0,512,512)
 c.fillStyle='#ffffff22';c.transform(1,0,-.52,1,190,0);c.fillRect(47,0,156,512);c.fillRect(215,0,27,512)
}))
function roomDetails(panel,w,d,h){
 const mid=w*.5,edge=0x42474d
 for(let x of [-.966,w+.966]){
  panel(x,.154,d/2,.055,.276,d,edge);panel(x,h-.087,d/2,.14,.18,d,edge)
  panel(x+(x<0?.075:-.075),h-.148,d/2,.018,.036,d,downlight)
  for(let i=1;i<10;i++)panel(x,h*.5,i*d/10,.02,h,.013,0xb7b6b5)
  for(let j=0;j<3;j++){
   let z=d*(j+.5)/3
   panel(x,h*.51,z,.034,h*.44,d*.291,0xf2f1e9)
   panel(x+(x<0?.02:-.02),h*.51,z,.03,h*.426,d*.288,0x939fa7)
   for(let s of [-1,0,1])panel(x+(x<0?.04:-.04),h*.51,z+s*d*.095,.02,h*.423,d*.094,satinPanel)
  }
 }
 panel(mid,.114,d-.01,w+2,.219,.05,edge)
 panel(mid,h*.54,d-.022,w+2,h*.85,.044,0x2e3337)
 for(let i=0;i<92;i++)panel(-.91+i*(w+1.81)/91,h*.55,d-.042,.078,h*.9,.061,timber)
 panel(mid,h*.595,d-.089,w*.76,h*.53,.049,edge)
 const banner=new T.Mesh(plane,mural);banner.position.set(mid,h*.595,d-.119);banner.scale.set(w*.758,h*.525,1);banner.rotation.y=pi;ceiling.add(banner)
 for(let x of [mid-.384*w,mid+.384*w])panel(x,h*.595,d-.114,.031,h*.53,.033,downlight)
 for(let j=0;j<=12;j++)panel(-.97+j*(w+1.94)/12,h-.005,d/2,.011,.01,d,0xcbccce)
 for(let j=0;j<=10;j++)panel(mid,h-.005,j*d/10,w+1.9,.009,.009,0xcacdd2)
 for(let j of [.051,.287,.713,.949]){
  let planeLight=new T.Mesh(plane,daylight);planeLight.scale.set(w*.291,d*.354,1);planeLight.rotation.x=-pi/2;planeLight.position.set(Math.min(w*.847,w*(j+.054)),.001,d*.195);shell.add(planeLight)
 }
}
function mergeShell(group){
 const groups=new Map()
 for(let item of group.children.slice()){
  if(!item.isMesh||item.geometry!==unit)continue
  let key=item.material.uuid
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(item)
 }
 for(const arr of groups.values()){
  if(arr.length<2)continue
  const mesh=new T.InstancedMesh(unit,arr[0].material,arr.length)
  mesh.castShadow=arr[0].castShadow;mesh.receiveShadow=arr[0].receiveShadow
  arr.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);group.remove(m)})
  group.add(mesh)
 }
}
steelCoat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 rayDir = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float horizon = smoothstep(-.06,.02,rayDir.y) * (1.-smoothstep(.06,.68,rayDir.y));
  outgoingLight = outgoingLight * (.52+.27*rayDir.y) + vec3(.51,.57,.63)*horizon + vec3(.41)*smoothstep(.885,.944,rayDir.y);
  #include <opaque_fragment>`)
}
