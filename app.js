const icon=(n,s=18)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:'+s+'px;height:'+s+'px">'+icons[n]+'</svg>'
const btn=(a,ic,t,cl='',name='')=>'<button class="'+cl+'" data-act="'+a+'" title="'+t+'" aria-label="'+t+'">'+(ic?icon(ic):'')+name+'</button>'
const part=(s,v)=>'<div class="part"><span>'+s+'</span><b>'+v+'</b></div>'
const pick=(act,ic,s,v,cls='')=>'<button class="pick '+cls+'" data-act="'+act+'">'+icon(ic)+'<span>'+s+'<small>'+v+'</small></span>'+icon('ChevronRight',16)+'</button>'
const line='<div class="vline"></div>',field=(name,k,v,min=.05,max=40,step=.001)=>'<label>'+name+'<input name="'+k+'" type="number" step="'+step+'" min="'+min+'" max="'+max+'" required value="'+v+'"></label>'
const sheet=$('modal'),mobile=$('mobile'),body=document.body,cat=()=>body.classList.contains('cat')
let toastTime
function notify(s){clearTimeout(toastTime);$('toast').textContent=s;$('toast').style.display='block';toastTime=setTimeout(()=>$('toast').style.display='none',3100)}
function hide(){body.classList.remove('cat','det')}
function panel(kind){hide();body.classList.remove(kind==='cat'?'hideL':'hideR');if(small())body.classList.add(kind)}
function modal(t,v,wide=false){
 if(view==='walk')stopMotion()
 sheet.className=wide?'wide':'';sheet.innerHTML='<div class="modalhead"><h2>'+t+'</h2>'+btn('close','X','Закрыть')+'</div><div class="inside">'+v+'</div>'
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0
}
function catalog(){
 $('filters').innerHTML=['Все','Кардио','Силовые','Ещё'].map(x=>btn('filter:'+x,null,x,filter===x?'active':'',x)).join('')
 let q=$('query').value.toLowerCase().trim().replaceAll('ё','е'),html=''
 for(let [name,catIds] of [['Кардиотренажёры',order.slice(0,4)],['Силовые тренажёры',order.slice(4,13)],['Скамьи и стойки',order.slice(13,18)],['Уже в зале',order.slice(18,21)],['Инвентарь',stock]]){
  let group=catIds.filter(id=>{let m=items[id]
   return (filter==='Все'||(filter==='Кардио'?m.cat==='Кардио':filter==='Ещё'?own(id)||!station(id):station(id)&&!own(id)&&m.cat!=='Кардио'))&&(num(id)+' '+m.name+' '+m.model+' '+m.brand).toLowerCase().replaceAll('ё','е').includes(q)})
  if(!group.length)continue
  html+='<div class="group">'+name+'<span>'+group.length+'</span></div>'
  for(let id of group){
   let m=items[id],on=placed(id)
   html+='<div role="button" tabindex="0" data-act="select:'+id+'" class="tile '+(id===sel?'chosen':'')+'"><div class="thumb">'+(m.photo?'<img alt="" src="'+m.photo+'">':icon('Box',25))+'</div><div class="tiletext">'+m.name+'<small>'+(own(id)?'Заказчик':money(m.price*m.qty))+'</small></div>'+btn((on?'select:':'add:')+id,on?'Check':'Plus',on?'Выбрано. Открыть свойства':'Добавить в проект',on?'on':'')+'</div>'
  }
 }
 $('list').innerHTML=html||'<div class="panel">Ничего не найдено<p>Измените запрос или категорию.</p></div>'
}
function details(){
 let header=t=>'<div class="cathead"><h2>'+t+'</h2>'+btn('hideDetails','X','Свернуть свойства')+'</div>'
 if(!sel){$('details').innerHTML=header('Проект зала')+'<div class="panel"><h2>'+names[project.active]+'</h2>'+part('Площадь',ru(room().w*room().d)+' м²')+part('Станций',ids().length)+part('Из них у заказчика',ids().filter(i=>own(i)).length)+part('В смете',money(sum()))+'<p>Выберите тренажёр на плане или в каталоге, чтобы изменить его положение.</p></div><div class="panel">'+pick('room','Ruler','Размеры зала','Площадка и опоры')+pick('check','Scan','Проверить план','Корпуса и рабочие зоны')+pick('plans','Layers','Сравнить варианты','Три расстановки')+'</div>';return}
 let m=items[sel],pos=plan()[sel],has=placed(sel)
 let html=header('Свойства')+'<div class="panel">'+(m.photo?'<button data-act="info" title="Открыть карточку" class="hero"><img src="'+m.photo+'" alt="'+m.name+'">'+icon('Expand',26)+'</button>':'')
 html+='<div class="brand">'+num(sel)+' &nbsp; / &nbsp; '+(own(sel)?'У заказчика':m.brand)+'</div><h2>'+m.name+'</h2>'+(m.model?'<p>'+m.model+'</p>':'')
 if(!own(sel))html+='<h3>'+money(m.price*m.qty)+(m.qty>1?' <span class="sub">за '+m.qty+' шт.</span>':'')+'</h3>'
 else html+='<p>В смету не включается</p>'
 html+='</div>'
 if(station(sel)){
  html+='<div class="panel"><div class="kv"><h4>Габариты, мм</h4>'+btn('dimensions','Pencil','Изменить размеры','link')+'</div><div class="dims">'+dims(sel).map((v,i)=>'<div><small>'+['Длина','Ширина','Высота'][i]+'</small>'+v+'</div>').join('')+'</div><div class="hint">'+(estimate(sel)?'Оценочные размеры. Нужен замер.':project.dims[sel]?'Размеры заданы вручную':'По данным производителя')+'</div></div>'
 }
 if(pos)html+='<div class="panel"><div class="kv"><h4>Положение</h4><small>Поворот '+pos[2]+'°</small></div><div class="control">'+field('X от левого края, м','x',pos[0],0,room().w)+field('Y от окон, м','y',pos[1],0,room().d)+'</div><div class="actions">'+btn('rotate','RotateCw','Повернуть на 90°','outline','Повернуть')+btn('remove','Trash2','Убрать с плана','danger')+'</div></div>'
 if(station(sel)&&!fixed(sel)&&has)html+='<div style="padding:13px 20px 0">'+btn('ownership',own(sel)?'CircleCheck':'Plus',own(sel)?'Вернуть в закупку':'Оставить в зале без оплаты','link',own(sel)?'Вернуть в закупку':'Уже есть у заказчика')+'</div>'
 if(!has)html+='<div class="panel foot">'+btn('add:'+sel,'Plus','Добавить','primary',station(sel)?'Поставить в зал':'Включить в смету')+'</div>'
 if(has&&!station(sel))html+='<div class="panel foot">'+btn('remove','Trash2','Убрать','danger','Убрать из сметы')+'</div>'
 html+='<div class="foot">'+btn('info','Info','Открыть карточку','outline','Подробнее')+'</div>'
 $('details').innerHTML=html
}
function tools(){
 let m=items[sel]
 $('mobileInfo').innerHTML=view==='walk'||!m||!plan()[sel]?'':'<button data-act="details"><div class="thumb">'+(m.photo?'<img alt="" src="'+m.photo+'">':icon('Box'))+'</div><span>'+m.name+'<small>'+(estimate(sel)?'≈ ':'')+dims(sel).join(' × ')+' мм</small></span></button>'+btn('rotate','RotateCw','Повернуть')+btn('details','ChevronRight','Свойства')

 let toggle=(a,i,t,on)=>btn(a,i,t,on?'marked':'')
 $('tools').innerHTML=view==='walk'?btn('orbit','Box','Выйти из прогулки','','Вернуться в 3D'):
 btn('pick','MousePointer2','Выбор и перемещение',mode==='pick'?'active':'')+btn('pan','Hand','Сдвинуть вид',mode==='pan'?'active':'')+line+btn('less','Minus','Отдалить')+btn('reset',null,'Вернуть исходный ракурс','',Math.round(zoom*100)+'%')+btn('more','Plus','Приблизить')+btn('reset','Scan','Показать весь зал')+line+toggle('measures','Ruler','Размеры зала',measures)+toggle('zones','SquareDashed','Рабочие зоны',zones)+(view==='flat'?toggle('photos','Image','Фотографии',showPhotos):toggle('labels','ListFilter','Номера станций',showLabels)+toggle('columns','Columns2','Укоротить колонны',!showColumns))
 updateTour()
 $('tourPlan').querySelector('span').textContent=names[project.active]
 document.querySelectorAll('.modes button').forEach(b=>b.classList.toggle('active',b.dataset.act===view))
 $('guide').textContent=view==='walk'?'Осмотр мышью · WASD или стрелки':small()?(view==='flat'?'Тяните за фото':'Проведите для поворота'):mode==='pan'?'Тяните для сдвига вида':view==='flat'?'Перетащите тренажёр мышью':'Тяните фон для поворота · Колесо для масштаба'
}
function status(){
 let {hard,soft}=inspect(),b=$('warning')
 b.className=hard.length?'bad':soft.length?'':'good'
 b.innerHTML=icon(hard.length||soft.length?'TriangleAlert':'CircleCheck',15)+(hard.length?'Пересечения · '+hard.length:soft.length?'Проверить зоны · '+soft.length:'Корпуса не пересекаются')
}
function refresh(){
 let r=room()
 $('headsize').textContent=ru(r.w)+' × '+ru(r.d)+' м  ·  '+ru(r.w*r.d)+' м²'
 $('cost').textContent=money(sum());$('nlist').textContent=ids().filter(i=>!own(i)).length+extra().length
 $('planname').textContent=names[project.active]
 $('history').children[0].disabled=!historyBack.length;$('history').children[1].disabled=!forward.length
 catalog();details();status();tools();request()
}
function choose(id,open=true){
 sel=id;body.classList.remove('hideR');refresh();$('details').scrollTop=0
 if(open)panel('det')
}
function add(id){
 if(placed(id)){choose(id);return}
 let p=station(id)?freeSpot(id):true
 if(!p){notify('Нет свободного места для корпуса. Освободите участок.');return}
 sel=id;amend(()=>{if(station(id))plan()[id]=p;else extra().push(id)})
 hide();body.classList.remove('hideR');notify(items[id].name+' · добавлено')
}
function remove(){
 if(!sel||!placed(sel))return
 amend(()=>{if(station(sel))delete plan()[sel];else extra().splice(extra().indexOf(sel),1)})
 hide();notify('Убрано из варианта. Можно отменить.')
}
function move(id,x,z,snap=false){
 let p=plan()[id];if(!p)return
 let q=bounds(id),round=n=>snap?Math.round(n*20)/20:n
 p[0]=+fmt(clamp(round(x),q.w/2,Math.max(q.w/2,room().w-q.w/2)))
 p[1]=+fmt(clamp(round(z),q.d/2,Math.max(q.d/2,room().d-q.d/2)))
}
function rotate(){let p=plan()[sel];if(p)amend(()=>{p[2]=(p[2]+90)%360;move(sel,p[0],p[1])})}
function info(){
 let m=items[sel],s=(m.photo?'<img class="bigpic" alt="'+m.name+'" src="'+m.photo+'">':'')+'<div class="brand">'+m.brand+' '+m.model+'</div><p>'+(m.desc||m.fact||(own(sel)?'Находится у заказчика. Показано условно, без закупки.':'Инвентарь учитывается в смете и хранится у стоек.'))+'</p>'
 if(station(sel))s+=part(estimate(sel)?'Расчётные габариты':'Габариты',dims(sel).join(' × ')+' мм')+part('Резерв сбоку / спереди / сзади',m.pad.map(ru).join(' / ')+' м')
 for(let [k,v] of m.spec||[])s+=part(k,v)
 if(['21','25','26'].includes(sel))s+='<p>В свойствах можно отметить тренажёр как имеющийся у заказчика.</p>';if(m.note)s+='<p>'+m.note+'</p>'
 if(!own(sel))s+=part('Стоимость',m.qty+' × '+money(m.price))
 if(m.url)s+='<a href="'+m.url+'" target="_blank" rel="noopener">Каталог ↗</a>'
 if(m.manual)s+='<a href="'+m.manual+'" target="_blank" rel="noopener">Руководство ↗</a>'
 s+='<p>Форма 3D-модели условная. Рабочие отступы для проверки нужно сверить с паспортом.</p>'
 modal(num(sel)+' · '+m.name,s)
}
function roomForm(){
 let r=room()
 let s='<form id="roomform"><h4>Площадка между матами, м</h4><div class="fields">'+field('Ширина','w',r.w,4,30)+field('Глубина','d',r.d,4,30)+field('Высота','h',r.h,2,10)+field('Полоса прохода','lane',aisle().w,.3,4)+'</div><h3>Четыре колонны</h3><div class="fields">'+field('Первая ось слева, м','px',r.px)+field('Первая ось от окон, м','pz',r.pz)+field('Между осями по X, м','dx',r.dx)+field('Между осями по Y, м','dz',r.dz)+field('Сторона колонны, м','col',r.col,.1,2)+'</div><p>По эскизу ширина 10,6 м, глубина 10,5 м. Цепочка 2 + 6 + 2 м короче ширины на 60 см. По умолчанию добавлено по 30 см с обеих сторон. Сечение опор, высота, окна и маты показаны условно.</p><p>Проход задаётся для текущей схемы, остальные размеры общие. Положение тренажёров сохраняется в метрах.</p><div class="foot"><button type="button" data-act="roomReset" class="outline">По эскизу</button><button class="primary">Применить</button></div></form>'
 modal('Параметры зала',s)
 $('roomform').onsubmit=e=>{
  e.preventDefault();let data=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,+v]))
  let {w,d,px,pz,dx,dz,col}=data
  if(px+dx+col/2>w||pz+dz+col/2>d||Math.min(px,pz)<col/2||Math.min(dx,dz)<col){alert('Проверьте оси. Колонны должны находиться внутри площадки и не пересекаться.');return}
  data.lanes=room().lanes?.slice()||[1.2,1.2,1.6];data.lanes[project.active]=data.lane
  sheet.close();amend(()=>project.room=data);reset()
 }
}
function editDims(){
 modal('Габариты в миллиметрах','<form id="dimform"><h3>'+items[sel].name+'</h3><div class="fields">'+dims(sel).map((v,i)=>field(['Длина','Ширина','Высота'][i],'size'+i,v,50,16000,1)).join('')+'</div><p>Введите габариты по паспорту или замеру. Изменения применятся во всех вариантах.</p><div class="foot"><button type="button" class="outline" data-act="defaultDim">Сбросить</button><button class="primary">Применить</button></div></form>')
 $('dimform').onsubmit=e=>{e.preventDefault();let d=[...new FormData(e.target).values()].map(Number);sheet.close();amend(()=>project.dims[sel]=d)}
}
function check(){
 let {hard,soft,shared}=inspect(),s=''
 for(let [group,title] of [[hard,'Корпуса'],[soft,'Рабочие зоны']]){
  s+='<h3>'+title+' · '+group.length+'</h3>'
  if(!group.length)s+='<p>Пересечений с оборудованием, границами или опорами не найдено.</p>'
  for(let [id,msg] of group)s+=pick('locate:'+id,'TriangleAlert',num(id)+' · '+items[id].name,msg)
 }
 let q=ids().filter(estimate)
 s+='<p>У '+shared+' пар станций пересекаются только зоны подхода. Проверка основана на прямоугольных габаритах. Она не учитывает пути эвакуации, полный ход рычагов и траектории движения людей.</p><p>Оценочные габариты у '+q.length+' станций. Их можно заменить замерами в свойствах.</p>'
 s+=q.map(i=>pick('select:'+i,'Ruler',items[i].name,dims(i).join(' × ')+' мм')).join('')
 modal('Проверка расстановки',s)
}
function bill(){
 let s='<div class="kv"><b>'+names[project.active]+'</b><h2>'+money(sum())+'</h2></div>'
 for(let [label,arr] of [['Закупка',order.filter(n=>placed(n)&&!own(n))],['Уже в зале',ids().filter(i=>own(i))]]){
  s+='<h3>'+label+' · '+arr.length+'</h3>'
  for(let id of arr){
   let m=items[id];s+='<div class="bill">'+btn('select:'+id,null,m.name,'',num(id)+' · '+m.name)+'<span>'+m.qty+' шт.</span><b>'+(own(id)?'—':money(m.qty*m.price))+'</b>'+btn('drop:'+id,'X','Убрать')+'</div>'
  }
 }
 s+='<p>Цены из КП от 15.12.2026. Сумма отражает выбранные позиции. Доставка и монтаж рассчитываются отдельно. Цены кроссовера и гребного тренажёра подлежат подтверждению.</p><div class="foot">'+btn('pdf','FileText','Печать','primary','План и смета в PDF')+'</div>'
 modal('Смета проекта',s,true)
}
function plans(){
 let desc=['Все позиции из обновлённого КП. Рабочие зоны пересекаются.','Исходно без гравитрона и жимов № 21, 25 и 26.','Поэтапная установка. Цена только выбранного комплекта.']
 modal('Варианты расстановки',names.map((n,k)=>{
  let state=project.active;project.active=k;let pic=preview(250);project.active=state
  return '<button class="pick '+(k===state?'current':'')+'" data-act="variant:'+k+'"><img src="'+pic+'" alt=""><span>'+n+'<small>'+desc[k]+'</small><small>'+Object.keys(project.plans[k]).length+' '+({21:'станция',1:'станция',2:'станции',3:'станции',4:'станции'}[Object.keys(project.plans[k]).length]||'станций')+' · '+money(sum(k))+'</small></span>'+icon(k===state?'Check':'ChevronRight')+'</button>'
 }).join('')+'<p>Каждый вариант хранит свою расстановку и состав сметы. Изменения сохраняются в этом браузере.</p>'+(view==='walk'?'':'<div class="foot">'+btn('resetPlan','RotateCcw','Восстановить','outline','Сбросить текущий')+btn('clear','Trash2','Убрать всё','outline','Очистить')+'</div>'))
}

