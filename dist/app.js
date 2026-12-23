'use strict'
const $ = s => document.querySelector(s)
const doctors = [
  {name:'Анна Соколова',role:'Стоматолог-терапевт',years:'9 лет',match:/соколов|анн[еуаы]|терапевт/},
  {name:'Михаил Орлов',role:'Хирург-имплантолог',years:'14 лет',match:/орлов|михаил|хирург|имплантолог/},
  {name:'Елена Волкова',role:'Ортодонт',years:'8 лет',match:/волков|елен[еуаы]|ортодонт/}
]
const tooth='M24 10C14 3 3 8 7 22L12 39Q15 46 19 39L22 30Q24 25 26 30L29 39Q33 46 36 39L41 22Q46 1 24 10Z'
const services=[
  ['Лечение кариеса','от 5 900 ₽',0,'Осмотр, обезболивание и восстановление одного зуба пломбой.','кариес|пломб|лечени|лечить|вылеч|полеч|дырк',tooth+' M16 13Q19 17 25 16'],
  ['Профгигиена','6 500 ₽',0,'Ультразвуковая чистка, Air Flow и полировка всех зубов.','гигиен|чистк|чистку|чистить|камн|налет|air ?flow|эйр', 'M21 11C11 4 3 12 7 23L12 39Q15 46 19 39L22 30Q24 25 26 30L29 39Q33 46 36 39L40 25M34 3Q35 13 44 14Q35 15 34 24Q33 15 24 14Q33 13 34 3Z'],
  ['Имплантация','от 39 000 ₽',1,'Установка одного импланта. Коронка оплачивается отдельно.','имплант(?!олог)|вставить зуб','M10 19Q3 0 24 8Q46 0 38 19Z M16 21L21 42H27L32 21M15 27L33 24M17 33L31 30M19 39L29 36'],
  ['Исправление прикуса','от 85 000 ₽',2,'Установка металлических брекетов на одну челюсть. Срок и полную стоимость врач уточнит после осмотра.','прикус|брекет|брэкэт|ровн|крив|выпрям',tooth+' M2 21H19M29 21H46M19 16H29V26H19Z'],
  ['Удаление зуба','от 4 500 ₽',1,'Простое удаление одного зуба с анестезией. Сложность определяет хирург.','удал|вырва|мудрост|восьмер','M24 14C14 7 3 12 7 24L12 39Q15 46 19 39L22 32Q24 27 26 32L29 39Q33 46 36 39L41 24Q46 5 24 14ZM24 3V9M13 3L16 7M35 3L32 7'],
  ['Консультация','1 500 ₽',0,'Первичный осмотр, беседа с врачом и план лечения. Снимки оплачиваются отдельно.','консульт|осмотр|первич|провер|диагност','M31 17A13 13 0 1 1 5 17A13 13 0 1 1 31 17ZM27 27L42 42Q46 41 45 38L31 24M11 17Q12 11 18 10']
].map(([name,price,doc,detail,pattern,path])=>({name,price,doc,detail,match:new RegExp(pattern),path}))
const objectStyle=i=>'--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*100+'%'
$('#list').innerHTML=services.map((s,i)=>`<button class="offer tone-${i}" data-id="${i}" aria-haspopup="dialog">
  <b>${s.name}</b>
  <span class="sculpture"><svg aria-hidden="true"><use href="#spark"/></svg><i class="object" style="${objectStyle(i)}"></i><svg aria-hidden="true"><use href="#spark"/></svg></span>
  <span class="cost">${s.price}</span><span class="expand" aria-hidden="true">+</span>
</button>`).join('')
$('.track').innerHTML=Array(4).fill(['Терапия','Гигиена','Ортодонтия','Имплантация','Хирургия','Диагностика'].map(s=>`<span>${s}<svg><use href="#spark"/></svg></span>`).join('')).join('')
$('#staff').innerHTML=doctors.map((d,i)=>`<article><div class="portrait" style="background-position-x:${50*i}%"></div><h3>${d.name}</h3><p class="bio">${d.role} · Стаж ${d.years}</p><button data-doctor="${i}">Записаться к врачу</button></article>`).join('')
const menu=$('#menu'), nav=$('nav'), chat=$('dialog'), log=$('#log'), input=$('form input')
function toggleNav(open){
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
  menu.textContent=open?'×':'☰'
}
document.addEventListener('click',e=>{
  toggleNav(e.target===menu && !nav.classList.contains('open'))
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleNav(false)})
new IntersectionObserver(([entry])=>{$('.float').hidden=entry.isIntersecting},{threshold:.45}).observe($('.assistant'))
$('#close').onclick=()=>chat.close()
chat.onclick=e=>{
  const r=chat.getBoundingClientRect()
  if(e.target===chat && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))chat.close()
}

