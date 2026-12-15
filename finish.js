// Shared geometry and finishes. Use one instance group per material and shape.
function bevel(r) {
 const geo=new T.BoxGeometry(1,1,1,3,3,3),pos=geo.attributes.position,n=geo.attributes.normal
 for(let i=0;i<pos.count;i++){
  const p=V().fromBufferAttribute(pos,i)
  for(const a of ['x','y','z'])if(Math.abs(p[a])<.4)p[a]=Math.sign(p[a])*(.5-r)
  const inside=p.clone().clampScalar(r-.5,.5-r),dir=p.clone().sub(inside).normalize()
  const q=inside.addScaledVector(dir,r)
  n.setXYZ(i,dir.x,dir.y,dir.z);pos.setXYZ(i,q.x,q.y,q.z)
 }
 return geo
}
const roundEdge=bevel(.042),foam=bevel(.132),hex=new T.CylinderGeometry(.5,.5,1,6),ringGeo=new T.TorusGeometry(1,.035,6,36)
const faceMaterial=tex=>new T.MeshBasicMaterial({map:tex})
const lcd=faceMaterial(texture(768,384,(c,w,h)=>{
 c.fillStyle='#101d27';c.fillRect(0,0,w,h)
 function txt(s,x,y,t,color='#ecfcff'){c.fillStyle=color;c.font='bold '+t+'px Arial';c.fillText(s,x,y)}
 txt('BRONZE  GYM',34,48,30);txt('MANUAL',590,46,24,'#96c3d6')
 for(let i=0;i<39;i++){
  let a=55+14*Math.cos(i*.93)+45*Math.sin(i/13)
  c.fillStyle=i<22?'#65e8c1':'#405364';c.fillRect(38+i*18,192-a,14,a)
 }
 ;['TIME','LEVEL','KCAL','PULSE'].forEach((s,i)=>{txt(s,40+184*i,237,21,'#96c3d6');txt(['12:36','05','108','124'][i],38+184*i,296,54)})
 ;['−','START','STOP','+'].forEach((s,i)=>{c.fillStyle=['#354956','#13836f','#ea5424','#354956'][i];c.fillRect(35+182*i,319,157,48);txt(s,35+182*i+(s.length>1?39:73),351,24)})
}))
const selectorScale=faceMaterial(texture(128,1024,(c,w,h)=>{
 c.fillStyle='#262d36';c.fillRect(0,0,w,h);c.fillStyle='#e7e8e8';c.font='bold 34px Arial';c.textAlign='center'
 for(let i=0;i<15;i++){c.fillText(String(i+1).padStart(2,'0'),66,(i+.67)*h/15);c.fillRect(19,(i+.95)*h/15,90,1)}
}))
const dbLabels=Array.from({length:10},(_,i)=>faceMaterial(texture(128,128,(c,w,h)=>{
 c.fillStyle='#1c2127';c.fillRect(0,0,w,h);c.fillStyle='#f9fbff';c.font='bold 45px Arial';c.textAlign='center';c.fillText((i+1)*2.5,64,69);c.fillStyle='#ff7138';c.font='bold 24px Arial';c.fillText('KG',64,99)
})))
const steelCoat=new T.MeshPhongMaterial({color:0xffffff,specular:0x92979c,shininess:41})
const powderCoat=new T.MeshPhongMaterial({color:0xffffff,specular:0x1e2227,shininess:20})
function detailMachine(id,g,b,rod,pipe,disk){
 function axle(x,y,z,r=.043){
  const k=Math.sign(x)||1
  disk(x,y,z,r,.026,alloy);disk(x+k*.014,y,z,r*.73,.016,pad)
  shape(g,hex,x+k*.025,y,z,r*.87,.015,r*.87,steel).rotation.z=pi/2
 }
 function ring(x,y,z,r,m=alloy){shape(g,ringGeo,x,y,z,r,r,r,m).rotation.y=pi/2}
 function tread(x,y,z,w,d,a,n){
  for(let i=0;i<n;i++){let t=d*((i+.5)/n-.5)
   b(x,y-t*Math.sin(a),z+t*Math.cos(a),w,.011,.013,0x444b51).rotation.x=a
  }
 }
 for(const k of [-1,1]){
  if(id==1){
   const x=k*.37
   for(let j=0;j<20;j++)b(x,.253,.82-j*.067,.087,.006,.009,metal)
   for(let j=0;j<9;j++)b(k*(.094+j*.028),.351,-.752,.013,.008,.125,pad)
   b(x,.138,.917,.103,.08,.019,metal)
   pipe([x,1.187,-.104],[x,1.175,.017],.079,steel)
   pipe([x,1.152,.184],[x,1.147,.224],.077,accent)
   pipe([k*.361,1.296,-.395],[k*.361,1.327,-.395],.109,alloy)
   pipe([k*.361,1.324,-.395],[k*.361,1.33,-.395],.087,pad)
   axle(k*.423,.309,-.56);axle(k*.423,1.23,-.387)
   b(k*.291,.237,.092,.008,.005,1.52,alloy);b(k*.278,.237,.734,.006,.005,.112,accent)
   if(k===1){b(0,1.23,-.265,.28,.082,.061,metal);pipe([0,1.235,-.251],[0,1.235,-.217],.059,0xe54425)}
  }
  if(id==2||id==3){
   const el=id==3,z=el?-.79:-.45,x=k*.24
   ring(k*.178,.4,z*.48,.212,steel);ring(k*.19,.4,z*.48,.125,metal);disk(k*.202,.4,z*.48,.058,.081,metal)
   axle(k*.272,.4,z*.48)
   if(el){
    const y=.283+k*.07
    tread(x,y+.039,.36,.158,.47,0,13)
    for(let s of [-1,1])b(x+s*.092,y+.052,.36,.016,.051,.502,metal)
    b(x,y+.057,.599,.187,.055,.036,metal)
    rod([x,y-.054,.24],[x,.232+k*.117,-.185],.046)
    pipe([x*1.296,1.35,z*.49+.061*k],[x*1.36,1.68,z*.23+.14*k],.058)
    axle(x*1.25+k*.033,1.11,z*.73,.055)
    disk(x,.126,.795,.061,.084);axle(x+k*.044,.126,.795,.033)
    pipe([0,1.11,z*.73],[x*1.25,1.11,z*.73],.053,metal)
    axle(k*.273,.4+k*.16,z*.48)
   }else{
    const y=.4+k*.16
    for(let m of [-1,1])b(x+m*.073,y+.063,z*.48,.014,.115,.041,metal)
    b(x,y+.119,z*.48,.152,.025,.048,pad)
    tread(x,y+.037,z*.48,.131,.19,0,6)
    b(k*.114,.932,.33,.083,.061,.188,pad)
    rod([0,.813,.352],[0,.818,.185],.047)
    axle(k*.068,.655,.24,.036)
   }
   pipe([x,1.248,z*.61],[x,1.33,z*.72],.055,steel)
  }
  if(id==29){
   const x=k*.142
   for(let i=0;i<24;i++){
    let a=i*pi/12;pipe([x,.6+.105*Math.cos(a),-.93+.105*Math.sin(a)],[x,.6+.249*Math.cos(a),-.93+.249*Math.sin(a)],.012,pad)
   }
   for(let r of [.134,.166,.196,.223,.248])ring(x,.6,-.93,r,metal)
   ring(x,.6,-.93,.262,accent);axle(x,.6,-.93,.074)
   b(k*.162,.379,-.377,.149,.055,.069,alloy).rotation.x=.94
   disk(k*.079,.423,.617,.041,.046);axle(k*.106,.423,.617,.027)
   pipe([k*.071,.59,-.57],[k*.261,.59,-.57],.055)
   if(k===1)pipe([0,.59,-.57],[0,.603,-.736],.012,steel)
  }
  if(id==11||id==12){
   const x=k*.425
   rod([x,.91,.046],[x,1.13,.37],.105,alloy)
   axle(x+k*.059,1.04,.21,.057);axle(x+k*.06,.155,.893);axle(x+k*.06,1.367,.849)
   for(let j=0;j<6;j++)disk(k*.483,.435+.071*j,-.514+j*.104,.018,.009,pad)
   pipe([k*.283,.395,-.56],[k*.283,.56,-.44],.043)
   pipe([k*.283,.395,-.56],[k*.433,.395,-.56],.036,steel)
   if(id==12)pipe([k*.357,1.267,.345],[k*.357,1.456,.277],.044)
   if(k===1){
    if(id==11)tread(0,1.038,.269,.79,.64,1.04,15)
    else tread(0,.37,-.824,.89,.599,.37,11)
   }
  }
  if(id==18){
   const x=k*1.15
   for(let j=0;j<19;j++)b(x,.32+.092*j,.022,.018,.018,.008,pad)
   disk(x,1.51,.091,.065,.044);axle(x+k*.023,1.51,.093,.041)
   for(let s of [-1,1]){
    pipe([k*.93,1.356,.181],[k*.93+s*.102,1.29,.21],.016,steel)
    b(k*1.43,.04,s*.37,.165,.079,.114,pad)
   }
   pipe([k*1.15,1.51,.09],[k*.93,1.356,.181],.01,steel)
   pipe([k*.506,2.38,0],[k*.506,2.33,.18],.044,metal)
   pipe([k*.211,2.33,.18],[k*.511,2.33,.18],.054)
  }
  if(id=='Б'||id=='А'){
   for(let z of id=='Б'?[-.55,.55]:[-.43]){
    b(k*.62,1.099,z+.132,.109,.126,.036,metal)
    axle(k*.672,1.072,z)
    for(let h of [.153,.231,(id=='Б'?2.27:1.398)])axle(k*.663,h,z,.027)
   }
   pipe([k*.698,1.14,-.344],[k*.964,1.14,-.344],.061,steel)
   disk(k*.862,1.14,-.344,.052,.04,metal);disk(k*.855,1.14,-.344,.054,.012,accent)
   if(id=='Б')rod([k*.62,.088,.24],[k*.62,.39,.55],.054)
  }
  if(id==27||id==28||id=='А'){
   axle(k*.061,.347,.365,.035);axle(k*.06,.347,-.34,.035)
   disk(k*.185,.062,-.48,.057,.062);axle(k*.216,.062,-.48,.024)
   if(id==27){
    for(let j=0;j<6;j++)b(k*.058,.418,.104-j*.086,.028,.052,.033,alloy).rotation.x=-.28
    rod([k*.064,.415,.04],[k*.064,.654,-.317],.027,steel)
    disk(k*.092,.424,.044,.032,.039,accent)
   }
  }
  if(id==15){
   axle(k*1.153,.4,.077);axle(k*1.153,.801,-.2)
   for(let j=0;j<2;j++)for(let i=0;i<10;i++){
    const x=-1.02+.226*i,y=j?.95:.54,z=j?-.19:.2
    pipe([x,y,z+k*.059],[x,y,z+k*.077],.059,alloy)
    shape(g,plane,x,y,z+k*.171,.103,.103,1,dbLabels[Math.floor(i/2)+(j?0:5)]).rotation.y=k>0?0:pi
   }
  }
  if(id==17){
   rod([0,.072,k*.291],[0,.265,0],.052);axle(k*.054,.136,0)
   for(let i=0;i<3;i++)disk(k*.355,.33+i*.48,0,.03,.021,accent)
  }
  if(id==19||id==21){
   axle(k*.462,2.243,-.231);axle(k*.472,.117,.208)
   pipe([k*.39,2.144,.336],[k*.66,2.11,.34],.072)
   if(id==19){
    pipe([k*.28,.14,-.31],[k*.28,.295,.073],.054,alloy)
    b(k*.28,.271,.098,.212,.064,.276,pad).rotation.x=.99
    disk(k*.29,.63,.26,.092,.038,metal);axle(k*.325,.63,.26,.041)
    pipe([k*.166,.386,.216],[k*.166,.63,.26],.036,steel)
   }else{
    pipe([k*.422,.104,.33],[k*.42,.328,.33],.058,metal)
    tread(k*.42,.385,.33,.18,.264,0,7)
    pipe([k*.42,1.24,.362],[k*.42,1.24,.603],.077)
   }
  }
  if(id==25||id==26){
   const h=id==25?1.88:1.27
   axle(k*.552,h,-.33,.053);axle(k*.542,.118,.44)
   rod([k*.485,.066,.525],[0,.115,.033],.066)
   pipe([k*.47,1.17,.39],[k*.245,1.17,.39],.071)
   disk(k*.241,1.17,.39,.036,.023,steel)
   pipe([k*.476,.582,-.43],[k*.733,.582,-.43],.052,steel)
   disk(k*.532,.582,-.43,.053,.047,metal)
  }
  if([13,14,20,24].includes(+id)){
   axle(k*.06,.155,-.367);axle(k*.06,.711,-.168)
   disk(k*.069,.589,-.217,.028,.047,accent)
   if(id==13){
    rod([k*.236,.086,-.48],[k*.336,.596,-.483],.055)
    b(k*.336,.638,-.528,.063,.12,.026,pad)
   }
   if(id==14){
    pipe([0,.786,-.149],[k*.383,.786,-.149],.038,steel)
    pipe([k*.383,.786,-.149],[k*.383,.805,-.421],.046)
    axle(k*.34,.4,.48,.054)
    if(k===1)tread(0,.242,.632,.731,.296,.78,9)
   }
   if(id==24){
    b(k*.189,.159,-.24,.216,.078,.199,metal)
    tread(k*.189,.204,-.24,.19,.177,0,6)
    pipe([k*.17,.65,-.073],[k*.17,.872,-.053],.039)
    pipe([0,.65,-.073],[k*.17,.65,-.073],.035,steel)
    axle(k*.297,.66,.17,.052)
   }
   if(id==20){
    pipe([0,.82,-.6],[k*.478,.82,-.6],.049,steel)
    rod([0,.146,.871],[0,.824,-.601],.087)
    rod([0,.815,-.598],[0,1,-.49],.059)
    pipe([k*.487,1,-.489],[k*.487,.982,-.279],.047)
    rod([0,.147,.74],[k*.31,.237,.747],.07)
    tread(k*.31,.347,.76,.237,.44,.64,10)
   }
  }
 }
}
