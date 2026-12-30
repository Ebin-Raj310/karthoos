(()=>{
const el=document.createElement('dialog')
el.id='visit'
el.setAttribute('aria-labelledby','visitTitle')
el.innerHTML=`
<button class="dismiss" aria-label="Close appointment planner">×</button>
<h2 id="visitTitle" tabindex="-1">Book an <em>appointment</em></h2>
<div class="steps"><span>Visit</span><span>Your details</span><span>Review</span></div>
<div class="page">
<div class="picker">
<div class="panel">
<div class="month"><button aria-label="Previous month">‹</button><strong aria-live="polite"></strong><button aria-label="Next month">›</button></div>
<div class="days"></div>
</div>
<div>
<label class="choice"><span class="photo"></span><span><small>Choose a service</small><strong></strong><span class="visitPrice" aria-live="polite"></span></span><b>⌄</b><select aria-label="Choose a service"></select></label>
<div class="bar" aria-live="polite"></div>
<div class="times" role="group" aria-label="Preferred time"></div>
<p>Choose a preferred time. The salon will confirm availability and pricing.</p>
</div></div>
<div class="foot"><button class="primary" id="proceed">Continue</button></div>
</div>
<form class="page" hidden>
<p class="summary"></p>
<div class="fields">
<label>Full name<input name="customer" required autocomplete="name" maxlength="100"></label>
<label>Mobile number<input name="mobile" type="tel" required autocomplete="tel" maxlength="25"></label>
<label>Email (optional)<input name="email" type="email" autocomplete="email"></label>
<label>Preferred beautician (optional)<input name="stylist" maxlength="80"></label>
<label class="wide">Branch or other requests (optional)<textarea name="notes" rows="2" maxlength="400"></textarea></label>
</div>
<div class="foot"><button type="button" class="back">Back</button><button class="primary">Review request</button></div>
</form>
<div class="page" hidden>
<dl class="ticket"></dl>
<p>Select Karthoos Beauty Care in WhatsApp and send your request. Your visit is booked only when the salon confirms.</p>
<div class="foot"><button class="back">Edit details</button><a class="primary" target="_blank" rel="noopener noreferrer">Open WhatsApp</a></div>
</div>
<p role="alert" class="alert" hidden></p>`
document.body.append(el)
const q=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)]
const choice=q('select'),days=q('.days'),times=q('.times'),details=q('form'),alertBox=q('.alert')
const list=services.concat([...document.querySelectorAll('#services li')].map(li=>li.querySelector('.book').dataset.service))
const pictures=[3,0,17,17,15]
list.forEach((name,i)=>choice.add(new Option(name,i)))
function animate(node){node.classList.remove('enter');void node.offsetWidth;node.classList.add('enter')}
function visitPrice(){
 const rate=serviceRate(list[choice.selectedIndex])
 return rate?rate+' · Christmas offer':'Ask for price'
}
choice.onchange=()=>{
 const i=choice.selectedIndex
 q('.choice strong').textContent=list[i]
 q('.visitPrice').textContent=visitPrice()
 paint(q('.photo'),i<services.length?i:pictures[i-services.length])
 animate(q('.choice span.photo'))
}
choice.onchange()
let date,month,hour
const nowDay=()=>{const d=new Date();d.setHours(0,0,0,0);return d}
const label=d=>d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})
const clock=h=>((h%12)||12)+':00 '+(h<12?'AM':'PM')
const moment=(d,h)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),h)
const valid=(d,h)=>moment(d,h)>new Date()
const first=d=>new Date(d.getFullYear(),d.getMonth(),1)
function selectPage(i){
 all('.page').forEach((p,j)=>{p.hidden=i!==j;if(i===j)animate(p)})
 all('.steps span').forEach((p,j)=>{p.classList.toggle('lit',j<=i);if(i===j)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current')})
 alertBox.hidden=true
 el.scrollTop=0
 q('h2').focus({preventScroll:true})
}
function button(text,active,disabled,handler){
 const b=document.createElement('button')
 b.textContent=text;b.disabled=disabled;b.setAttribute('aria-pressed',active)
 b.onclick=handler
 return b
}
function drawTimes(){
 q('.bar').textContent=label(date)
 times.replaceChildren()
 if(hour!=null&&!valid(date,hour))hour=null
 for(let h=10;h<=18;h++){
 const b=button(clock(h),h===hour,!valid(date,h),()=>{
 hour=h;alertBox.hidden=true
 all('.times button').forEach(t=>t.setAttribute('aria-pressed',t===b))
 q('#proceed').disabled=false
 })
 times.append(b)
 }
 q('#proceed').disabled=hour==null
 animate(times)
}
function calendar(){
 const year=month.getFullYear(),m=month.getMonth()
 q('.month strong').textContent=month.toLocaleDateString('en-GB',{month:'long',year:'numeric'})
 q('.month button').disabled=month<=first(nowDay())
 days.innerHTML='Mo Tu We Th Fr Sa Su'.split(' ').map(day=>'<span>'+day+'</span>').join('')
 for(let n=1;n<=new Date(year,m+1,0).getDate();n++){
 const d=new Date(year,m,n)
 const b=button(n,+date===+d,!valid(d,18),()=>{
 date=d;hour=null;alertBox.hidden=true
 all('.days button').forEach(t=>t.setAttribute('aria-pressed',t===b))
 drawTimes()
 })
 b.setAttribute('aria-label',label(d))
 if(n===1)b.style.gridColumnStart=(d.getDay()+6)%7+1
 days.append(b)
 }
 animate(days)
}
all('.month button').forEach((b,i)=>b.onclick=()=>{
 month=new Date(month.getFullYear(),month.getMonth()+(i?1:-1),1)
 date=new Date(Math.max(+month,+nowDay()))
 if(!valid(date,18))date.setDate(date.getDate()+1)
 month=first(date);hour=null;calendar();drawTimes()
})
function resetDate(){
 date=nowDay()
 if(!valid(date,18))date.setDate(date.getDate()+1)
 month=first(date);hour=null;calendar();drawTimes()
}
function checkTime(){
 if(hour!=null&&valid(date,hour))return true
 resetDate();selectPage(0);alertBox.textContent='Please choose a future time.';alertBox.hidden=false;return false
}
for(const trigger of document.querySelectorAll('#reserve, #services .book')){
 trigger.onclick=()=>{
 const service=trigger.dataset.service
 if(service){
   choice.selectedIndex=list.indexOf(service)
   choice.onchange()
 }
 el.showModal()
 if(!date||!valid(date,18))resetDate()
 else{calendar();drawTimes()}
 selectPage(0)
}
}
q('.dismiss').onclick=()=>el.close()
el.onclick=e=>{const r=el.getBoundingClientRect();if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close()}
q('#proceed').onclick=()=>{
 if(!checkTime())return
 q('.summary').textContent=list[choice.selectedIndex]+' · '+visitPrice()+' · '+label(date)+' · '+clock(hour)
 selectPage(1)
}
all('.back').forEach((b,i)=>b.onclick=()=>selectPage(i))
details.oninput=e=>e.target.setCustomValidity('')
details.onsubmit=e=>{
 e.preventDefault()
 if(!checkTime())return
 const data=new FormData(details),get=k=>data.get(k).trim()
 const invalid=!get('customer')?'customer':(!/^[+0-9 ().-]+$/.test(get('mobile'))||!/^\d{7,15}$/.test(get('mobile').replace(/\D/g,'')))?'mobile':null
 if(invalid){
 const field=details.elements.namedItem(invalid)
 field.setCustomValidity(invalid==='customer'?'Enter your name.':'Enter a valid mobile number.')
 field.reportValidity();return
 }
 const rows=[['Service',list[choice.selectedIndex]],['Price',visitPrice()],['Preferred visit',label(date)+' at '+clock(hour)],['Name',get('customer')],['Mobile',get('mobile')],['Email',get('email')],['Beautician',get('stylist')],['Notes',get('notes')]].filter(r=>r[1])
 q('.ticket').replaceChildren()
 rows.forEach(([key,value])=>{
 const term=document.createElement('dt'),desc=document.createElement('dd')
 term.textContent=key;desc.textContent=value;q('.ticket').append(term,desc)
 })
 const message=['Hello Karthoos Beauty Care, I would like to request an appointment.',...rows.map(r=>r.join(': ')),'Please confirm availability and price.'].join('\n')
 q('a').href='https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent(message)
 selectPage(2)
}
q('a').onclick=e=>{if(!checkTime())e.preventDefault()}
})()