// Local nearest-neighbor intent model. Character features tolerate Russian inflections and typos.
const samples={
  price:'цены|прайс лист|сколько стоит|какая цена|сколько денег|во сколько обойдется|сколько у вас стоит|что по ценам|стоимость услуг|сколько будет стоить|расценки|какие услуги|сколько взять с собой|ценник',
  doctor:'кто у вас работает|кто принимает|покажи врачей|какие врачи|к какому доктору|к кому обратиться|специалисты|посоветуйте врача|подбери врача|какой стаж|опыт работы|расскажи о врачах|есть ли врач',
  book:'хочу записаться|запись|запиши меня|запишите пожалуйста|забронируй|есть окошки|свободное время|ближайшее время|есть места|расписание|когда можно прийти|когда свободно|можно попасть|нужен прием|на завтра|утром|вечером',
  address:'как добраться|где вы находитесь|адрес|куда ехать|рядом с метро|как доехать|контакты|где клиника|расположение|как пройти',
  hours:'до скольки работаете|во сколько открываетесь|график работы|часы работы|когда вы открыты|работаете в выходные|режим работы|когда закрываетесь',
  hello:'привет|приветствую|здравствуйте|добрый день|доброе утро|добрый вечер|что ты умеешь|помогите|начать сначала|меню',
  thanks:'спасибо|благодарю|до свидания|спасибо большое',
  manage:'мои записи|моя запись|когда я записан|показать бронь|уже записался|перенос записи|отменить запись|перенести прием'
}
function grams(str){
  const words=str.split(/[^а-яa-z]+/).filter(w=>w.length>2)
  return new Set(words.flatMap(word=>{
    const v=' '+word+' '
    return Array.from({length:v.length-2},(_,i)=>v.slice(i,i+3))
  }))
}
const training=Object.entries(samples).flatMap(([label,phrases])=>phrases.split('|').map(p=>[label,grams(p)]))
function predict(text){
  const x=grams(text)
  let score=.36, intent=''
  for(const [label,y] of training){
    let common=0
    for(const g of y) if(x.has(g)) common++
    const sim=common/Math.sqrt(x.size*y.size)
    if(sim>score){score=sim;intent=label}
  }
  return intent
}
const key='forma.demo.v1'
let volatile=[], persistent=true
function bookings(){
  try{
    const rows=persistent?JSON.parse(localStorage.getItem(key)||'[]'):volatile
    return rows.filter(b=>services[b.s] && doctors[b.d] && Date.parse(b.at)>Date.now())
  }catch{persistent=false;return volatile}
}
function save(rows){
  volatile=rows
  try{localStorage.setItem(key,JSON.stringify(rows))}catch{persistent=false}
  renderSchedule()
}
const today=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const days=()=>Array.from({length:14},(_,i)=>new Date(Date.parse(today())+i*86400000).toISOString().slice(0,10))
const dayLabel=day=>new Date(day).toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})
const clock=at=>at.slice(11,16)
function slots(day,d){
  const busy=bookings()
  const hours=[[9,11,14,16,18,19],[10,12,15,17,18,20],[9,12,14,17,19,20]][d]
  return hours.map(h=>day+'T'+String(h).padStart(2,'0')+':00:00+03:00')
    .filter(at=>Date.parse(at)>Date.now() && !busy.some(b=>b.at===at))
}
let state={}
function message(text,mine=false){
  log.querySelector('.options')?.remove()
  const el=document.createElement('div')
  el.textContent=text
  el.className=mine?'msg me':'msg'
  log.append(el)
  log.scrollTop=log.scrollHeight
}
function say(text,buttons=[]){
  message(text)
  const el=document.createElement('div')
  el.className='options'
  for(const [label,action] of buttons){
    const btn=document.createElement('button')
    btn.textContent=label
    btn.onclick=()=>{message(label,true);action()}
    el.append(btn)
  }
  log.append(el)
  log.scrollTop=log.scrollHeight
}
const main=['В меню',()=>welcome()]
const mine=['Мои записи',()=>manage()]
const book=['Записаться',()=>choose()]
function welcome(text='Здравствуйте! Я ассистент «Формы». Помогу подобрать врача, узнать стоимость и выбрать время. Можно написать, например, «Хочу на чистку завтра вечером».'){
  state={}
  say(text,[book,['Узнать цены',prices],['Выбрать врача',team],mine])
}
function prices(){
  state={}
  say('Выберите услугу, чтобы узнать, что входит в стоимость.',[...services.map((s,i)=>[s.name+' · '+s.price,()=>service(i)]),main])
}
function team(){
  state={}
  say('У нас три специалиста. О ком рассказать подробнее?',[...doctors.map((d,i)=>[d.name+' · '+d.role.toLowerCase(),()=>doctor(i)]),main])
}
function profile(d){
  const doc=doctors[d]
  return doc.name+' — '+doc.role.toLowerCase()+', стаж '+doc.years+'.'
}
function doctor(d,request={}){
  state={d,...request}
  const choices=[]
  services.forEach((s,i)=>{if(s.doc===d||i===5)choices.push([s.name+' · '+s.price,()=>service(i,request,d)])})
  say(profile(d)+' Выберите услугу для записи.',[...choices,['Все врачи',team],main])
}
function choose(request={}){
  state={...request}
  say('На какой приём вас записать? Если пока не определились, выберите консультацию.',[...services.map((s,i)=>[s.name,()=>service(i,request)]),['По врачу',team],mine])
}
function service(s,request={},d=services[s].doc){
  const item=services[s]
  state={s,d,...request}
  const info=item.name+' — '+item.price+'. '+item.detail+'\n\n'+profile(d)
  if(request.day||request.period||request.time)return schedule(info)
  say(info,[['Выбрать время',()=>schedule()],['Другие услуги',prices],main])
}
function schedule(info=''){
  const {d,day,period,time}=state
  state.pending=false
  const prefix=info?info+'\n\n':''
  const all=days()
  const matches=at=>!period || (period==='утро'?+clock(at).slice(0,2)<12:period==='вечер'?+clock(at).slice(0,2)>=17:period==='день'?+clock(at).slice(0,2)>=12&&+clock(at).slice(0,2)<17:+clock(at).slice(0,2)>=period)
  const reset=['Другие даты',()=>{Object.assign(state,{day:null,period:null,time:null});schedule()}]
  if(day && all.includes(day)){
    const available=slots(day,d)
    if(time && available.some(at=>clock(at)===time))return review(available.find(at=>clock(at)===time),prefix)
    const filtered=available.filter(matches)
    const shown=filtered.length?filtered:available
    const hint=time?'На '+time+' свободного места нет. ':!filtered.length&&available.length?'В этот период мест нет. ':''
    return say(prefix+dayLabel(day)+' · '+doctors[d].name+'\n'+hint+(shown.length?'Свободное время по Москве':'На этот день мест не осталось.'),[...shown.map(at=>[clock(at),()=>review(at)]),reset,main])
  }
  const suitable=all.filter(day=>slots(day,d).some(at=>matches(at)&&(!time||clock(at)===time)))
  const buttons=suitable.map(day=>[(day===today()?'Сегодня, ':day===all[1]?'Завтра, ':'')+dayLabel(day),()=>{state.day=day;schedule()}])
  say(prefix+(day?'Запись открыта на ближайшие две недели. ':'')+(buttons.length?'Выберите день · '+doctors[d].name+(time?' · '+time:''):'Нет свободных мест на это время.'),[...buttons,...(time||period?[reset]:[]),main])
}
function summary(b){
  return services[b.s].name+' · '+services[b.s].price+'\n'+doctors[b.d].name+'\n'+dayLabel(b.at.slice(0,10))+' в '+clock(b.at)+' (МСК)'
}
function review(at,prefix=''){
  const {s,d,replaces}=state
  state.at=at
  state.pending=true
  say(prefix+summary({s,d,at})+'\n\n'+(replaces?'Перенести запись?':'Подтвердить демозапись?'),[[replaces?'Подтвердить перенос':'Подтвердить запись',confirmSlot],['Другое время',()=>{state.time=null;schedule()}],main])
}
function confirmSlot(){
  const {s,d,at,replaces}=state
  if(!state.pending)return manage()
  const rows=bookings()
  if(replaces&&!rows.some(b=>b.at===replaces))return manage()
  if(!slots(at.slice(0,10),d).includes(at))return schedule('Это время уже недоступно.')
  save([...rows.filter(b=>b.at!==replaces),{s,d,at}])
  state={}
  say((replaces?'Запись перенесена!':'Время забронировано!')+'\n\n'+summary({s,d,at})+'\n\nЭто демозапись. '+(persistent?'Она сохранена в этом браузере.':'Она доступна до обновления страницы.'),[mine,main])
}
function manage(){
  state={}
  const rows=bookings().sort((a,b)=>a.at.localeCompare(b.at))
  if(!rows.length)return say('Пока нет предстоящих записей.',[book,main])
  say('Выберите запись для переноса или отмены.',[...rows.map(b=>[summary(b),()=>edit(b)]),book,main])
}
function edit(b){
  say(summary(b),[['Перенести',()=>{state={s:b.s,d:b.d,replaces:b.at};schedule()}],['Отменить запись',()=>say('Отменить эту запись?\n'+summary(b),[['Да, отменить',()=>{save(bookings().filter(row=>row.at!==b.at));say('Запись отменена. Время снова свободно.',[book,mine,main])}],['Оставить',manage]])],main])
}
function parseRequest(t){
  const all=days(), result={}
  const weekday=['воскресен','понедельник','вторник','среду|среда','четверг','пятниц','суббот'].findIndex(p=>new RegExp(p).test(t))
  const date=t.match(/(\d{1,2})\.(\d{2})(?:\.(\d{4}))?/)
  if(date)result.day=all.find(day=>day.endsWith(date[2]+'-'+date[1].padStart(2,'0'))&&(!date[3]||day.startsWith(date[3])))||'outside'
  else if(/послезавтра/.test(t))result.day=all[2]
  else if(/завтра/.test(t))result.day=all[1]
  else if(/сегодня/.test(t))result.day=all[0]
  else if(weekday>=0)result.day=all.find(day=>new Date(day).getUTCDay()===weekday)
  const after=t.match(/после\s*(\d{1,2})/)
  const hour=t.match(/(?:^|\s)(?:в |на |к )?(\d{1,2})(?::(\d\d))?(?=$|\s|[?!,])/)
  if(after)result.period=+after[1]+1
  else if(hour)result.time=String(+hour[1]+(/вечер/.test(t)&&+hour[1]<12?12:0)).padStart(2,'0')+':'+(hour[2]||'00')
  else if(/вечер/.test(t))result.period='вечер'
  else if(/утр/.test(t))result.period='утро'
  else if(/днем|обед/.test(t))result.period='день'
  return result
}
function respond(t){
  t=t.toLowerCase().replaceAll('ё','е').trim()
  if(state.pending && /^(да|подтверждаю|подтвердить( запись)?|запиши(те)?|бронируй|ок)[!.]?$/.test(t))return confirmSlot()
  if(state.pending && /^(нет|отмена|не надо|не хочу|отменить)$/.test(t))return welcome('Хорошо, ничего не меняю.')
  const intent=predict(t)
  const req=parseRequest(t)
  const when=Object.keys(req).length>0
  const hits=services.flatMap((s,i)=>s.match.test(t)?[i]:[])
  const d=doctors.findIndex(doc=>doc.match.test(t))
  const price=/цен[ауые]|стоит|стоимост|прайс|сколько сто/.test(t)||intent==='price'
  const bookNow=/запиш|записа|брон|окош|свобод|расписан|врем[яе]/.test(t)||intent==='book'||when
  if(/отмен|перенес|перенос|мои зап|моя зап|моя брон|когда я зап/.test(t)||intent==='manage')return manage()
  if(/метро|адрес|находитесь|добратьс|контакт|телефон/.test(t)||intent==='address'||intent==='hours'||/работаете|открыт/.test(t))
    return say('Москва, ул. Остоженка, 42, метро «Парк культуры». Открыты ежедневно с 9:00 до 21:00. В демо доступна только онлайн-запись.',[book,main])
  if(/ребен|детск|детей/.test(t))return say('В «Форме» принимают только взрослых.',[main])
  if(/болит|болят|бол[ьи]|отек|опух|кровь|таблет|лекар|диагноз|что делать|антибиот/.test(t))
    return say('Я помогаю с записью. Оценить симптомы и назначить лечение может только врач. Для обращения за помощью свяжитесь с реальной клиникой. На этом сайте запись учебная.',[['Посмотреть врачей',team],main])
  if(/винир|коронк|канал|протез|отбел|элайнер|снимок|рентген/.test(t)&&!hits.length)
    return say('Этой услуги нет в демопрайсе. Могу показать доступные услуги или записать на консультацию.',[['Услуги и цены',prices],['Консультация',()=>service(5)],main])
  if(hits.length>1&&hits.includes(5))hits.splice(hits.indexOf(5),1)
  if(hits.length>1)return say('Вот подходящие услуги. Выберите одну для записи.',hits.map(i=>[services[i].name+' · '+services[i].price,()=>service(i,req)]))
  if(hits.length){
    const s=hits[0]
    if(d>=0&&s!==5&&services[s].doc!==d)return say('У выбранного врача нет этой услуги. Её проводит '+doctors[services[s].doc].name+'.',[['Выбрать время',()=>service(s,req)],['Все врачи',team]])
    const doc=d>=0?d:s===5&&state.d!=null?state.d:services[s].doc
    const request={day:state.day,period:state.period,time:state.time,...req}
    if(state.s!=null)Object.assign(request,{day:req.day,period:req.period,time:req.time})
    if(bookNow&&!when){state={s,d:doc};return schedule(services[s].name+' · '+services[s].price+'\n'+profile(doc))}
    return service(s,request,doc)
  }
  if(d>=0)return doctor(d,req)
  if(state.s!=null && bookNow){
    state={s:state.s,d:state.d,replaces:state.replaces,day:req.day||state.day,...req}
    return schedule()
  }
  if(price)return state.s!=null&&!/все|прайс/.test(t)?service(state.s,{},state.d):prices()
  if(/врач|доктор|специалист|кто |стаж|опыт/.test(t)||intent==='doctor')return state.d!=null&&!/все|друг|какие/.test(t)?doctor(state.d):team()
  if(bookNow)return state.d!=null?doctor(state.d,req):choose(req)
  if(intent==='hello')return welcome()
  if(intent==='thanks')return say('Пожалуйста! Если планы изменятся, перенести визит можно в разделе «Мои записи».',[mine,main])
  if(state.pending)return review(state.at,'Пока ничего не изменилось.\n')
  welcome('Уточните, пожалуйста, услугу или врача. Например, «Сколько стоит пломба?» или «Когда принимает ортодонт?».')
}
$('form').onsubmit=e=>{
  e.preventDefault()
  const t=input.value.trim()
  if(!t)return
  input.value=''
  message(t,true)
  respond(t)
}
document.querySelectorAll('[data-chat],[data-book],[data-doctor],[data-ask]').forEach(btn=>{
  btn.onclick=()=>{
    chat.showModal()
    if(btn.hasAttribute('data-book'))btn.dataset.book===''?choose():service(+btn.dataset.book)
    else if(btn.hasAttribute('data-doctor'))doctor(+btn.dataset.doctor)
    else if(btn.hasAttribute('data-ask')){
      state={}
      message(btn.textContent,true)
      respond(btn.textContent)
    }else if(!log.childElementCount)welcome()
    log.scrollTop=log.scrollHeight
  }
})
function openChatLink(){
  if(location.hash==='#chat' && !chat.open) $('.assistant').click()
}
window.addEventListener('hashchange',openChatLink)
openChatLink()