function preview(size){
 let {w,d}=room(),a=document.createElement('canvas'),s=size/(w+2.6),c=a.getContext('2d')
 a.width=size;a.height=Math.ceil(s*(d+1.6));c.scale(s,s);c.translate(1.3,.8);c.fillStyle='#f1f3f5';c.fillRect(-1.3,-.8,w+2.6,d+1.6)
 const box=(x,z,u,v,color,border)=>{c.fillStyle=color;c.fillRect(x-u/2,z-v/2,u,v);if(border){c.strokeStyle=border;c.lineWidth=.024;c.strokeRect(x-u/2,z-v/2,u,v)}}
 const text=(x,z,t,color='#21262b',font=.22)=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.save();c.translate(x,z);c.scale(font/100,font/100);c.font='bold 100px Inter, Arial';c.fillText(t,0,0);c.restore()}
 box(w/2,d/2,w,d,'white','#252c35')
 for(let x of [-.56,w+.56])for(let i=0;i<6;i++)box(x,(i+.5)*d/6,.93,d/6-.06,'#dce1e6')
 for(let x of [.1,.3,.7,.9])box(x*w,0,w*.151,.092,'#9cc8e0')
 let lane=aisle();box(lane.x,lane.z,lane.w,lane.d,'#eaf5ee')
 for(let q of cols())box(q.x,q.z,q.w,q.d,'#272e39')
 for(let id of ids()){
  let {x,z,w:u,d:v}=bounds(id)
  if(estimate(id))c.setLineDash([.07,.04])
  box(x,z,u,v,own(id)?'#e4edff':items[id].cat==='Кардио'?'#ffede3':'#f1f3f4',own(id)?'#4473b7':'#575d65');c.setLineDash([])
  let im=pictures[id]
  if(im?.naturalWidth&&size>300){
   let k=Math.min((u-.06)/im.width,(v-.06)/im.height)
   if(k>0){c.globalCompositeOperation='multiply';c.drawImage(im,x-im.width*k/2,z-im.height*k/2,im.width*k,im.height*k);c.globalCompositeOperation='source-over'}
   x=x-u/2+.18;z=z-v/2+.145
  }
  box(x,z,.36,.29,own(id)?'#4473b7':'#23282d');text(x,z,num(id),'white',.192)
 }
 text(w/2,-.41,ru(w)+' м    ·    ОКНА');text(w/2,d+.39,'Глубина '+ru(d)+' м')
 return a.toDataURL()
}
function download(file,href){
 let a=document.createElement('a');a.download='ALIV-SPORT-'+(project.active+1)+file;a.href=href;document.body.appendChild(a);a.click();a.remove();sheet.close()
}
function printPlan(){
 let q=window.open('','_blank');if(!q){sheet.close();notify('Разрешите всплывающие окна для печати');return}
 let {hard,soft}=inspect(),rows=order.filter(placed).map(i=>{
  let m=items[i];return '<tr><td>'+num(i)+'</td><td>'+m.name+' '+m.model+'</td><td>'+(station(i)?(estimate(i)?'≈ ':'')+dims(i).join(' × '):'—')+'</td><td>'+m.qty+'</td><td>'+(own(i)?'В наличии':money(m.price*m.qty))+'</td></tr>'
 }).join('')
 q.document.write(('<!doctype html><meta charset="utf-8"><title>ALIV SPORT · Планировка</title><style>@page{size:A4;margin:13mm}body{font:13px Arial;color:#222831;margin:auto;max-width:740px}h1{color:#ed5021;font-weight:900}img{width:100%;height:197mm;object-fit:contain}header{break-after:page}td,th{padding:7px 4px;border-bottom:1px solid #ddd;text-align:left}td:last-child{white-space:nowrap}table{width:100%;font-size:12px;border-collapse:collapse}tr{break-inside:avoid}p{line-height:1.55}</style><header><h1>ALIV SPORT</h1><h2>'+names[project.active]+' · '+ru(room().w)+' × '+ru(room().d)+' м</h2><img src="'+preview(1920)+'"><p>Синим показано оборудование заказчика. Пунктиром отмечены оценочные размеры. Маты и окна условны. Пересечений корпусов и препятствий — '+hard.length+'. Замечаний по рабочим зонам — '+soft.length+'. Проверьте габариты, проходы и доступ к оборудованию до монтажа.</p></header><h1>ALIV SPORT</h1><h2>Комплектация · '+money(sum())+'</h2><table><tr><th>№</th><th>Наименование</th><th>Габариты, мм</th><th>Кол.</th><th>Сумма</th></tr>'+rows+'</table><p>Цены по КП от 15.12.2026. Доставка и монтаж отдельно. Знак ≈ означает расчётный размер корпуса. Габариты могут быть изменены автором проекта.</p>').replaceAll('₽','руб.'))
 q.onload=()=>q.print();q.document.close();sheet.close()
}
function exportsMenu(){
 modal('Сохранить проект',pick('png','Image','Снимок текущего вида','PNG · выбранный ракурс и размеры')+pick('map','LayoutGrid','Схема сверху','PNG · фото с номерами, без интерфейса')+pick('pdf','FileText','План и смета','Выберите «Сохранить в PDF» в окне печати')+pick('save','Download','Скачать проект','Файл JSON для продолжения на другом устройстве')+pick('load','FolderOpen','Открыть проект','Загрузить сохранённый JSON')+'<p>Изменения автоматически сохраняются в браузере на этом устройстве.</p>')
}
function help(){
 modal('Управление', '<h3>Как расставить оборудование</h3><p>Выберите станцию в каталоге или на плане. Потяните за корпус, чтобы передвинуть его с шагом 5 см. Для точной привязки задайте координаты центра в свойствах. Поворот — R, удаление — Delete. В каждом варианте предусмотрено по одной станции каждого типа.</p><h3>Осмотр</h3><p>В режиме 3D потяните за пол для вращения. Масштаб меняется колесом или двумя пальцами. Значок руки включает сдвиг. Для прогулки нажмите на следы. Двигайтесь джойстиком слева или клавишами WASD. Ведите по экрану для обзора и нажимайте на тренажёры для просмотра карточек.</p><h3>Условные обозначения</h3><p>В 2D синим показана собственность заказчика, пунктиром — предварительные размеры, стрелкой — ориентация. Квадрат с пунктиром на панели включает зоны подхода. Инвентарь учитывается у стоек только в смете.</p><p>Схема предварительная. Двери и пути эвакуации требуют обмера. Размеры матов и окон условные, 3D-модели стилизованы. Шведская стенка остаётся вне площадки.</p>')
}
function reset(){zoom=1;pan=[0,0];az=-.46;el=.62;if(view==='walk')resetWalk();mode='pick';tools();request()}
function changeView(v){
 if(v!=='flat'&&!renderer){notify('Для 3D нужен браузер с WebGL. Доступен план с фотографиями.');return}
 if(view===v&&v==='walk')return
 fingers.clear();drag=null;hide()
 view=v;reset()
}
function magnify(v){zoom=clamp(v,.45,4.5);tools();request()}
const symbolSun='<circle cx="12" cy="12" r="4.3"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8m0-14.8-1.8 1.8M6.4 17.6l-1.8 1.8"/>'
const symbolMoon='<path d="M20.9 14.1A9.15 9.15 0 0 1 9.9 3.1a9.12 9.12 0 1 0 11 11Z"/>'
function themeButtons(){
 const label=darkUI()?'Включить светлую тему':'Включить тёмную тему'
 for(const el of document.querySelectorAll('.themeSwitch')){
  el.title=label;el.setAttribute('aria-label',label)
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(darkUI()?symbolSun:symbolMoon)+'</svg>'
 }
}
function toggleTheme(){
 paintTheme(darkUI()?'light':'dark')
 try{localStorage.setItem(themeKey,themeRoot.dataset.theme)}catch{}
 if(new URLSearchParams(location.search).has('theme')){
  try{const u=new URL(location.href);u.searchParams.delete('theme');history.replaceState(history.state,'',u.href)}catch{}
 }
 themeButtons();request()
}
window.addEventListener('storage',e=>{
 if(e.key===themeKey){paintTheme(e.newValue);themeButtons();request()}
})
themeButtons()
const actions={
 theme:toggleTheme,
 ownership:()=>amend(()=>{let a=project.held[project.active];if(own(sel))a.splice(a.indexOf(sel),1);else a.push(sel)}),
 undo:()=>undo(historyBack,forward),redo:()=>undo(forward,historyBack),rotate,remove,info,help,room:roomForm,dimensions:editDims,check,bill,plans,export:exportsMenu,
 hideCat:()=>{hide();if(!small())body.classList.add('hideL')},showCat:()=>panel('cat'),hideDetails:()=>{hide();if(!small())body.classList.add('hideR')},details:()=>panel('det'),
 focus:()=>{let on=!body.classList.contains('hideL')||!body.classList.contains('hideR');body.classList.toggle('hideL',on);body.classList.toggle('hideR',on);$('focus').innerHTML=icon(on?'Minimize':'Maximize')},
 filter:x=>{filter=x;$('list').scrollTop=0;catalog()},select:id=>{sheet.close();choose(id)},add,
 flat:()=>changeView('flat'),orbit:()=>changeView('orbit'),walk:()=>changeView('walk'),tourSettings,homeTour:()=>{sheet.close();reset()},shot:()=>{actions.png();notify('Снимок подготовлен') },
 more:()=>magnify(zoom*1.18),less:()=>magnify(zoom/1.18),pick:()=>mode='pick',pan:()=>mode='pan',reset,
 zones:()=>zones=!zones,labels:()=>showLabels=!showLabels,columns:()=>showColumns=!showColumns,photos:()=>showPhotos=!showPhotos,measures:()=>measures=!measures,
 close:()=>sheet.close(),drop:id=>{sel=id;remove();bill()},
 variant:k=>{sheet.close();hide();project.active=+k;sel=ids().includes(sel)?sel:ids()[0]||null;save();reset();refresh()},
 locate:id=>{sheet.close();hide();sel=id;changeView('flat');zones=true;body.classList.remove('hideR');refresh()},
 resetPlan:()=>{sheet.close();amend(()=>{project.plans[project.active]=copy(defaults[project.active]);project.extra[project.active]=stock.slice();project.held[project.active]=[]});reset()},
 clear:()=>{sheet.close();amend(()=>{project.plans[project.active]={};project.extra[project.active]=[];sel=null});if(view==='walk')resetWalk();notify('План очищен. Отмена вернёт оборудование.')},
 roomReset:()=>Object.entries(startRoom).forEach(([k,v])=>$('roomform').elements[k].value=v),
 defaultDim:()=>{sheet.close();amend(()=>delete project.dims[sel])},
 png:()=>{render();let cv=document.createElement('canvas'),c=cv.getContext('2d');cv.width=ink.width;cv.height=ink.height;c.fillStyle=darkUI()?'#111419':'#f0f2f4';c.fillRect(0,0,cv.width,cv.height);if(view!=='flat')c.drawImage(world,0,0,cv.width,cv.height);c.drawImage(ink,0,0);download('-view.png',cv.toDataURL())},
 map:()=>download('-plan.png',preview(2400)),pdf:printPlan,save:()=>download('.json','data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(project))),load:()=>$('pick').click()
}
$('pick').onchange=async e=>{try{
 let file=e.target.files[0];if(!file)return
 let p=JSON.parse(await file.text());if(!valid(p))throw Error()
 sheet.close();amend(()=>project=p);reset();notify('Проект открыт')
}catch{alert('Файл не подходит. Выберите проект ALIV SPORT формата JSON.')}finally{e.target.value=''}}
$('query').oninput=catalog
$('details').onchange=e=>{let pos=plan()[sel],f=e.target;if(!pos||!f.name)return;if(!f.checkValidity()){details();return}amend(()=>move(sel,f.name==='x'?+f.value:pos[0],f.name==='y'?+f.value:pos[1]))}
document.addEventListener('click',e=>{
 if(e.target===$('shade'))return hide()
 if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}
 let el=e.target.closest('[data-act]');if(!el)return
 let [k,v]=el.dataset.act.split(':');actions[k]?.(v);if(['pick','pan','zones','labels','photos','measures','columns'].includes(k)){tools();request()}
})
document.addEventListener('keydown',e=>{
 if(sheet.open||e.target.matches('input,textarea'))return
 let k=e.code
 if(e.target.matches('.tile')&&k==='Enter')return e.target.click()
 if(k==='Escape'){hide();if(view==='walk')changeView('orbit');else{sel=null;refresh()}return}
 if(view==='walk')return
 if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY'].includes(k)){e.preventDefault();return k==='KeyY'||e.shiftKey?actions.redo():actions.undo()}
 if(k==='Delete'||k==='Backspace')remove();if(k==='KeyR'&&!e.ctrlKey&&!e.metaKey)rotate()
})
const fingers=new Map()
let pinchStart
const dist=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
ink.onpointerdown=e=>{
 if(view==='walk')return beginLook(e)
 ink.setPointerCapture(e.pointerId);let x=e.offsetX,y=e.offsetY
 fingers.set(e.pointerId,[x,y])
 if(fingers.size>1){if(drag?.moved&&drag.before)record(drag.before);drag=null;pinchStart=[dist()||1,zoom];return}
 let id=mode==='pick'&&view!=='walk'&&e.button===0?pickId(x,y):null
 drag={x,y,id,pan:[...pan],az,el,yaw,pitch,shift:mode==='pan'||e.button!==0||view==='flat'}
 if(id){drag.before=copy(project);drag.origin=locate(x,y);drag.start=plan()[id].slice();sel=id;request()}
}
ink.onpointermove=e=>{
 if(view==='walk')return moveLook(e)
 let x=e.offsetX,y=e.offsetY
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,[x,y])
 if(fingers.size>1){if(view!=='walk')magnify(pinchStart[1]*dist()/pinchStart[0]);return}
 if(!drag||!fingers.has(e.pointerId))return
 let dx=x-drag.x,dy=y-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return
 drag.moved=true
 if(drag.id){
  let [u,v]=locate(x,y);move(drag.id,drag.start[0]+u-drag.origin[0],drag.start[1]+v-drag.origin[1],true);status()
 }
 else if(drag.shift)pan=[drag.pan[0]+dx,drag.pan[1]+dy]
 else{az=drag.az-dx*.007;el=clamp(drag.el+dy*.005,.13,1.52)}
 request()
}
ink.onpointerup=ink.onpointercancel=e=>{
 if(view==='walk')return endLook(e)
 fingers.delete(e.pointerId);if(!drag)return
 const d=drag;drag=null
 if(d.id&&d.moved){record(d.before);refresh();if(small())notify(items[d.id].name+' · позиция сохранена')}
 else if(d.id)choose(d.id)
 else if(!d.moved&&view!=='walk'&&mode==='pick'){sel=null;refresh()}
}
ink.oncontextmenu=e=>e.preventDefault()
ink.onwheel=e=>{e.preventDefault();if(view!=='walk')magnify(zoom*Math.exp(-e.deltaY*.0012))}
document.querySelectorAll('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
mobile.innerHTML=[['showCat','Dumbbell','Каталог'],['details','SlidersHorizontal','Свойства'],['room','Ruler','Размеры'],['bill','ClipboardList','Смета']].map(([a,i,s])=>btn(a,i,s,'',s)).join('')
setup();refresh();new ResizeObserver(request).observe(space)
if(renderer&&new URLSearchParams(location.search).get('walk')==='1')changeView('walk')
document.fonts.ready.then(request)

