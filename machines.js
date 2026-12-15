// Equipment in local coordinates. The front of each machine points toward -Z.
// The final mesh is fitted to the footprint from the specification.
const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,metal=0x323840,pad=0x171b21,steel=0xb3bdc6,accent=0xff581f,alloy=0x69717a;
const unit=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,18),rubber=new T.SphereGeometry(.5,16,12);
const matMap=new Map()
function paint(col){
 if(typeof col==='object')return col
 if(!matMap.has(col))matMap.set(col,new T.MeshPhongMaterial({color:col,shininess:col===steel?55:15,specular:col===steel?0xaaaaaa:0x171717}))
 return matMap.get(col)
}
function shape(g,geo,x,y,z,w,h,d,m){
 const obj=new T.Mesh(geo,paint(m));obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.castShadow=obj.receiveShadow=true;g.add(obj);return obj
}
function block(g,...args){return shape(g,unit,...args)}
function buildMachine(id){
 const g=new T.Group(),b=(...a)=>shape(g,roundEdge,...a),sides=[-1,1]
 const rod=(a,b,t=.07,c=metal,round=false)=>{
  const p=V(...a),q=V(...b),v=q.clone().sub(p),o=shape(g,round?cyl:roundEdge,...p.lerp(q,.5).toArray(),t,v.length(),t,c)
  o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
 }
 const pipe=(a,b,t=.042,c=pad)=>rod(a,b,t,c,true)
 const disk=(x,y,z,r=.21,t=.07,c=pad)=>pipe([x-t/2,y,z],[x+t/2,y,z],r*2,c)
 function weight(x,y,z,r=.21){
  disk(x,y,z,r,.082);disk(x,y,z,r*.82,.088,metal);disk(x,y,z,r*.35,.10);disk(x,y,z,.04,.12,steel)
  for(const k of sides)shape(g,ringGeo,x+k*.045,y,z,r*.73,r*.73,r*.73,alloy).rotation.y=pi/2
 }
 function cushion(x,y,z,w,d,a=0){
  for(const [offset,width,height,c] of [[-.054,.96,.048,metal],[-.016,1.008,.055,0x353942],[.009,1,.081,0x1c2026]]){
   shape(g,foam,x,y+offset*Math.cos(a),z+offset*Math.sin(a),w*width,height,d*width,c).rotation.x=a
  }
 }
 function base(z,w=.62){
  b(0,.063,z,w,.075,.09,metal)
  for(let sign of sides)b(sign*w*.48,.055,z,.09,.11,.13,pad)
 }
 function screen(h,z,w=.42){
  shape(g,foam,0,h,z,w,.28,.085,pad).rotation.x=-.37
  shape(g,plane,0,h+.018,z+.046,w*.877,.214,1,lcd).rotation.x=-.37
  b(0,h-.101,z+.093,.064,.019,.016,accent).rotation.x=-.37
 }
 function stack(x,z,h=2.1){
  for(let sign of sides){
   b(x+sign*.26,h/2,z,.085,h,.13,metal);pipe([x+sign*.123,.08,z],[x+sign*.123,h-.06,z],.028,steel)
  }
  b(x,h-.07,z,.62,.14,.21,metal);b(x,.1,z,.61,.12,.26,metal)
  for(let i=0;i<15;i++)b(x,.19+i*.052,z,.39,.047,.186,pad)
  shape(g,plane,x-.121,.554,z+.095,.074,.78,1,selectorScale)
  b(x,.553,z+.114,.047,.032,.065,accent)
  pipe([x,.94,z],[x,h-.083,z],.012,metal)
  disk(x,h-.087,z,.068,.071,pad);disk(x,h-.087,z,.028,.08,steel)
  for(let j=0;j<15;j++)pipe([x,.19+j*.052,z+.093],[x,.19+j*.052,z+.098],.017,0x050608)
  b(x,h-.23,z,.41,.13,.06,pad);b(x,h-.21,z+.035,.21,.03,.014,steel)
 }
 if(id==1){
  b(0,.12,0,.84,.17,1.82,metal);b(0,.215,.1,.59,.04,1.54,pad)
  b(0,.265,-.74,.81,.17,.34,0x25292e)
  sides.forEach(k=>{
   b(k*.37,.21,0,.115,.08,1.79,alloy);b(k*.428,.157,0,.012,.02,1.71,0x39b8a0)
   rod([k*.38,.24,-.58],[k*.377,1.28,-.38],.096)
   pipe([k*.38,1.22,-.41],[k*.38,1.15,.22],.074)
   b(k*.38,.12,.83,.116,.14,.16,pad)
  })
  b(0,1.24,-.39,.86,.116,.22,pad);b(0,1.32,-.4,.225,.21,.09,metal);screen(1.46,-.39,.61)
 }else if(id==2||id==3){
  let el=id==3,z=el?-.79:-.45
  base(z);base(-z);b(0,.11,0,.13,.13,-z*2,alloy)
  shape(g,rubber,0,.39,z*.47,.35,.64,el?.7:.84,metal)
  disk(0,.4,z*.48,.265,.345,pad);disk(0,.4,z*.48,.193,.36,alloy);disk(0,.4,z*.48,.16,.375,pad)
  rod([0,.31,z*.89],[0,1.43,z*.66],.11);screen(1.49,z*.66)
  if(!el){
   rod([0,.16,.06],[0,.91,.33],.09,steel);b(0,.89,.26,.29,.12,.35,pad)
   b(0,.65,.23,.106,.08,.096,accent)
  }
  sides.forEach(k=>{
   const x=k*.24
   pipe([0,1.18,z*.67],[x,1.19,z*.5],.057)
   pipe([x,1.19,z*.5],[x,1.39,z*.83],.048)
   let p=[x,.4+k*.16,z*.48]
   rod([x,.4,z*.48],p,.055)
   if(el){
    rod([x,.112,.88],p,.06,alloy);b(x,.283+k*.07,.36,.19,.076,.52,pad)
    rod([x,.27,-.15],[x*1.25,1.11,z*.73],.067)
    pipe([x*1.25,1.11,z*.73],[x*1.36,1.68,z*.23+.14*k],.053)
    disk(x*1.25,1.11,z*.73,.07,.07,accent)
    pipe([x,.1,.09],[x,.1,.86],.045,steel)
   }else b(...p,.163,.068,.21,pad)
  })
 }else if(id==29){
  base(-.93);base(1.13,.37);b(0,.23,1.13,.08,.39,.08,metal)
  b(0,.38,.31,.112,.105,1.86,metal);b(0,.438,.31,.073,.018,1.82,steel)
  cushion(0,.49,.63,.34,.26);rod([0,.05,-.92],[0,.61,-.94],.1)
  disk(0,.6,-.93,.305,.24);disk(0,.6,-.93,.263,.26,alloy);disk(0,.6,-.93,.241,.27,metal);disk(0,.6,-.93,.117,.28,pad)
  rod([0,.64,-.91],[0,1.05,-.6],.042);screen(1.08,-.6,.24)
  for(let k of sides)b(k*.162,.34,-.4,.134,.034,.36,pad).rotation.x=.94
  pipe([-.28,.59,-.57],[.28,.59,-.57])
 }else if(id==11||id==12){
  base(-.91,1.07);base(.91,1.07)
  for(let k of sides){
   let x=k*.425
   b(x,.098,0,.1,.111,1.9,metal)
   rod([x,.14,-.94],[x,1.37,.85],.115)
   pipe([x,.24,-.94],[x,1.46,.85],.065,steel)
   rod([x,.13,.93],[x,1.41,.84],.09)
   rod([x,.08,.25],[x,1.05,.38],.067)
   pipe([x,1.04,.21],[k*.86,1.04,.21],.06,steel)
   for(let j=0;j<2;j++)weight(k*(.62+j*.095),1.04,.21)
   b(x,.66,-.28,.12,.089,.085,accent)
  }
  b(0,.164,-.85,.94,.13,.21,metal)
  if(id==11){cushion(0,.38,-.55,.47,.46);cushion(0,.68,-.91,.46,.85,1.05);b(0,1,.21,.87,.13,.7,pad).rotation.x=1.04}
  else {b(0,.31,-.85,.98,.12,.68,metal).rotation.x=.37;cushion(0,.98,.16,.49,1.05,-.61);for(let k of sides)cushion(k*.232,1.36,.41,.19,.37,1.02)}
 }else if(id==18){
  for(let k of sides){
   stack(k*1.435,0,2.32);b(k*1.43,.054,0,.14,.108,.83,metal)
   pipe([k*1.15,.19,0],[k*1.15,2.21,0],.035,steel)
   b(k*1.15,1.51,0,.1,.195,.16,alloy)
   pipe([k*1.15,1.51,0],[k*.93,1.29,.21],.021)
   pipe([k*1.04,1.29,.21],[k*.82,1.29,.21],.045)
   rod([k*1.39,2.24,0],[k*.56,2.39,0],.113)
  }
  b(0,2.39,0,1.2,.111,.14,metal);pipe([-.63,2.33,.18],[.63,2.33,.18])
 }else if(id=='Б'||id=='А'||id==28||id==27){
  const rack=id=='Б',bench=id=='А',frame=rack||bench,m=bench?0xe2e1d9:metal
  if(frame){
   for(let k of sides){
    let x=k*.62,h=rack?2.36:1.47
    b(x,.073,0,.12,.122,1.69,m)
    for(let z of rack?[-.55,.55]:[-.43]){
     b(x,h/2,z,.088,h,.086,m)
     for(let i=0;i<14;i++)b(x,.48+i*.082,z+.044,.022,.021,.005,pad)
     b(x,1.06,z+.05,.11,.061,.17,accent)
    }
    if(rack){b(x,h-.05,0,.107,.094,1.36,m);b(x,.86,0,.09,.09,1.11,alloy)}
   }
   if(rack){b(0,2.28,-.56,1.27,.12,.107,metal);pipe([-.61,2.26,.55],[.61,2.26,.55])}
   b(0,.14,-.57,1.27,.124,.12,m)
   pipe([-.98,1.14,-.344],[.98,1.14,-.344],.044,steel)
   for(let k of sides)weight(k*.78,1.14,-.344)
  }
  if(!rack){
   base(-.48,.5);base(.58,.52)
   for(let z of [-.47,.56])rod([0,.075,z],[0,.405,z*.65],.083,m)
   b(0,.35,0,.1,.09,1.08,m)
   if(id==27){cushion(0,.63,-.17,.348,.96,.53);cushion(0,.43,.48,.35,.35);rod([0,.32,-.03],[0,.76,-.55],.052,steel)}
   else cushion(0,.46,.04,.36,1.36)
  }
 }else if(id==15){
  for(let k of sides){b(1.1*k,.06,0,.09,.11,.73,metal);rod([1.1*k,.1,.25],[1.1*k,.91,-.26],.1)}
  for(let j=0;j<2;j++){
   let z=j?-.19:.2,y=j?.84:.43
   for(let side of sides)b(0,y,z+side*.124,2.32,.072,.089,metal)
   for(let i=0;i<10;i++){
    let x=-1.02+.226*i
    pipe([x,y+.11,z-.145],[x,y+.11,z+.145],.036,steel)
    for(let k of sides){
     let r=.143+.005*Math.floor(i/2)+(1-j)*.042
     shape(g,hex,x,y+.11,z+k*.123,r,.094,r,pad).rotation.x=pi/2
    }
   }
  }
 }else if(id==17){
  base(0,.77);b(0,.064,0,.09,.1,.72,metal);b(0,.73,0,.086,1.45,.09,metal)
  for(let j=0;j<3;j++){let y=.33+j*.48;pipe([-.4,y,0],[.4,y,0],.048,steel);for(let k of sides)for(let i=0;i<2;i++)weight(k*(.14+i*.089),y,0,.202-.03*j)}
 }else if(id==19||id==21){
  stack(0,-.44,2.29)
  for(let k of sides){
   b(k*.42,.072,.08,.086,.111,id==19?1.86:1.27,metal)
   rod([k*.42,.09,.21],[k*.42,2.24,-.23],.078)
   rod([k*.42,2.24,-.47],[k*.42,2.24,.34],.083)
   pipe([0,2.19,.33],[k*.66,2.11,.34],.063)
   if(id==21){pipe([k*.42,1.24,-.01],[k*.42,1.24,.6],.065);b(k*.42,.34,.33,.2,.08,.31,pad)}
  }
  b(0,2.25,.25,.93,.085,.09,metal)
  if(id==19){b(0,.19,.55,.13,.34,.1,metal);cushion(0,.4,.55,.46,.62);disk(0,.63,.26,.089,.6)}
  else{rod([0,.29,-.23],[0,.85,.4],.12);cushion(0,.91,.4,.55,.41)}
 }else if(id==25||id==26){
  base(.53,1.25);base(-.49,.89);b(0,.095,0,.109,.13,1.13,metal)
  b(0,.27,.11,.12,.51,.13,metal);cushion(0,.54,.11,.43,.44);cushion(0,.92,-.23,.41,.92,1.31)
  for(let k of sides){
   let x=k*.48,h=id==25?1.88:1.27
   rod([x,.06,.47],[x,h,-.33],.106);rod([x,.06,-.55],[x,h,-.33],.083)
   rod([x,h,-.33],[x*1.16,1.17,.39],.083)
   pipe([x*1.16,1.17,.39],[k*.23,1.17,.39],.06)
   pipe([x,h,-.33],[k*.81,h,-.33],.06,steel);weight(k*.65,h,-.33,.186)
   disk(x,h,-.33,.068,.135,accent)
  }
 }else{
  base(-.49);base(.49);b(0,.08,0,.115,.11,1.08,metal)
  rod([0,.12,-.4],[0,.9,-.09],.103)
  if(id==13||id==24){
   b(0,.27,.43,.1,.5,.1,metal);cushion(0,.49,.42,.4,.34)
   if(id==13){cushion(0,.89,-.06,.77,.53,-.57);pipe([-.42,.62,-.48],[.42,.62,-.48],.06,steel)}
   else{b(0,.61,-.13,.11,.13,.95,metal);disk(0,.66,.17,.107,.58);pipe([0,.65,-.48],[0,1.12,-.48],.056,steel);for(let i=0;i<3;i++)pipe([0,.71+i*.07,-.48],[0,.77+i*.07,-.48],.44,pad)}
  }else if(id==14){
   for(let k of sides)cushion(k*.17,.94,-.19,.3,.36,.62)
   rod([0,.09,.48],[0,.4,.49],.085);disk(0,.4,.48,.1,.66)
   b(0,.21,.6,.78,.08,.33,alloy).rotation.x=.78
  }else{
   b(0,.1,0,.11,.105,1.9,metal);rod([0,.13,.87],[0,1.21,-.26],.085)
   cushion(0,1.15,-.21,.43,.61,.68);pipe([-.57,1,-.49],[.57,1,-.49],.063)
   for(let k of sides){b(k*.31,.31,.73,.28,.08,.5,alloy).rotation.x=.64;weight(k*.36,.82,-.6)}
  }
 }
 detailMachine(id,g,b,rod,pipe,disk)
 // Combine repeated parts into instanced meshes.
 const root=new T.Group(),parts=new Map(),bb=new T.Box3().setFromObject(g),size=bb.getSize(V()),mid=bb.getCenter(V())
 for(let o of g.children){let shared=o.material.map?o.material:o.material===paint(steel)?steelCoat:powderCoat;o.userData.shared=shared;let key=o.geometry.uuid+shared.uuid;if(!parts.has(key))parts.set(key,[]);parts.get(key).push(o)}
 for(let arr of parts.values()){
  let inst=new T.InstancedMesh(arr[0].geometry,arr[0].userData.shared,arr.length)
  arr.forEach((o,i)=>{o.position.sub(V(mid.x,bb.min.y,mid.z));o.updateMatrix();inst.setMatrixAt(i,o.matrix);if(!o.material.map)inst.setColorAt(i,o.material.color)})
  inst.castShadow=inst.receiveShadow=!inst.material.map;root.add(inst)
 }
 root.userData={id,size};return root
}