// Cost estimate, using the same prices as the catalog and assistant.
const estimateOrder=[5,1,0,2,3,4]
const limits=[32,1,32,2,32,1]
const units=['за зуб','за процедуру','за имплант','за челюсть','за зуб','за визит']
const counts=[0,0,0,0,0,1]
const rub=n=>n.toLocaleString('ru-RU')+' ₽'
$('#amounts').innerHTML=estimateOrder.map(i=>{
  const s=services[i]
  return `<div class="amount"><div><b>${s.name}</b><small>${s.price} ${units[i]}</small></div>
  <div class="count"><button data-step="-1" data-index="${i}" aria-label="Уменьшить — ${s.name}">−</button><output id="count-${i}"></output><button data-step="1" data-index="${i}" aria-label="Увеличить — ${s.name}">+</button></div></div>`
}).join('')
function updateEstimate(){
  let total=0, minimum=false
  $('#items').replaceChildren()
  estimateOrder.forEach(i=>{
    const s=services[i],n=counts[i]
    $('#count-'+i).textContent=n
    if(!n)return
    const subtotal=Number(s.price.replace(/[^0-9]/g,''))*n
    const from=s.price.startsWith('от')
    total+=subtotal
    minimum=minimum||from
    const row=document.createElement('div')
    row.innerHTML=`<span>${s.name}${n>1?' × '+n:''}</span><b>${from?'от ':''}${rub(subtotal)}</b>`
    $('#items').append(row)
  })
  document.querySelectorAll('[data-step]').forEach(btn=>{
    const i=+btn.dataset.index
    btn.disabled=+btn.dataset.step<0?counts[i]===0:counts[i]>=limits[i]
  })
  if(!total)$('#items').textContent='Добавьте услуги для расчёта'
  $('#sum').textContent=(minimum?'от ':'')+rub(total)
  $('#clear-estimate').disabled=!total
}
document.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>{
  counts[+btn.dataset.index]+=+btn.dataset.step
  updateEstimate()
})
$('#clear-estimate').onclick=()=>{counts.fill(0);updateEstimate()}
updateEstimate()

