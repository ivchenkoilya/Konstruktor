const space=$('space'),ink=$('ink'),ctx=ink.getContext('2d'),world=$('world'),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,220),eye=new T.PerspectiveCamera(68,1,.04,140),ray=new T.Raycaster(),ground=new T.Plane(V(0,1,0),0)
let ceiling,renderer,W,H,dpr,cam=camera,prevRoom='',shell,facade,selector,scale,focusX,focusY,dirty=false,showColumns=true
const models={},pictures={},amber='#fa5721'
function texture(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const lightTex=texture(256,256,(c,w,h)=>{
 c.fillStyle='#b9b9b7';c.fillRect(0,0,w,h)
 for(let i=0;i<17500;i++){c.fillStyle=Math.random()>.5?'#ffffff24':'#2222221f';c.fillRect(Math.random()*w,Math.random()*h,1.7,1.7)}
 c.strokeStyle='#888987';c.lineWidth=2;c.strokeRect(0,0,w,h);c.strokeStyle='#dbdcda';c.lineWidth=1;c.strokeRect(2,2,w-4,h-4)
})
lightTex.wrapS=lightTex.wrapT=T.RepeatWrapping
const floorMaterial=new T.MeshStandardMaterial({map:lightTex,roughness:.89})
const logoMat=new T.MeshBasicMaterial({map:texture(1024,256,c=>{
 c.fillStyle='#212327';c.fillRect(0,0,1024,256);c.font='italic 900 142px Arial';c.fillStyle='white';c.fillText('ALIV',70,175);c.fillStyle='#ff5a22';c.fillText('SPORT',425,175)
})})
const shadeTex=texture(128,128,c=>{let grad=c.createRadialGradient(64,64,7,64,64,64);grad.addColorStop(0,'#16191dd9');grad.addColorStop(.52,'#16191d7a');grad.addColorStop(1,'#16191d00');c.fillStyle=grad;c.fillRect(0,0,128,128)})
const shadeMat=new T.MeshBasicMaterial({map:shadeTex,transparent:true,opacity:.62,depthWrite:false}),plane=new T.PlaneGeometry()
function shadow(g,x,z,w,d){
 let m=new T.Mesh(plane,shadeMat);g.add(m);m.rotation.x=-pi/2;m.position.set(x,.004,z);m.scale.set(w,d,1);return m
}
const columns=new T.Group(),halos={},zoneMat=new T.MeshBasicMaterial({color:accent,opacity:.18,transparent:true,depthWrite:false})
const orange=new T.MeshBasicMaterial({color:accent}),red=new T.MeshBasicMaterial({color:0xe32b20})
function outline(){
 const g=new T.Group()
 for(let s of [-1,1]){
  block(g,s*.5,.014,0,.026,.008,1.02,orange)
  block(g,0,.014,s*.5,1.02,.008,.026,orange)
 }
 block(g,0,.009,0,1,.002,1,zoneMat);g.children.forEach(o=>o.castShadow=false);scene.add(g);return g
}
function makeRoom(){
 if(shell){shell.traverse(o=>{if(o.isInstancedMesh)o.dispose()});scene.remove(shell)}
 shell=new T.Group();scene.add(shell);columns.clear();shell.add(columns);facade=new T.Group();shell.add(facade)
 const {w,d,h,col}=room(),mid=w/2,beam=0xe7e3da
 const box=(...a)=>block(shell,...a),wall=(...a)=>{let b=block(facade,...a);b.castShadow=false;return b}
 ceiling=new T.Group();shell.add(ceiling)
 const wallPanel=(...a)=>{let o=block(ceiling,...a);o.castShadow=false;return o}
 wallPanel(mid,h+.055,d/2,w+2,.11,d,plaster)
 for(let z of [room().pz,room().pz+room().dz])wallPanel(mid,h-.115,z,w+2,.23,.4,0xdedbd4)
 for(let x of [-1.04,w+1.04])wallPanel(x,h/2,d/2,.12,h,d,0xdedcd4)
 wallPanel(mid,h/2,d+.065,w+2,h,.13,0xe2dfd8)
 for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   let x=(j+.5)*w/4,z=(k+.5)*d/4
   wallPanel(x,h-.026,z,1.65,.056,.23,0x858585)
   wallPanel(x,h-.059,z,1.59,.015,.186,downlight)
 }
 lightTex.repeat.set(w,d)
 box(mid,-.156,d/2,w+1.93,.21,d+.04,0x444549)
 let floor=new T.Mesh(plane,floorMaterial);floor.rotation.x=-pi/2;floor.position.set(mid,0,d/2);floor.scale.set(w,d,1);floor.receiveShadow=true;shell.add(floor)
 box(mid,-.034,d/2,w,.06,d,alloy)
 for(let x of [-.48,w+.48]){
  for(let i=0;i<6;i++)box(x,.015,(i+.5)*d/6,.918,.135,d/6-.028,0x717e89)
  box(x<0?0:w,.012,d/2,.037,.03,d,orange)
 }
 wall(mid,h/2,-.12,w+1.92,h,.24,beam);wall(mid,h-.13,-.04,w+1.95,.28,.4,0xd3cfc6)
 wall(mid,.097,0,w+1.94,.18,.1,metal)
 for(let i of [.051,.287,.713,.949]){
  let x=w*i,ww=w*.173,wh=h*.525,y=h*.535
  wall(x,y,.021,ww+.19,wh+.23,.07,0xfefefa)
  wall(x,y,.074,ww+.06,wh+.06,.058,alloy);wall(x,y,.107,ww,wh,.025,city)
  for(let k of [-.5,0,.5])wall(x+ww*k,y,.133,.05,wh+.085,.087,0xfafaf8)
  wall(x,y+.21*wh,.132,ww,.054,.071,0xfafaf8);wall(x,y-wh/2-.055,.135,ww+.24,.076,.25,0xfafafa)
  let rh=h*.14
  wall(x,rh*.93,.045,ww*.65,rh,.105,0xe3e4e0)
  for(let t=-7;t<=7;t++)wall(x+t*.039*ww,rh*.93,.111,.036,rh,.052,0xfafbf9)
 }
 const nw=w*.21
 wall(mid,h/2,.033,nw,h,.106,0x262625)
 for(let n=0;n<27;n++)wall(mid+nw*(n-13)/27,h/2,.113,nw/42,h,.081,timber)
 wall(mid,h*.63,.19,nw*.98,nw*.27,.083,logoMat)
 for(let c of cols()){
  let pole=(y,s,t,m)=>{let ob=block(columns,c.x,y,c.z,s,t,s,m);ob.userData.base=y;ob.userData.sz=t;return ob}
  pole(h/2,col,h,0xe1dfd7);pole(.41,col+.022,.82,0x51565a);pole(.83,col+.028,.056,orange);pole(h-.09,col+.06,.17,0xd4d0c8);shadow(shell,c.x,c.z,col*2.9,col*2.9)
 }
 roomDetails(wallPanel,w,d,h)
 ;[shell,facade,ceiling].forEach(mergeShell)
}
let shadowKey=''
function setup(){
 for(let i of order){
  if(items[i].photo){let im=new Image();im.onload=()=>{if(view==='flat')request()};im.src=items[i].photo;pictures[i]=im}
 }
 try{renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch{view='flat';return}
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
 world.addEventListener('webglcontextrestored',()=>{shadowKey='';request()})
 let sun=new T.DirectionalLight(0xfff7f0,1.94);sun.position.set(-3,15,1);sun.target.position.set(5,0,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-11,right:11,bottom:-11,top:11,near:.1,far:48});sun.shadow.radius=3;sun.shadow.normalBias=.014;sun.shadow.bias=-.0002
 let fill=new T.DirectionalLight(0xe4efff,.95);fill.position.set(2,5,4)
 scene.add(new T.HemisphereLight(0xfffaff,0xd2c7bd,1.85),sun,sun.target,fill)
 for(let id of order.filter(station)){
  let g=buildMachine(id);models[id]=g;scene.add(g);g.userData.sh=shadow(scene,0,0,1,1)
  if(id==18){
   scene.remove(g.userData.sh);const pair=new T.Group()
   for(let k of [-1,1])shadow(pair,k*.261,0,.24,1)
   g.userData.sh=pair;scene.add(pair)
  }
  halos[id]=outline()
 }
 selector=outline()
}
function adjustCamera(){
 let {w,d,h}=room()
 if(view==='walk'){
  cam=eye;eye.aspect=W/H;eye.fov=tour.prefs.fov;eye.updateProjectionMatrix();eye.position.set(person[0],Math.min(room().h-.28,tour.prefs.eyes)+tour.bob,person[1]);eye.rotation.order='YXZ';eye.rotation.y=-yaw;eye.rotation.x=pitch;eye.updateMatrixWorld();return
 }
 let a=Math.abs(Math.sin(az)),b=Math.abs(Math.cos(az)),ww=(w+2)*b+(d+.3)*a,hh=((w+2)*a+(d+.3)*b)*Math.sin(el)+h*Math.cos(el)
 let safeW=W-(small()?30:70),safeH=H-(small()?137:158)
 scale=zoom*Math.min(safeW/ww,Math.max(100,safeH)/hh)
 cam=camera
 Object.assign(camera,{left:(-W/2-pan[0])/scale,right:(W/2-pan[0])/scale,top:(H/2+pan[1])/scale,bottom:(-H/2+pan[1])/scale})
 camera.updateProjectionMatrix()
 let center=V(w/2,h*.45-(small()&&innerWidth<=600&&innerHeight>=730?34/scale:0),d/2)
 camera.position.copy(center).add(V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(59))
 camera.lookAt(center);camera.updateMatrixWorld()
}
function screenPos(x,y,z){let a=V(x,y,z).project(cam);return [(a.x+1)*W/2,(1-a.y)*H/2]}
function draw3(){
 if(prevRoom!==JSON.stringify(room())){makeRoom();prevRoom=JSON.stringify(room())}
 adjustCamera()
 ceiling.visible=view==='walk';world.classList.toggle('indoor',ceiling.visible);facade.visible=view==='walk'||Math.cos(az)>-.03
 columns.children.forEach(o=>{let factor=showColumns||view==='walk'?1:.07;o.scale.y=o.userData.sz*factor;o.position.y=o.userData.base*factor})
 const key=JSON.stringify([prevRoom,view,showColumns,plan(),project.dims])
 if(key!==shadowKey){shadowKey=key;renderer.shadowMap.needsUpdate=true}
 else if(view==='walk'){renderer.render(scene,cam);drawMini();return}
 const busy=inspect(),conflict=new Set(busy.hard.flatMap(x=>[x[0],x[2]]))
 for(let [i,g] of Object.entries(models)){
  const {size,sh}=g.userData;let p=plan()[i]
  g.visible=sh.visible=!!p;let line=halos[i];line.visible=false
  if(!p)continue
  let [x,z,r]=p,[d,w,h]=dims(i).map(v=>v/1000)
  g.position.set(x,0,z);g.rotation.y=-r*pi/180;g.scale.set(w/size.x,h/size.y,d/size.z)
  sh.position.set(x,.005,z);sh.rotation.order='YXZ';sh.rotation.y=g.rotation.y;sh.scale.set(w*1.58,d*1.46,1)
  if(i==18)sh.rotation.x=0
  if((zones||conflict.has(i))&&view!=='walk'){
   const q=bounds(i,!conflict.has(i));line.visible=true;line.position.set(q.x,0,q.z);line.scale.set(q.w,1,q.d);line.children.slice(0,4).forEach(o=>o.material=conflict.has(i)?red:orange)
  }
 }
 selector.visible=!!plan()[sel]&&view!=='walk'
 if(selector.visible){let b=bounds(sel);selector.position.set(b.x,0,b.z);selector.scale.set(b.w+.082,1,b.d+.082)}
 renderer.render(scene,cam)
 if(view==='walk'){drawMini();return}
 let {w,d}=room()
 if(measures&&Math.cos(az)>0){
  meter(screenPos(0,0,d+.72+7/scale),screenPos(w,0,d+.72+7/scale),ru(w)+' м')
  let side=az<0?w+1.34+4/scale:-1.34-4/scale
  meter(screenPos(side,0,0),screenPos(side,0,d),ru(d)+' м')
 }
 if(showLabels)ids().forEach(i=>{let b=bounds(i);badge(i,...screenPos(b.x,dims(i)[2]/1000+.13,b.z))})
 else if(selector.visible){
  let b=bounds(sel),[x,y]=screenPos(b.x,dims(sel)[2]/1000+.14,b.z)
  if(small()&&innerHeight>=730)return; if(y>76&&x>30&&x<W-30&&y<H-38){
   $('tag').textContent=num(sel)+' · '+items[sel].name
   Object.assign($('tag').style,{left:clamp(x,89,W-89)+'px',top:y+'px',display:'block'})
  }
 }
}
function meter(a,b,text){
 let c=ctx,ang=Math.atan2(b[1]-a[1],b[0]-a[0]),len=Math.hypot(a[0]-b[0],a[1]-b[1])
 if(ang>pi/2||ang< -pi/2)ang+=pi
 c.save();c.translate((a[0]+b[0])/2,(a[1]+b[1])/2);c.rotate(ang);c.strokeStyle=(darkUI()?'#9ba6b7':'#808890');c.lineWidth=1;c.beginPath()
 for(let k of [-1,1]){c.moveTo(k*len/2,-4);c.lineTo(k*len/2,4);c.moveTo(k*len/2,0);c.lineTo(k*26,0)}
 c.stroke();c.fillStyle=(darkUI()?'#f4f6fb':'#454a50');c.font='bold 11px Inter';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,0);c.restore()
}
function rect(x,y,w,h,fill,border,r=0,t=1){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(border){ctx.lineWidth=t;ctx.strokeStyle=border;ctx.stroke()}
}
function badge(i,x,y){
 let c=ctx,s=small()?9:11
 rect(x-s,y-s*.77,s*2,s*1.54,i===sel?amber:own(i)?'#3869b5':'#252b33','#fff',5)
 c.fillStyle='white';c.font='bold '+(s-1)+'px Inter';c.textAlign='center';c.textBaseline='middle';c.fillText(num(i),x,y)
}
function drawFlat(){
 let {w,d}=room(),c=ctx
 scale=Math.min((W-29)/(w+2.35),Math.max(100,H-188)/d)*zoom;focusX=(W-scale*w)/2+pan[0];focusY=(H-scale*d)/2+pan[1]-(small()&&innerWidth<=600&&innerHeight>=730?33:0)
 let s=scale,u=s*w,v=s*d
 c.save();c.translate(focusX,focusY)
 rect(0,0,u,v,(darkUI()?'#1c2128':'#fcfcfc'),(darkUI()?'#a3afbf':'#404752'),1,2.5)
 c.strokeStyle=(darkUI()?'#343b45':'#e2e5e9');c.lineWidth=.85;c.beginPath()
 for(let i=1;i<w;i++){c.moveTo(i*s,0);c.lineTo(i*s,v)}
 for(let i=1;i<d;i++){c.moveTo(0,i*s);c.lineTo(u,i*s)}
 c.stroke()
 for(let x of [-.93*s,u+.12*s]){
  for(let i=0;i<6;i++)rect(x,i*v/6,.82*s,v/6-2,(darkUI()?'#303741':'#d7dce1'),(darkUI()?'#515d6a':'#c4cbd2'),3)
  c.save();c.translate(x+.4*s,v/2);c.rotate(-pi/2);c.fillStyle=(darkUI()?'#c6d1de':'#5e6570');c.font='bold 10px Inter';c.textAlign='center';c.fillText('М А Т Ы',0,4);c.restore()
 }
 for(let x of [.02,.22,.61,.81])rect(x*u,-3,.165*u,6,'#a4d5ec','#547d9e',1)
 let lane=aisle()
 rect((lane.x-lane.w/2)*s,(d-lane.d)*s,lane.w*s,lane.d*s,(darkUI()?'#1d4b44ba':'#d7e9e5a8'))
 c.save();c.translate(u/2,v*.72);c.rotate(-pi/2);c.textAlign='center';c.font='bold 10px Inter';c.fillStyle=(darkUI()?'#8de1c8':'#437468');c.fillText('ПРОХОД '+ru(lane.w)+' м',0,4);c.restore()
 if(measures){meter([0,-19],[u,-19],ru(w)+' м');meter([u+s*1.03+5,0],[u+s*1.03+5,v],ru(d)+' м')}
 const body=(q,...a)=>rect((q.x-q.w/2)*s,(q.z-q.d/2)*s,q.w*s,q.d*s,...a)
 let checks=inspect(),bad=new Set(checks.hard.flatMap(e=>[e[0],e[2]]))
 for(let q of cols()){body(q,(darkUI()?'#9ca8b8':'#434952'));c.fillStyle='#fff';c.textAlign='center';c.fillText('×',q.x*s,q.z*s+3)}
 if(zones)for(let id of ids()){c.setLineDash([4,3]);body(bounds(id,true),id==sel?'#fa57212a':'#fead4810',id==sel?amber:'#e5ac71');c.setLineDash([])}
 for(let i of ids()){
  let q=bounds(i),a=q.w*s,b=q.d*s,x=q.x*s,y=q.z*s,im=pictures[i],edge=bad.has(i)?(darkUI()?'#ff7167':'#d22e22'):i==sel?amber:own(i)?(darkUI()?'#80b3ff':'#3973be'):items[i].cat==='Кардио'?(darkUI()?'#6dcfb2':'#4b9986'):(darkUI()?'#a6b0bd':'#858e98')
  if(estimate(i))c.setLineDash([3,2]);body(q,darkUI()?
   (showPhotos&&im?.naturalWidth?(i===sel?'#ffe4d7':own(i)?'#c2d8fa':'#d5dbe2'):(i===sel?'#59372c':own(i)?'#223b5d':'#303844')):
   (i===sel?'#fff1ea':own(i)?'#e5efff':'white'),edge,4,i===sel||bad.has(i)?2.4:1.2);c.setLineDash([])
  c.save();c.translate(x,y)
  if(showPhotos&&im?.naturalWidth){
   let rotate=false
   if(rotate)c.rotate(-pi/2)
   let k=Math.min(((rotate?b:a)-3)/im.width,((rotate?a:b)-3)/im.height)
   c.globalCompositeOperation='multiply';c.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k)
  }else{
   c.rotate(plan()[i][2]*pi/180);let [l,f]=dims(i).map(v=>v/1000*s)
   rect(-.35*f,-l*.41,.7*f,l*.82,edge+'22',edge,2)
   rect(-.4*f,-l*.43,.8*f,l*.08,edge)
   if(i==='А'||i==='Б'){
    for(let k of [-1,1]){rect((k*.3-.04)*f,-.41*l,.08*f,l*.82,edge);rect((k*.44-.02)*f,-.35*l,.065*f,.22*l,edge)}
    rect(-.46*f,-.26*l,.92*f,.043*l,edge)
   }
   if(i==='А'||i==28)rect(-.111*f,-.21*l,.222*f,.62*l,edge,null,3)
  }
  c.restore()
  badge(i,x+(showPhotos?-a/2+7:0),y+(showPhotos?-b/2+6:0))
  const angle=(plan()[i][2]-90)*pi/180
  c.save();c.translate(x,y);c.rotate(angle);c.translate((plan()[i][2]%180?a:b)/2,0);c.fillStyle=edge;c.beginPath();c.moveTo(5,0);c.lineTo(-1,-4);c.lineTo(-1,4);c.fill();c.restore()
 }
 c.restore()
}
function render(){
 dirty=false;W=space.clientWidth;H=space.clientHeight;dpr=Math.min(devicePixelRatio||1,2)
 if(W<1||H<1)return
 if(ink.width!==Math.round(W*dpr)||ink.height!==Math.round(H*dpr)){
  ink.width=Math.round(W*dpr);ink.height=Math.round(H*dpr)
  if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(W,H,false)}
 }
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);$('tag').style.display='none';world.hidden=view==='flat'
 if(view==='flat')drawFlat();else draw3()
}
function request(){if(!dirty){dirty=true;requestAnimationFrame(render)}}
function cast(x,y){
 ray.setFromCamera(new T.Vector2(x/W*2-1,1-2*y/H),cam)
}
function locate(x,y){
 if(view==='flat')return [(x-focusX)/scale,(y-focusY)/scale]
 cast(x,y);let p=ray.ray.intersectPlane(ground,V());return p?[p.x,p.z]:[0,0]
}
function pickId(x,y){
 if(view!=='flat'){
  cast(x,y);let found=ray.intersectObjects(ids().map(i=>models[i]),true)[0];if(found)return found.object.parent.userData.id
 }
 let [u,v]=locate(x,y)
 return ids().find(i=>{let q=bounds(i);return Math.abs(q.x-u)<=q.w/2&&Math.abs(q.z-v)<=q.d/2})
}
