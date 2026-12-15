// First-person controls. All distances in the physics loop are in metres.
const tour={
 keys:new Set(), joy:null, look:null, axis:[0,0], velocity:[0,0], tick:0, last:0, stride:0, bob:0,
 radius:.22, blockers:[], planRect:null, active:false, flash:0,
 prefs:{speed:1.75,eyes:1.65,turn:1,fov:78,drag:false,sway:!matchMedia('(prefers-reduced-motion: reduce)').matches}
}
try{const p=JSON.parse(localStorage.getItem('aliv.walk.options'));if(p){
 for(let [k,min,max] of [['speed',.7,3.5],['eyes',1.25,2.1],['turn',.4,2],['fov',55,95]])if(Number.isFinite(p[k]))tour.prefs[k]=clamp(p[k],min,max)
 if(typeof p.drag==='boolean')tour.prefs.drag=p.drag
 if(typeof p.sway==='boolean')tour.prefs.sway=p.sway
}}catch{}
function tourSettings(){
 stopMotion()
 let slider=(k,t,unit,low,high,step)=>'<label class="dial">'+t+'<output>'+ru(tour.prefs[k])+unit+'</output><input data-unit="'+unit+'" type="range" min="'+low+'" max="'+high+'" step="'+step+'" name="'+k+'" value="'+tour.prefs[k]+'"></label>'
 modal('Настройки прогулки','<div id="dials">'+slider('speed','Скорость',' м/с',.7,3.5,.05)+slider('eyes','Высота глаз',' м',1.25,2.1,.01)+slider('turn','Чувствительность обзора','×',.4,2,.05)+slider('fov','Угол обзора','°',55,95,1)+'<label class="sway"><input name="sway" type="checkbox" '+(tour.prefs.sway?'checked':'')+'>Лёгкое покачивание при ходьбе</label><label class="sway"><input name="drag" type="checkbox" '+(tour.prefs.drag?'checked':'')+'>Обратное направление обзора</label></div><p>Джойстик управляет движением. Проведите по залу для обзора. На компьютере используйте WASD или стрелки и мышь с зажатой кнопкой.</p><p>Нажмите на тренажёр для просмотра карточки. Коснитесь свободного места на мини-карте, чтобы перейти туда. Столкновения рассчитаны по контурам, включая оценочные.</p><div class="foot">'+btn('homeTour','Crosshair','В начало','outline','В начало')+btn('close','Check','Готово','primary','Готово')+'</div>')
 $('dials').oninput=e=>{
  const n=e.target
  if(n.type==='checkbox')tour.prefs[n.name]=n.checked
  else {tour.prefs[n.name]=+n.value;n.previousElementSibling.value=ru(+n.value)+n.dataset.unit}
  try{localStorage.setItem('aliv.walk.options',JSON.stringify(tour.prefs))}catch{}
  request()
 }
}
function freePoint(x,z){
 const r=tour.radius
 if(x<r||z<r+.25||x>room().w-r||z>room().d-r-.12)return false
 return !tour.blockers.some(b=>{
  const u=Math.max(0,Math.abs(b.x-x)-b.w/2),v=Math.max(0,Math.abs(b.z-z)-b.d/2)
  return u*u+v*v<r*r
 })
}
function spawnAt(x,z,limit){
 if(freePoint(x,z)){person=[x,z];return true}
 for(let r=.08;r<=limit;r+=.08)for(let k=0;k<48;k++){
  const u=x+r*Math.sin(k*pi/24),v=z-r*Math.cos(k*pi/24)
  if(freePoint(u,v)){person=[u,v];return true}
 }
 return false
}
function resetWalk(){
 stopMotion()
 tour.blockers=[...cols(),...ids().map(id=>bounds(id))]
 const {w,d}=room()
 if(!spawnAt(w/2,d*.9,Math.max(d,w))){
  view='orbit';notify('Нет свободного места для начала прогулки. Проверьте расстановку.');return
 }
 yaw=0;pitch=-.115;tour.stride=0
}
function stopMotion(){
 const t=tour
 t.keys.clear();t.axis=[0,0];t.joy=null;t.look=null;t.velocity=[0,0];t.last=0;t.bob=0
 cancelAnimationFrame(t.tick);t.tick=0
 $('stick').style.transform='';$('joystick').classList.remove('moving')
 if(view==='walk')request()
}
function clearHint(){$('tourTip').classList.remove('visible')}
function updateTour(){
 const active=view==='walk'
 document.body.classList.toggle('walking',active)
 if(active===tour.active)return
 tour.active=active
 stopMotion()
 if(active){
  $('tourTip').textContent=matchMedia('(pointer:coarse)').matches?'Слева движение · Справа обзор':'WASD для ходьбы · Тяните мышью для обзора'
  $('tourTip').classList.add('visible')
  clearTimeout(tour.flash);tour.flash=setTimeout(clearHint,4800)
 }
}
function motionVector(){
 const k=tour.keys,tap=(a,b)=>+(k.has(a)||k.has(b))
 let u=tour.axis[0]+tap('KeyD','ArrowRight')-tap('KeyA','ArrowLeft')
 let v=tour.axis[1]+tap('KeyW','ArrowUp')-tap('KeyS','ArrowDown')
 let len=Math.max(1,Math.hypot(u,v))
 return [u/len,v/len]
}
function walkBy(dx,dz){
 // Fixed spatial substeps prevent tunnelling. Try each axis separately to slide along walls.
 let steps=Math.ceil(Math.hypot(dx,dz)/.045)
 for(let i=0;i<steps;i++){
  const [x,z]=person,nx=x+dx/steps,nz=z+dz/steps
  if(freePoint(nx,nz))person=[nx,nz]
  else if(freePoint(nx,z))person=[nx,z]
  else if(freePoint(x,nz))person=[x,nz]
 }
}
function integrateWalk(dt){
 const t=tour,[u,v]=motionVector(),cos=Math.cos(yaw),sin=Math.sin(yaw),speed=t.prefs.speed
 const response=1-Math.exp(-dt*((u||v)?16:28))
 t.velocity[0]+=((u*cos+v*sin)*speed-t.velocity[0])*response
 t.velocity[1]+=((u*sin-v*cos)*speed-t.velocity[1])*response
 let [x,z]=person
 walkBy(t.velocity[0]*dt,t.velocity[1]*dt)
 const travel=Math.hypot(x-person[0],z-person[1])
 t.stride+=travel*8.6
 let displacement=t.prefs.sway?Math.sin(t.stride)*.012*Math.min(1,travel/(dt*1.3)):0
 t.bob+=(displacement-t.bob)*(1-Math.exp(-dt*13))
}
function runWalk(now){
 const t=tour;t.tick=0
 if(view!=='walk'||sheet.open||document.hidden){stopMotion();return}
 let dt=clamp((now-t.last)/1000,.001,.12);t.last=now
 integrateWalk(dt)
 if(Math.hypot(...t.velocity)>.003||Math.abs(t.bob)>.0005||motionVector().some(Boolean))t.tick=requestAnimationFrame(runWalk)
 else {t.velocity=[0,0];t.bob=0;t.last=0}
 request()
}
function startWalk(){clearHint();if(!tour.tick){tour.last=performance.now();tour.tick=requestAnimationFrame(runWalk)}}
function changeStick(e){
 if(tour.joy!==e.pointerId)return
 const b=$('joystick').getBoundingClientRect(),r=b.width*.32
 let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,l=Math.hypot(x,y)
 let distance=clamp(l/r,0,1),k=distance/(l||1)
 $('stick').style.transform='translate3d('+x*k*r+'px,'+y*k*r+'px,0)'
 const f=Math.max(0,distance-.09)/.91/(l||1)
 tour.axis=[x*f,-y*f];startWalk()
}
const joy=$('joystick')
joy.onpointerdown=e=>{
 if(tour.joy!==null||view!=='walk')return
 e.preventDefault();tour.joy=e.pointerId;joy.setPointerCapture(e.pointerId);joy.classList.add('moving');changeStick(e)
}
joy.onpointermove=changeStick
joy.onlostpointercapture=joy.onpointercancel=joy.onpointerup=e=>{
 if(e.pointerId!==tour.joy)return
 tour.joy=null;tour.axis=[0,0];$('stick').style.transform='';joy.classList.remove('moving')
}
function beginLook(e){
 if(tour.look)return
 clearHint();ink.setPointerCapture(e.pointerId)
 tour.look={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false}
}
function moveLook(e){
 const p=tour.look;if(!p||e.pointerId!==p.id)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y
 if(!p.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?5:3))return
 p.moved=true
 const gain=clamp(2.95/W,.003,.008)*tour.prefs.turn*(tour.prefs.drag?1:-1)
 yaw=p.yaw-dx*gain;pitch=clamp(p.pitch+dy*gain,-1.47,1.35);request()
}
function endLook(e){
 const p=tour.look;if(!p||p.id!==e.pointerId)return
 tour.look=null
 if(e.type==='pointerup'&&!p.moved&&tour.joy===null){
  cast(e.offsetX,e.offsetY)
  let hit=ray.intersectObjects([...ids().map(i=>models[i]),columns],true)[0]
  if(hit?.object.parent.userData.id){
   stopMotion()
   const prev=sel;sel=hit.object.parent.userData.id
   info();sel=prev
  }
 }
}
const walkKeys=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
window.addEventListener('keydown',e=>{
 if(view!=='walk'||sheet.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(walkKeys.includes(e.code)){e.preventDefault();tour.keys.add(e.code);startWalk()}
})
window.addEventListener('keyup',e=>tour.keys.delete(e.code))
window.addEventListener('blur',stopMotion)
document.addEventListener('visibilitychange',stopMotion)
ink.addEventListener('lostpointercapture',endLook)
function drawMini(){
 const map=$('mini'),c=map.getContext('2d'),n=map.width,{w,d}=room(),s=(n-34)/Math.max(w,d)
 const u=(n-s*w)/2,v=(n-s*d)/2
 tour.planRect={u,v,s}
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,n,n);c.translate(u,v);c.scale(s,s)
 c.fillStyle=darkUI()?'#20252c':'#e9edf0';c.fillRect(0,0,w,d);c.strokeStyle=darkUI()?'#586370':'#9da6ac';c.lineWidth=2/s;c.strokeRect(0,0,w,d)
 for(let i of [.05,.287,.713,.95]){c.fillStyle='#84b1c9';c.fillRect(w*i-w*.064,-.048,w*.128,.12)}
 for(let b of tour.blockers){
  c.fillStyle=b.w===room().col&&b.d===room().col?(darkUI()?'#f0f3f5':'#1e2a36'):(darkUI()?'#718091':'#95a1ab')
  c.beginPath();c.roundRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,.09);c.fill()
 }
 c.translate(...person);c.rotate(yaw)
 let rad=30/s,half=cam.getFilmWidth?Math.atan(Math.tan(cam.fov*pi/360)*cam.aspect):.65
 let shade=c.createRadialGradient(0,0,0,0,0,rad*2.7);shade.addColorStop(0,'#ff561dd9');shade.addColorStop(1,'#ff683800')
 c.fillStyle=shade;c.beginPath();c.moveTo(0,0);c.arc(0,0,rad*2.7,-pi/2-half,-pi/2+half);c.fill()
 c.lineJoin='round';c.lineWidth=5/s;c.strokeStyle='#fff';c.fillStyle='#ff531c'
 c.beginPath();c.moveTo(0,-rad*.8);c.lineTo(rad*.52,rad*.53);c.lineTo(0,rad*.31);c.lineTo(-rad*.52,rad*.53);c.closePath();c.stroke();c.fill()
}
$('mini').onpointerdown=e=>{
 if(!tour.planRect)return
 let {u,v,s}=tour.planRect,r=e.currentTarget.getBoundingClientRect(),k=e.currentTarget.width/r.width
 if(tour.joy!==null||tour.look)return
 stopMotion();clearHint()
 const x=((e.clientX-r.left)*k-u)/s,z=((e.clientY-r.top)*k-v)/s
 if(!spawnAt(x,z,.64))notify('Выберите свободное место на плане')
 request()
}