// Fictional examples for the demo clinic.
const stories=[
  ['Вера','Профгигиена','Перед чисткой я попросила Анну объяснять, что она делает. А под конец так расслабилась в наушниках, что даже не заметила, как закончился мой плейлист.'],
  ['Антон','Консультация хирурга','Шёл к Михаилу с целым списком вопросов про имплантацию. На приёме разобрали всё по шагам. Особенно помогло, что цену каждого этапа записали отдельно.'],
  ['Ольга','Исправление прикуса','Долго сомневалась, стоит ли ставить брекеты во взрослом возрасте. Елена показала на модели, как они крепятся, и дала мне время подумать.'],
  ['Лев','Лечение кариеса','Записался вечером через чат. Утром пришлось поменять время, и я сделал это прямо в метро. Когда приехал, Анна уже ждала меня.']
]
let currentStory=0
$('#story').innerHTML=stories.map(([name,topic,quote])=>
  `<div class="slide"><blockquote>«${quote}»</blockquote><div class="author"><b>${name}</b><span>${topic}</span></div></div>`
).join('')
function showStory(index){
  currentStory=(index+stories.length)%stories.length
  document.querySelectorAll('#story .slide').forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==currentStory)))
  document.querySelectorAll('#pages button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===currentStory)))
}
stories.forEach(([name],i)=>{
  const button=document.createElement('button')
  button.setAttribute('aria-label','Отзыв — '+name)
  button.onclick=()=>showStory(i)
  $('#pages').append(button)
})
$('#prev').onclick=()=>showStory(currentStory-1)
$('#next').onclick=()=>showStory(currentStory+1)
showStory(0)

