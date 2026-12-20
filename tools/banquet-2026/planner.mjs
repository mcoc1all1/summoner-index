import {model} from './engine.mjs'
const $=id=>document.getElementById(id), num=n=>n.toLocaleString('en-US')
const line=(l,r)=>'<div class="bq-line"><span>'+l+'</span><strong>'+r+'</strong></div>'
const fold=(name,body)=>'<details><summary>'+name+'</summary>'+body+'</details>'
const items=arr=>Array.from(arr).map(([k,v])=>line(k,num(v))).join('')
const list=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
const sets=['Realm','Alliance','Solo']
const key='summonerindex:banquet26:v1'
function clock(){
 const now=Date.now(),start=Date.parse('2026-12-21T18:00Z'),end=Date.parse('2027-01-04T18:00Z')
 const min=Math.ceil(((now<start?start:end)-now)/60000)
 $('timer').textContent=now>=end?'Event ended · 4 Jan 2027':(now<start?'Starts in ':'Ends in ')+Math.floor(min/1440)+'d '+Math.floor(min%1440/60)+'h '+min%60+'m'
}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#plan='))location.reload()})
clock();setInterval(clock,30000)
async function init(){
 const data=await (await fetch('./event.json')).json()
 const {rows,plan,groupOK,extra}=model(data)
 const form=$('resources'),fields=[...form.elements],get=k=>form.elements.namedItem(k)
 form.onsubmit=e=>e.preventDefault()
 let shared=location.hash.startsWith('#plan=')
 let params=new URLSearchParams(shared?location.hash.slice(6):'')
 if(!shared)try{params=new URLSearchParams(localStorage.getItem(key)||'')}catch{}
 const clamp=(e,x)=>Math.min(Number(e.max),Math.max(0,Math.floor(Number(x)||0)))
 for(const e of fields){
  if(e.type==='number'){e.min=0;e.max=['realm','alliance'].includes(e.name)?1e12:1e8;e.inputMode='numeric'}
  const x=params.get(e.name)
  if(x==null)continue
  if(e.type==='checkbox')e.checked=x==='1'
  else if(e.type==='number')e.value=clamp(e,x)||''
  else if([...e.options].some(a=>a.value===x))e.value=x
 }
 const read=()=>Object.fromEntries(fields.map(e=>[e.name,e.type==='checkbox'?e.checked:e.type==='number'?clamp(e,e.value):Number(e.value)]))
 const serialize=()=>new URLSearchParams(Object.entries(read()).map(([k,v])=>[k,+v])).toString()
 const ranks=['Realm Ranks','Alliance Ranks']
 $('tables').innerHTML=fold('Claimable rewards <span id="totalCount"></span>','<small>Milestones only. Crystal drops, ranked prizes and selector contents are excluded.</small><div id="totals"></div>')+
 sets.map(t=>fold(t+' milestones <span id="'+t+'Count"></span>','<select aria-label="'+t+' milestone filter" id="'+t+'Filter"><option>All</option><option>Achieved</option><option>Remaining</option></select><div id="'+t+'Rows"></div>')).join('')+
 ranks.map((t,i)=>fold(t,'<label>Rank bracket<select id="rank'+i+'">'+Object.keys(data[t]).map(k=>'<option>'+k+'</option>').join('')+'</select></label><div id="prizes'+i+'"></div>')).join('')
 ranks.forEach((t,i)=>{
  const el=$('rank'+i)
  el.onchange=()=>$('prizes'+i).innerHTML=items(data[t][el.value])
  el.onchange()
 })
 $('guide').innerHTML=fold('Crystal costs and scoring',data.rates.map(([k,p,b,x])=>line(k+' · '+p+' Units',b+' buy + '+x+' open')).join('')+'<p>Buying with Units and opening both earn points. Free crystals earn opening points only. The announcement does not specify Doom Scrip exchange scoring. Switch to 100 if only opening counts.</p>')+
 fold('Superior and Jubilant drops','<h3>Superior Banquet Grace</h3>'+list(data.drops[0])+'<h3>Jubilant</h3>'+list(data.drops[1])+'<p>Kabam mentions Tier 7 Class Catalyst fragments in its overview but omits them from the detailed Jubilant list. Drop rates are unspecified.</p>')+
 fold('Latverian Elite champions',data.champs.map(([c,a,b])=>line(c,a+' / '+b)).join('')+'<p>Each selector includes one 7★ champion, one class token and one champion token. You can choose each option up to five times. The first 48 Solo milestones award selectors and the next 60 award Box Keys.</p>')+
 fold('Eligibility and calculation rules','<p>Conqueror or above can participate. Buy and open during the event. For Alliance credit, wait until you have been a member for 14 days. Jessica Jones is the last Realm milestone that needs only personal points.</p><p>Plan the entire event from your starting balance. This assumes every purchased crystal is opened. Reinvestment spends eligible Unit rewards on the same crystal type until no further purchase is possible. Enter each free opening once, including redeemed Banquet Crystal Selectors. Ranked rewards depend on final placement.</p><p>Your inputs stay in this browser. Copied links include your plan settings.</p>')
 const title=r=>r.track+' · '+num(r.points)+' pts · '+r.rewards.find(([k])=>k.startsWith('7★'))?.[0]
 $('target').innerHTML=rows.map((r,i)=>'<option value="'+i+'">'+(title(r).replace(/undefined$/,r.rewards[0][0]))+'</option>').join('')
 const featured=[['Solo',7200,'First Elite Selector'],['Alliance',13600,'Wolverine (Weapon X)'],['Realm',16400,'Jessica Jones'],['Realm',23040,'Deathless Selector'],['Realm',26400,'Doctor Doom (Doomsday)'],['Realm',33600,'Hercules (First Appearance)']]
 $('target').value=rows.findIndex(r=>r.track==='Solo'&&r.points===75600)
 function update(){
  const o=read(),p=plan(o),totals=new Map()
  get('alliance').disabled=o.allA;get('realm').disabled=o.allR
  const ready=r=>p.points>=r.points&&groupOK(o,r)
  const group=r=>groupOK(o,r)?'':r.track==='Alliance'&&!o.eligible?'Alliance eligibility required':r.track+' needs '+num(r.group)+' pts'
  for(const r of rows)if(ready(r))for(const [k,v]of r.rewards)totals.set(k,(totals.get(k)||0)+v)
  $('totals').innerHTML=items(totals)||'<p>No milestones reached yet.</p>'
  $('totalCount').textContent=totals.size+' types'
  $('settings').textContent=(o.eligible?'Alliance enabled':'No Alliance')+(o.allR?' · Full Realm':'')
  $('freeCount').textContent=num(o.free0+o.free1+o.free2)
  const picks=totals.get('7★ Latverian Elite Selector')||0
  $('result').innerHTML='<div class="kpis">'+[['Event points',p.points],['Elite selectors',picks],['Units left',p.left]].map(([l,v])=>'<div>'+l+'<b>'+num(v)+'</b></div>').join('')+
   line('Crystals opened',num(p.opens))+line('Units earned back',num(p.back))+'<details id="math" '+($('math')?.open?'open':'')+'><summary>Spending details</summary>'+items([['Initial purchases',p.initial],['Extra purchases from refunds',p.count-p.initial],['Total Units spent',p.spent],['Net cost after rewards',p.spent-p.back],['Crystal selectors earned (manual entry)',totals.get('Banquet Crystal Selector')||0]])+'</details>'
  $('mobileResult').textContent=num(p.points)+' pts · '+picks+' Elite picks · '+num(p.left)+' Units left'
  function meter(r,label){
   const gap=Math.max(0,r.points-p.points),cost=gap?extra(o,r.points):0
   return '<div class="goal '+(ready(r)?'met':'')+'">'+line(label,ready(r)?'Reached':gap?'+'+num(cost)+' Units':'Group pending')+'<progress aria-label="'+label+'" value="'+Math.min(r.points,p.points)+'" max="'+r.points+'"></progress><small>'+num(r.points)+' pts'+(gap?' · '+num(gap)+' short':'')+(group(r)?' · '+group(r):'')+'</small></div>'
  }
  $('targets').innerHTML=featured.map(([t,x,l])=>meter(rows.find(r=>r.track===t&&r.points===x),l)).join('')
  const target=rows[Number($('target').value)]
  $('custom').innerHTML=meter(target,target.track+' target')+items(target.rewards)
  for(const t of sets){
   const arr=rows.filter(r=>r.track===t),filter=$(t+'Filter').value
   $(t+'Count').textContent=arr.filter(ready).length+' / '+arr.length
   $(t+'Rows').innerHTML=arr.filter(r=>filter==='All'||ready(r)===(filter==='Achieved')).map(r=>'<article class="'+(ready(r)?'met':'')+'">'+line(num(r.points)+' pts',ready(r)?'Reached':r.points>p.points?num(r.points-p.points)+' pts short':'Group pending')+(r.group?'<small>'+t+' target '+num(r.group)+(group(r)?' · Pending':' · Met')+'</small>':'')+items(r.rewards)+'</article>').join('')||'<p>No matching milestones.</p>'
  }
 }
 function save(){
  $('url').hidden=true
  if(shared){history.replaceState(null,'',location.pathname);shared=false}
  try{localStorage.setItem(key,serialize());$('saved').textContent='Saved on this device.'}catch{$('saved').textContent='Storage unavailable. Copy your plan link to keep it.'}
 }
 form.oninput=()=>{update();save()}
 form.onchange=e=>{if(e.target.type==='number')e.target.value=clamp(e.target,e.target.value)||'';update();save()}
 for(const t of sets)$(t+'Filter').onchange=update
 $('target').onchange=update
 $('reset').onclick=()=>{form.reset();sets.forEach(t=>$(t+'Filter').selectedIndex=0);update();save()}
 $('share').onclick=async()=>{
  const url=location.origin+location.pathname+'#plan='+serialize()
  try{await navigator.clipboard.writeText(url);$('saved').textContent='Plan link copied.'}
  catch{$('url').hidden=false;$('url').value=url;$('url').select();$('saved').textContent='Copy the selected link.'}
 }
 update();$('planner').hidden=false;$('notice').hidden=true
 $('saved').textContent=shared?'Shared plan. Editing it replaces your saved inputs.':'Inputs save on this device.'
}
init().catch(err=>{console.error(err);$('fallback').hidden=false;$('notice').textContent='Could not load the calculator. Refresh the page or download the Excel planner.'})
