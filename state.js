const $=id=>document.getElementById(id),copy=o=>JSON.parse(JSON.stringify(o)),money=v=>v.toLocaleString('ru-RU')+' ₽',fmt=v=>+v.toFixed(3)+'',ru=v=>fmt(v).replace('.',','),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),num=n=>isNaN(+n)?n:n.padStart(2,'0')
const names=['Полный комплект','Без трёх позиций','Свободный центр']
const startRoom={w:10.6,d:10.5,px:2.3,pz:4,dx:6,dz:5.6,col:.4,h:3.25,lane:1.2}
const stock=order.filter(i=>+i>=4&&+i<=10)
const station=id=>!stock.includes(id),fixed=id=>items[id].brand==='Заказчик',own=(id,k=project.active)=>fixed(id)||project.held[k].includes(id)
const initial=()=>({version:3,room:{...startRoom},plans:copy(defaults),extra:defaults.map(()=>[...stock]),held:[[],[],[]],dims:{},active:0})
let project=initial(),sel='1',view='orbit',zoom=1,pan=[0,0],az=-.46,el=.62,person=[5.3,9],yaw=0,pitch=-.12,drag=null,mode='pick',zones=false,measures=true,showPhotos=true,showLabels=false,filter='Все'
const small=()=>innerWidth<=1000,plan=()=>project.plans[project.active],room=()=>project.room,extra=()=>project.extra[project.active],placed=id=>station(id)?!!plan()[id]:extra().includes(id)
const ids=()=>Object.keys(plan()),sum=(k=project.active)=>[...Object.keys(project.plans[k]),...project.extra[k]].reduce((a,id)=>a+(own(id,k)?0:items[id].price*items[id].qty),0)
const guess={12:1700,13:1000,14:950,15:960,17:1450,19:2230,20:1180,24:1110,27:860,28:460,'А':1480,'Б':2360}
const dims=id=>project.dims[id]||items[id].dim||[...items[id].reserve,guess[id]],estimate=id=>!items[id].dim&&!project.dims[id]
const cols=()=>{let {px,pz,dx,dz,col}=room();return [[px,pz],[px+dx,pz],[px,pz+dz],[px+dx,pz+dz]].map(([x,z])=>({x,z,w:col,d:col}))}
function bounds(id,zone=false,p=plan()[id]){
 let [x,z,r]=p,[d,w]=dims(id).map(v=>v/1000)
 if(zone){
  let [s,f,b]=items[id].pad,t=(b-f)/2
  x-=Math.sin(r*pi/180)*t;z+=Math.cos(r*pi/180)*t;d+=f+b;w+=2*s
 }
 return r%180?{x,z,w:d,d:w}:{x,z,w,d}
}
const hit=(a,b)=>Math.min((a.w+b.w)/2-Math.abs(a.x-b.x),(a.d+b.d)/2-Math.abs(a.z-b.z))>.00001
const out=b=>b.x<b.w/2-.00001||b.z<b.d/2-.00001||b.x+b.w/2>room().w+.00001||b.z+b.d/2>room().d+.00001
const aisle=()=>({x:room().w/2,z:room().d*.675,w:room().lanes?.[project.active]??(project.active===2?1.6:room().lane),d:room().d*.65})
function inspect(){
 let hard=[],soft=[],shared=0,all=ids(),poles=cols()
 all.forEach((id,i)=>{
  let b=bounds(id),z=bounds(id,true)
  if(out(b))hard.push([id,'Выход за границу площадки'])
  else if(out(z))soft.push([id,'Рабочая зона выходит за границу'])
  if(poles.some(c=>hit(b,c)))hard.push([id,'Пересечение с колонной'])
  else if(poles.some(c=>hit(z,c)))soft.push([id,'Колонна в рабочей зоне'])
  if(hit(b,aisle()))soft.push([id,'Корпус в полосе прохода'])
  if(b.d&&dims(id)[2]>room().h*1000)hard.push([id,'Выше потолка'])
  for(let j=0;j<i;j++){
   let k=all[j],a=bounds(k),u=bounds(k,true)
   if(hit(a,b))hard.push([id,'Пересечение с № '+num(k),k])
   else if(hit(a,z)||hit(b,u))soft.push([id,'Не хватает места рядом с № '+num(k),k])
   else if(hit(z,u))shared++
  }
 })
 return {hard,soft,shared}
}
const historyBack=[],forward=[],keyStore='aliv.studio.v3'
function valid(p){
 if(!p?.held||!Array.isArray(p.held)||p.held.length!==3||!p.held.every(v=>Array.isArray(v)&&v.every(i=>order.includes(i)&&station(i)))||p?.version!==3||![0,1,2].includes(p.active)||!p.room||!p.dims||!Array.isArray(p.plans)||!Array.isArray(p.extra)||p.extra.length!==3||p.plans.length!==3)return false
 const validArr=(a,f)=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&f(...a)
 return (!p.room.lanes||validArr(p.room.lanes,(...v)=>v.every(n=>n>=.3&&n<=4)))&&Object.keys(startRoom).every(k=>Number.isFinite(p.room[k])&&p.room[k]>=.05&&p.room[k]<=40)&&p.room.w>=4&&p.room.d>=4&&p.extra.every(q=>Array.isArray(q)&&new Set(q).size===q.length&&q.every(n=>stock.includes(n)))&&p.plans.every(q=>Object.entries(q).every(([i,v])=>order.includes(i)&&station(i)&&validArr(v,(x,z,a)=>Math.min(x,z)>=0&&Math.max(x,z)<=40&&[0,90,180,270].includes(a))))&&Object.entries(p.dims).every(([i,v])=>order.includes(i)&&station(i)&&validArr(v,(...n)=>Math.min(...n)>=50&&Math.max(...n)<=16000))
}
if(['file:','content:'].includes(location.protocol))project.active=2
try{let p=JSON.parse(localStorage.getItem(keyStore));if(valid(p))project=p}catch{}
if(new URLSearchParams(location.search).get('plan')==='free')project.active=2
function save(){try{localStorage.setItem(keyStore,JSON.stringify(project))}catch{notify('Автосохранение недоступно. Скачайте проект через экспорт.')}}
function record(prev){historyBack.push(prev);if(historyBack.length>80)historyBack.shift();forward.length=0;save()}
function amend(fn){let before=copy(project);fn();record(before);refresh()}
function undo(from,to){if(!from.length)return;to.push(project);project=from.pop();save();refresh()}
function freeSpot(id){
 let others=ids().map(k=>bounds(k)),barriers=[...cols(),...others],r=room(),best=null,score=Infinity
 for(let a of [0,90]){
  let {w,d}=bounds(id,false,[0,0,a])
  for(let z=d/2+.03;z<=r.d-d/2;z+=.15)for(let x=w/2+.03;x<=r.w-w/2;x+=.15){
   let p=[+fmt(x),+fmt(z),a],b=bounds(id,false,p)
   if(barriers.some(o=>hit(o,b)))continue
   let u=bounds(id,true,p),n=barriers.filter(o=>hit(u,o)).length+(out(u)?1:0)+(hit(b,aisle())?12:0)+Math.hypot(x-r.w/2,z-r.d/2)/40
   if(n<score){score=n;best=p}
  }
 }
 return best
}