const contactDemo=$('#contact-demo')
document.querySelectorAll('[data-channel]').forEach(link=>link.onclick=e=>{
  e.preventDefault()
  $('#channel-name').textContent=link.dataset.channel
  contactDemo.showModal()
})
$('#contact-demo .dismiss').onclick=()=>contactDemo.close()
$('#try-chat').onclick=()=>{
  contactDemo.close()
  $('header .assistant').click()
}

// Original loop for the hero headphones.
const soundButton=$('.sound'), mascot=$('.tooth')
let audio,timer
function silence(){
  clearInterval(timer)
  if(audio)audio.close()
  audio=null
  $('.art').classList.remove('playing')
  $('.soundLabel').textContent='Включить звук'
  mascot.setAttribute('aria-label','Включить музыку')
  for(const btn of [soundButton,mascot])btn.setAttribute('aria-pressed','false')
}
function toggleMusic(){
  if(audio)return silence()
  try{
    audio=new AudioContext()
    const active=audio
    audio.resume().catch(()=>{if(audio===active)silence()})
  }catch{
    $('.soundLabel').textContent='Звук недоступен'
    return
  }
  const bpm=88
  $('.art').classList.add('playing')
  $('.soundLabel').textContent='Выключить звук'
  mascot.setAttribute('aria-label','Выключить музыку')
  for(const btn of [soundButton,mascot])btn.setAttribute('aria-pressed','true')
  const chords=[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,55,59,62,65]]
  const lead=[76,0,72,0,0,69,67,0,71,0,0,67,0,0,64,67,69,0,72,0,76,0,74,0,0,71,0,67,0,62,0,0]
  const bus=audio.createGain()
  bus.gain.value=.38
  bus.connect(audio.destination)
  function tone(midi,at,level,length,kind='sine'){
    const oscillator=audio.createOscillator(), envelope=audio.createGain()
    oscillator.type=kind
    oscillator.frequency.value=440*2**((midi-69)/12)
    if(!midi){
      oscillator.frequency.setValueAtTime(135,at)
      oscillator.frequency.exponentialRampToValueAtTime(47,at+.08)
    }
    envelope.gain.setValueAtTime(0,at)
    envelope.gain.linearRampToValueAtTime(level,at+.018)
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length)
    oscillator.connect(envelope).connect(bus)
    oscillator.start(at)
    oscillator.stop(at+length)
  }
  let next=audio.currentTime+.04,step=0
  function loop(){
    while(next<audio.currentTime+.2){
      const [bass,...notes]=chords[Math.floor(step/8)], beat=step%8
      if([0,3,6].includes(beat))notes.forEach((note,i)=>tone(note,next+i*.014,.078,2.1,'triangle'))
      if(beat===0||beat===5)tone(bass,next,.31,1.3)
      if(beat%4===0)tone(0,next,.39,.33)
      if(beat%2===1)tone(103,next,.019,.08,'triangle')
      if(lead[step])tone(lead[step],next,.105,1.4)
      next+=30/bpm
      step=(step+1)%lead.length
    }
  }
  loop()
  timer=setInterval(loop,70)
}
soundButton.onclick=mascot.onclick=toggleMusic
document.addEventListener('visibilitychange',()=>{if(document.hidden&&audio)silence()})
window.addEventListener('pagehide',silence)

