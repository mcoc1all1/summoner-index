import {art} from './emblems.3d4dc9e866749675.mjs';
import {classify} from './schedule.3d4dc9e866749675.mjs';

const find=(parent,s)=>parent.querySelector(s);
function make(tag,cls,text){
 const n=document.createElement(tag);n.className=cls;
 if(text)n.textContent=text;
 return n;
}
const sections=['live-now','coming-up','latest-news','recently-ended'];
const labels=['Active','Upcoming','News','Ended'];
const month=new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'});
function updateStamp(card){
 const stamp=find(card,'.date-block');
 const news=card.matches('.news-card');
 const state=news?'news':classify(card);
 const start=state==='upcoming';
 const when=news?find(card,'time')?.dateTime:start?card.dataset.start:card.dataset.end;
 if(!stamp||!when||Number.isNaN(Date.parse(when)))return;
 const date=new Date(when);
 const action=news?'Checked':start?'Starts':state==='ended'?'Ended':'Ends';
 stamp.replaceChildren(make('small','',action),make('strong','',String(date.getUTCDate()).padStart(2,'0')),make('span','',month.format(date)));
 stamp.setAttribute('aria-label',action+' '+when+(news?'':' PT'));
 stamp.title=stamp.getAttribute('aria-label');
}
function digestCard(card){
 const details=find(card,'.live-card-details'),title=find(card,'h3'),meta=find(card,'.live-card-top');
 if(!details||!title||!meta||card.classList.contains('digest-row'))return;
 const trigger=find(details,'summary');
 if(!trigger)return;
 const stamp=make('span','date-block'),copy=make('span','digest-copy');
 const dates=find(card,'.live-dates'),news=card.matches('.news-card');
 const more=find(trigger,'.live-card-more'),less=find(trigger,'.live-card-less');
 more?.remove();less?.remove();
 const teaser=find(trigger,'.live-card-teaser');
 if(teaser)teaser.remove();
 const name=make('span','digest-title',title.textContent);
 if(news){
  const checked=find(meta,'time')?.dateTime;
  if(checked&&Number.isFinite(Date.parse(checked))){
   const prefix=new Date(checked).toLocaleDateString('en-US',{month:'long',day:'numeric',timeZone:'UTC'});
   if(name.textContent.startsWith(prefix+' · '))name.textContent=name.textContent.slice(prefix.length+3);
  }
 }
 title.remove();
 copy.append(meta,name);
 if(teaser)copy.append(teaser);
 const expand=make('span','digest-toggle');expand.setAttribute('aria-hidden','true');
 trigger.replaceChildren(stamp,copy,expand);
 if(dates)trigger.after(dates);
 if(news){
  const time=find(meta,'time');
  if(time){time.classList.add('digest-time');trigger.after(time)}
 }
 card.classList.add('digest-row');
 updateStamp(card);
 if(news){
  const icon=/gift|sale|banquet|crystal/i.test(name.textContent)?'chest':/faction|dojo|battle/i.test(name.textContent)?'swords':card.dataset.category==='champions'?'helmet':'news';
  stamp.replaceChildren(art(icon));stamp.removeAttribute('aria-label');stamp.removeAttribute('title');
  const time=find(details,'time');if(time)meta.append(time);
 }
 const status=find(card,'[data-live-status]');
 if(status)new MutationObserver(()=>updateStamp(card)).observe(status,{attributes:true,attributeFilter:['data-state']});
}
export function digest(){
 const nav=document.querySelector('.live-jump');
 const panels=sections.map(id=>document.getElementById(id));
 const cards=[...document.querySelectorAll('.news-card,.live-card')];
 if(!cards.length)return;
 if(!nav||panels.some(p=>!p)){
  if(document.body.dataset.page==='/events/archive')cards.forEach(digestCard);
  return;
 }
 const main=document.getElementById('main');
 const buttons=sections.map(id=>find(nav,'a[href="#'+id+'"]'));
 if(buttons.some(a=>!a))return;
 cards.forEach(digestCard);
 main.classList.add('digest');
 const extra=make('nav','digest-guides');
 extra.setAttribute('aria-label','Related event guides');
 for(const a of [...nav.querySelectorAll('a')])if(!buttons.includes(a))extra.append(a);
 const notes=make('section','digest-notes');
 const heading=make('h2','','Event briefings');notes.append(heading);
 for(const note of main.querySelectorAll('.live-editorial-note'))notes.append(note);
 panels[2].after(notes);notes.after(extra);
 const filters=find(main,'.live-filter-bar');
 const cal=find(main,'.agenda');
 if(cal){
  const tools=make('div','digest-tools');
  nav.after(tools);
  tools.append(filters.closest('.live-mobile-categories')||filters,cal);
  const summary=find(cal,'summary');
  summary.replaceChildren(art('calendar'),'Calendar');
  const zone=make('small','calendar-zone','Dates in Pacific time');summary.after(zone);
 }
 const tabCounts=[];
 buttons.forEach((a,i)=>{
  const n=make('span','digest-count');
  a.replaceChildren(make('span','',labels[i]),n);
  tabCounts.push(n);a.setAttribute('aria-controls',sections[i]);
 });

 function totals(){
  panels.forEach((p,i)=>{
   const all=[...p.querySelectorAll('.digest-row')];
   const selected=find(filters,'[aria-pressed=true]')?.dataset.liveFilter||'all';
   const matching=all.filter(c=>selected==='all'||c.dataset.category===selected);
   tabCounts[i].textContent=String(matching.length);
   buttons[i].setAttribute('aria-label',labels[i]+' · '+matching.length);
   const lead=matching[0];
   const day=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Los_Angeles'});
   let last='';
   if(i===0)for(const card of matching){
    const days=(Date.parse(card.dataset.end)-Date.parse(day))/86400000;
    const group=days<=0?'Ending today':days<=3?'Next 3 days':days<=7?'Within a week':days<=30?'Later':'Long-term';
    card.dataset.urgency=days<=0?'today':days<=3?'soon':'ongoing';
    card.dataset.band=group===last?'':group;last=group;
   }
   for(const card of all)card.classList.toggle('digest-lead',card===lead&&i!==3);
  });
 }
 function select(i){

  panels.forEach((p,k)=>{
   p.hidden=k!==i;
   if(i===k)buttons[k].setAttribute('aria-current','location');
   else buttons[k].removeAttribute('aria-current');
  });
  notes.hidden=i!==2||notes.children.length<2;
 }
 function locate(scroll){
  const target=document.getElementById(location.hash.slice(1));
  const panel=target?.closest('.live-section');
  const index=panels.indexOf(panel);
  const row=target?.closest('.digest-row');
  if(row?.hidden)find(filters,'[data-live-filter=all]')?.click();
  select(index>=0?index:target?.closest('.digest-notes')?2:0);
  if(row){
   if(cal)cal.open=false;
   find(row,'details').open=true;
   requestAnimationFrame(()=>row.scrollIntoView({block:'start',behavior:'instant'}));
  }else if(scroll&&index>=0)nav.scrollIntoView({block:'start',behavior:'instant'});
 }
 nav.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const i=buttons.indexOf(a);if(i<0)return;
  e.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  if(cal)cal.open=false;
  select(i);
  if(nav.getBoundingClientRect().top<0)nav.scrollIntoView({block:'start'});
 });
 window.addEventListener('hashchange',()=>locate(true));
 if(cal)cal.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash)locate(true)});
 const observer=new MutationObserver(records=>{
  totals();
  const moved=records.some(r=>Array.from(r.addedNodes).some(n=>n.id&&'#'+n.id===location.hash));
  if(moved)locate(false);
 });
 for(const panel of panels)observer.observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 filters.addEventListener('click',()=>queueMicrotask(totals));
 totals();locate(false);
}
