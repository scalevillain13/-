'use strict'
const $ = s => document.querySelector(s)
const doctors = [
  {name:'Анна Соколова',role:'Детский стоматолог',years:'9 лет',match:/соколов|анн[еуаы]|терапевт/},
  {name:'Михаил Орлов',role:'Детский хирург',years:'14 лет',match:/орлов|михаил|хирург/},
  {name:'Елена Волкова',role:'Ортодонт',years:'8 лет',match:/волков|елен[еуаы]|ортодонт/}
]
const services=[
  ['Лёгкий кариес','3 900 ₽',0,'Обработка поверхностного участка и восстановление эмали. Стоимость за один зуб.','кариес|пломб|лечени|лечить|вылеч|полеч|дырк'],
  ['Профгигиена','3 500 ₽',0,'Чистка зубов, полировка и подбор домашнего ухода для ребёнка.','гигиен|чистк|чистить|камн|налет'],
  ['Герметизация','1 900 ₽',0,'Очистка и нанесение защитного покрытия на бороздки одного жевательного зуба.','герметиз|фиссур'],
  ['Исправление прикуса','от 25 000 ₽',2,'Изготовление и установка ортодонтической пластинки на одну челюсть. Срок и полную стоимость врач уточнит после осмотра.','прикус|брекет|ровн|крив|пластинк'],
  ['Удаление молочного зуба','от 2 900 ₽',1,'Удаление одного молочного зуба с местной анестезией. Сложность определяет хирург.','удал|вырва'],
  ['Консультация','1 500 ₽',0,'Знакомство, первичный осмотр и план лечения. Снимки оплачиваются отдельно.','консульт|осмотр|первич|провер|диагност'],
  ['Средний кариес','5 500 ₽',0,'Обезболивание, обработка поражённой части зуба и установка пломбы. Цена за один зуб.','средн'],
  ['Глубокий кариес','7 200 ₽',0,'Обезболивание, обработка глубокой полости, защитный слой и пломба. Без лечения каналов. Цена за один зуб.','глубок']
].map(([name,price,doc,detail,pattern])=>({name,price,doc,detail,match:new RegExp(pattern)}))
const caries=[0,6,7]
$('#tiers').innerHTML=caries.map(i=>`<button class="tier" data-id="${i}"><b>${services[i].name}</b><span>${services[i].price}</span><span class="expand">+</span></button>`).join('')
const objectStyle=id=>{const i=id===2?5:id>=6?0:id;return '--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*100+'%'}
$('#list').innerHTML=services.slice(0,6).map((s,i)=>`<button class="offer tone-${i}" data-id="${i}" aria-haspopup="dialog">
  <b>${i===0?"Лечение кариеса":s.name}</b>
  <span class="sculpture"><svg aria-hidden="true"><use href="#spark"/></svg><i class="object" style="${objectStyle(i)}"></i><svg aria-hidden="true"><use href="#spark"/></svg></span>
  <span class="cost">${i===0?"от ":""}${s.price}</span><span class="expand" aria-hidden="true">+</span>
</button>`).join('')
$('.track').innerHTML=Array(4).fill(['Терапия','Гигиена','Ортодонтия','Профилактика','Хирургия','Диагностика'].map(s=>`<span>${s}<svg><use href="#spark"/></svg></span>`).join('')).join('')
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
const key='forma.kids.v1'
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
  const req=parseRequest(t.replace(/\d+\s*(лет|год[ау]?|месяц[а-я]*)/g,''))
  const when=Object.keys(req).length>0
  const hits=services.flatMap((s,i)=>s.match.test(t)?[i]:[])
  const d=doctors.findIndex(doc=>doc.match.test(t))
  const price=/цен[ауые]|стоит|стоимост|прайс|сколько сто/.test(t)||intent==='price'
  const bookNow=/запиш|записа|брон|окош|свобод|расписан|врем[яе]/.test(t)||intent==='book'||when
  if(/отмен|перенес|перенос|мои зап|моя зап|моя брон|когда я зап/.test(t)||intent==='manage')return manage()
  if(/метро|адрес|находитесь|добратьс|контакт|телефон/.test(t)||intent==='address'||intent==='hours'||/работаете|открыт/.test(t))
    return say('Москва, ул. Остоженка, 42, метро «Парк культуры». Открыты ежедневно с 9:00 до 21:00. В демо доступна только онлайн-запись.',[book,main])

  if(/болит|болят|бол[ьи]|отек|опух|кровь|таблет|лекар|диагноз|что делать|антибиот/.test(t))
    return say('Я помогаю с записью. Оценить симптомы и назначить лечение может только врач. Для обращения за помощью свяжитесь с реальной клиникой. На этом сайте запись учебная.',[['Посмотреть врачей',team],main])
  if(/во сне|наркоз|анестези|седац/.test(t))return say('Общая анестезия — от 15 000 ₽ за первый час. Лечение оплачивается отдельно. Возможность и риски обсуждают с врачом. Записать на предварительную консультацию за 1 500 ₽?',[['Консультация',()=>service(5)],main])
  if(/кариес|пломб|средн|глубок|легк/.test(t)){
    const level=/глубок/.test(t)?7:/средн/.test(t)?6:/легк|поверхност/.test(t)?0:null
    if(level===null)return say('Цена за один зуб зависит от глубины кариеса. Её определит врач на осмотре.',[...caries.map(i=>[services[i].name+' · '+services[i].price,()=>service(i,req)]),['Осмотр',()=>service(5,req)],main])
    hits.splice(0,hits.length,level)
  }
  if(!hits.length&&!bookNow&&/ребен|детск|детей|возраст/.test(t))return say('Мы принимаем детей с первого зуба до 18 лет. На первом приёме знакомим ребёнка с кабинетом и проводим осмотр вместе с родителями.',[book,main])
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
const estimateOrder=[5,1,0,6,7,2,3,4]
const limits=[32,1,32,2,32,1,32,32]
const units=['за зуб','за процедуру','за зуб','за челюсть','за зуб','за визит','за зуб','за зуб']
const counts=[0,0,0,0,0,1,0,0]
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
  ['Вера','Профгигиена','Сын сначала почистил зубы игрушечному дракончику, потом сам забрался в кресло. Дома теперь показывает нам, как держать щётку.'],
  ['Антон','Консультация хирурга','Дочка волновалась из-за молочного зуба. Михаил ответил на все её вопросы и договорился с ней о знаке для паузы.'],
  ['Ольга','Исправление прикуса','Елена показала сыну, как надевать пластинку. Перед уходом он сам всё повторил и выбрал цвет футляра.'],
  ['Лев','Лечение кариеса','Записал дочку через чат. Когда в школе перенесли занятия, выбрал другое время прямо с телефона.']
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

// Both the catalog and consultation board use the chat's current demo calendar.
const sheet=$('#service-info')
const comparison=$('.compare input')
function changeComparison(){
  const value=comparison.value
  $('.compare').style.setProperty('--split',value+'%')
  comparison.setAttribute('aria-valuetext','До '+value+'%, после '+(100-value)+'%')
}
comparison.value=100
comparison.oninput=changeComparison
changeComparison()
const phases=[...document.querySelectorAll('.steps-nav button')]
phases.forEach((button,index)=>button.onclick=()=>{
  phases.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)))
  document.querySelectorAll('.dream-content>div').forEach((item,i)=>item.hidden=i!==index)
  $('#sleep').dataset.phase=index
})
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
  $('.preview').className='preview tone-'+(i>=6?0:i)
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
document.querySelectorAll('.offer,.tier').forEach(btn=>btn.onclick=()=>btn.matches('.offer[data-id="0"]')?$('#caries').scrollIntoView():showService(+btn.dataset.id))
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