// Both the catalog and consultation board use the chat's current demo calendar.
const sheet=$('#service-info')
const compare=$('.compare input')
compare.oninput=()=>$('.compare').style.setProperty('--split',compare.value+'%')
document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>{
  $('#list').classList.toggle('rows',btn.dataset.view==='rows')
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
})
function sendToChat(s,d,at){
  sheet.close()
  chat.showModal()
  state={s,d,day:at?.slice(0,10)}
  if(at && slots(state.day,d).includes(at)) review(at)
  else schedule(at?'Это время уже занято. Выберите другое.':services[s].name+' · '+services[s].price)
}
function timeButtons(parent,serviceId,d,options){
  options.forEach(at=>{
    const button=document.createElement('button')
    button.textContent=clock(at)
    button.setAttribute('aria-label',doctors[d].name+', '+clock(at))
    button.onclick=()=>sendToChat(serviceId,d,at)
    parent.append(button)
  })
}
function showService(i){
  const s=services[i],d=s.doc
  $('.preview').className='preview tone-'+i
  $('.preview .object').style.cssText=objectStyle(i)
  $('#service-name').textContent=s.name
  $('#cost').textContent=s.price
  $('#description').textContent=s.detail
  $('#service-info .specialist b').textContent=doctors[d].name
  $('#service-info .specialist small').textContent=doctors[d].role
  $('#service-info .specialist .face').style.backgroundPositionX=50*d+'%'
  const day=days().find(date=>slots(date,d).length)
  $('#soon').replaceChildren()
  if(day){
    const label=document.createElement('b')
    label.textContent=dayLabel(day)+' · МСК · Демозапись'
    $('#soon').append(label)
    timeButtons($('#soon'),i,d,slots(day,d))
  }
  $('#more-dates').onclick=()=>sendToChat(i,d)
  sheet.showModal()
  sheet.scrollTop=0
}
$('.dismiss').onclick=()=>sheet.close()
sheet.onclick=e=>{
  const r=sheet.getBoundingClientRect()
  if(e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))sheet.close()
}
document.querySelectorAll('.offer').forEach(btn=>btn.onclick=()=>showService(+btn.dataset.id))
let selectedDay
function renderSchedule(){
  const dates=days().filter(day=>doctors.some((_,d)=>slots(day,d).length)).slice(0,5)
  if(!dates.includes(selectedDay))selectedDay=dates[0]
  $('#dates').replaceChildren()
  dates.forEach(day=>{
    const btn=document.createElement('button')
    btn.textContent=dayLabel(day)
    btn.setAttribute('aria-pressed',String(selectedDay===day))
    btn.onclick=()=>{
      selectedDay=day
      $('#dates').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
      renderDoctors()
    }
    $('#dates').append(btn)
  })
  renderDoctors()
}
function renderDoctors(){
  $('#windows').replaceChildren()
  doctors.forEach((doc,d)=>{
    const row=document.createElement('div')
    row.className='schedule-row'
    row.innerHTML=`<div class="specialist"><i class="face" style="background-position-x:${50*d}%"></i><div><b>${doc.name}</b><small>${doc.role}</small></div></div><div class="hours"></div>`
    const free=selectedDay?slots(selectedDay,d):[]
    if(!free.length)row.lastChild.textContent='Свободных мест нет'
    else timeButtons(row.lastChild,5,d,free)
    $('#windows').append(row)
  })
}
renderSchedule()
window.addEventListener('storage',e=>{if(e.key===key)renderSchedule()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderSchedule()})
new IntersectionObserver(([entry])=>{
  document.body.classList.toggle('calculating',entry.isIntersecting)
}).observe($('.receipt'))

new IntersectionObserver(([entry])=>{
  document.body.classList.toggle('at-contacts',entry.isIntersecting)
}).observe($('#contacts'))
