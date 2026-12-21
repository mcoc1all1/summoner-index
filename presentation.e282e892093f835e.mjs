import {digest} from './digest.e282e892093f835e.mjs';
import {adorn} from './insignia.e282e892093f835e.mjs';
import {art} from './emblems.e282e892093f835e.mjs';
import {effect,showEffects} from './effects.e282e892093f835e.mjs';
import {applyRosterUpdates} from './roster-updates.e282e892093f835e.mjs';
import {readRoster,requirementCheck} from './roster.e282e892093f835e.mjs';
import {classify,relative,todayKey} from './schedule.e282e892093f835e.mjs';
const base=document.body.dataset.base||'';
const $=(s,p=document)=>p.querySelector(s);
function make(tag,cls='',text=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
}
function link(url,title,cls=''){
 const a=make('a',cls,title);a.href=base+url;return a;
}
function fold(title,icon,cls=''){
 const d=make('details','spotlight '+cls),s=make('summary','',title);
 s.prepend(art(icon));d.append(s);return d;
}
const cycle=['Cosmic','Tech','Mutant','Skill','Science','Mystic'];
function wheel(){
 const dial=$('.class-dial');if(!dial)return;
 const buttons=[...dial.querySelectorAll('a')];
 const note=make('span','class-tip');
 dial.before(note);
 function clear(){for(const b of buttons)b.removeAttribute('data-edge');note.hidden=true}
 clear();
 buttons.forEach((b,i)=>{
  const next=buttons[(i+1)%6],prev=buttons[(i+5)%6];
  const label=i===6?'Universal champions':cycle[i]+' • Advantage vs '+cycle[(i+1)%6]+' • Weak vs '+cycle[(i+5)%6];
  b.setAttribute('aria-label',label+' • Browse champions');
  b.removeAttribute('title');
  function show(){
   clear();note.hidden=false;note.textContent=label;
   if(i<6){next.dataset.edge='win';prev.dataset.edge='loss'}
  }
  b.onfocus=show;b.onpointerenter=show;b.onblur=clear;b.onpointerleave=clear;
  if(i<6){
   const arrow=make('span','dial-arrow');arrow.append(art('direction'));arrow.setAttribute('aria-hidden','true');
   arrow.style.setProperty('--angle',30+60*i+'deg');dial.append(arrow);
  }
 });
}
const historyKey='si:recent-guides:v1';
function privacy(){
 const saved=$('#clear-storage');if(!saved)return;
 const note=make('p','','Recently viewed guides are kept on this browser. The home page shows up to six champion IDs as links. Clearing these links leaves your favourites and roster intact.');
 const button=make('button','','Clear recent guides');
 saved.parentElement.before(note);saved.after(button);
 button.onclick=()=>{
  try{localStorage.removeItem(historyKey);button.textContent='Recent guides cleared'}
  catch{button.textContent='Storage unavailable'}
 };
}
function recent(){
 let ids=[];
 try{const list=JSON.parse(localStorage.getItem(historyKey)||'[]');if(Array.isArray(list))ids=list.filter(id=>typeof id==='string').slice(0,6)}catch{}
 const profile=$('.profile-head h1');
 if(profile){
  const id=document.body.dataset.page.split('/').filter(Boolean).pop();
  try{localStorage.setItem(historyKey,JSON.stringify([id,...ids.filter(n=>n!==id)].slice(0,6)))}catch{}
 }
 return ids;
}
async function home(db,ids){
 const host=$('.live-home-callout');if(!host)return;
 wheel();
 const byId=new Map((db?.champions||[]).map(c=>[c.id,c]));
 const wrap=make('section','home-browse');host.after(wrap);
 function shelf(title,icon,keys,canClear){
  const entries=keys.map(id=>byId.get(id)).filter(Boolean);if(!entries.length)return;
  const box=fold(title,icon,canClear?'history-shelf':'roster-shelf'),grid=make('div','mini-links');
  box.open=matchMedia('(min-width:1000px)').matches;
  for(const c of entries){
   const a=link('/champions/'+c.id,c.name);
   if(c.class){
    a.classList.add(c.class.toLowerCase());a.prepend(art(c.class.toLowerCase()));
   }else a.prepend(art('helmet'));
   grid.append(a);
  }
  box.append(grid);wrap.append(box);
  if(canClear){
   const clear=make('button','mini-clear','Clear recent guides');
   clear.onclick=()=>{try{localStorage.removeItem(historyKey);box.remove()}catch{clear.textContent='Storage unavailable'}};
   box.append(clear);
  }
 }
 shelf('December roster additions','helmet',['star-lord-kitty-pryde','doctor-doom-doomsday','doctor-doom-stellar-forged','magik-stellar-forged','mister-fantastic-victorious','human-torch-victorious','invisible-woman-victorious','thing-victorious']);
 shelf('Recently viewed','clock',ids,true);
 const panel=fold('Event highlights','calendar','highlights');
 const grid=make('div','mini-links');panel.append(grid);wrap.prepend(panel);
 panel.open=matchMedia('(min-width: 1000px)').matches;
 grid.append(make('span','loading-line','Loading schedule…'));
 try{
  const response=await fetch(base+'/events/');if(!response.ok)throw Error();
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');
  const cards=[...doc.querySelectorAll('[data-live-event]')].filter(c=>['upcoming','live'].includes(classify(c)));
  const order=c=>classify(c)==='live'?'0'+(c.dataset.end||'9999'):'1'+c.dataset.start;
  cards.sort((a,b)=>order(a).localeCompare(order(b)));
  if(!cards.length)throw Error();
  grid.replaceChildren();
  for(const c of cards.slice(0,3)){
   const state=classify(c),a=link('/events#'+eventId(c),$('h3',c).textContent);
   a.prepend(make('small','',relative(c,state)));grid.append(a);
  }
 }catch{panel.remove()}
}
function eventId(card){
 return 'schedule-'+card.dataset.start+'-'+$('h3,.digest-title',card).textContent.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,72);
}
function calendar(){
 const bar=$('.live-filter-bar');if(!bar)return;
 const view=fold('Event calendar · Pacific time','calendar','agenda');
 const rows=make('div','agenda-days');view.append(rows);(bar.closest('details')||bar).after(view);
 const date=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',weekday:'short',timeZone:'UTC'});
 const cards=[...document.querySelectorAll('[data-live-event]')];
 for(const c of cards)c.id=eventId(c);
 function draw(){
  const upcoming=[],now=todayKey();rows.replaceChildren();
  for(const c of cards){
   const state=classify(c);
   if(c.hidden||!c.isConnected||!['live','upcoming'].includes(state))continue;
   const {start,end}=c.dataset;
   c.classList.remove('featured-event');
   const days=86400000;
   if(!c.dataset.closes&&state==='live'&&end&&end>=start){
    const progress=(Date.parse(now)-Date.parse(start))/(Date.parse(end)-Date.parse(start)+days);
    c.style.setProperty('--elapsed',Math.min(100,Math.max(0,100*progress))+'%');
    c.classList.add('dated-event');
   }
   if(state==='upcoming')upcoming.push([start,'Starts',c]);
   if(end&&end>=now)upcoming.push([end,'Ends',c]);
  }
  upcoming.sort(([a],[b])=>a.localeCompare(b));
  const top=cards.find(c=>c.isConnected&&!c.hidden&&c.dataset.opens&&classify(c)==='live')||upcoming[0]?.[2];
  top?.classList.add('featured-event');
  let last='';
  for(const [day,action,c] of upcoming){
   if(day!==last)rows.append(make('h3','',date.format(new Date(day))));last=day;
   const a=make('a','',$('h3,.digest-title',c).textContent);a.href='#'+c.id;
   a.prepend(make('small',action==='Ends'?'ending':'',action));rows.append(a);
  }
  if(!last)rows.append(make('p','','No scheduled dates for this category.'));
 }
 draw();
 const observer=new MutationObserver(draw);
 for(const c of cards)observer.observe(c,{attributes:true,attributeFilter:['hidden']});
 for(const group of document.querySelectorAll('[data-live-target]'))observer.observe(group,{childList:true});
 const target=document.getElementById(location.hash.slice(1));
 if(target?.matches('[data-live-event]'))requestAnimationFrame(()=>target.scrollIntoView());
}
function roster(db){
 const count=$('#roster-count');if(!count||!db)return;
 const stats=fold('Collection overview','shield','collection'),out=make('div','collection-body');
 stats.append(out);count.after(stats);
 let catalog;
 async function update(){
  if(!stats.open)return;
  const owned=readRoster(db).champions;
  const index=new Map(db.champions.map(c=>[c.id,c]));
  out.replaceChildren();
  const total=owned.length,summary=make('div','scoreline');
  summary.append(make('strong','',total+' / '+index.size),make('span','',Number((total*100/index.size).toFixed(1))+'% collected'),make('span','',owned.filter(r=>r.awakened).length+' awakened'));
  out.append(summary);
  if(!total){out.append(make('p','','Mark a champion as owned to see your class and immunity coverage.'));return}
  for(const cls of [...cycle,'Universal']){
   const n=owned.filter(r=>index.get(r.id)?.class===cls).length;
   if(!n)continue;
   const line=make('div','class-bar '+cls.toLowerCase()),meter=make('progress');
   meter.value=n;meter.max=total;meter.setAttribute('aria-label',cls+' share');
   line.append(art(cls.toLowerCase()),make('span','',cls),meter,make('strong','',n));out.append(line);
  }
  const rarity=new Map();
  for(const r of owned){const k=r.rarity?r.rarity+'★':'Unspecified';rarity.set(k,(rarity.get(k)||0)+1)}
  out.append(make('p','',Array.from(rarity,([k,v])=>k+' × '+v).join('  ·  ')));
  const holder=make('div','coverage-box','Loading protections…');out.append(holder);
  try{
   catalog??=fetch(base+'/catalog-champions.e282e892093f835e.json').then(r=>r.json()).then(data=>{applyRosterUpdates(data);return data});
   const data=await catalog;
   const pool=new Set(owned.map(c=>c.id)),effects=new Map(data.immunities.map(i=>[i.id,i.name]));
   holder.replaceChildren(make('strong','','Reviewed debuff immunities'));
   for(const availability of ['always','conditional']){
    const totals=new Map();
    for(const c of data.champions.filter(c=>pool.has(c.id))){
     const found=new Set((c.protections||[]).filter(p=>p.availability===availability&&p.forms?.includes('debuff')).map(p=>effects.get(p.effectId)).filter(Boolean));
     for(const name of found)totals.set(name,(totals.get(name)||0)+1);
    }
    const row=make('div','chips');holder.append(make('p','',availability==='always'?'Always active':'Conditional'),row);
    if(!totals.size)row.textContent='None recorded';
    for(const [name,n] of [...totals].sort((a,b)=>b[1]-a[1])){
     const chip=make('span','chip',name+' × '+n);effect(chip,name,true);row.append(chip);
    }
   }
  }catch{catalog=null;holder.textContent='Protection data unavailable.'}
 }
 stats.ontoggle=update;
 new MutationObserver(update).observe(count,{childList:true});
 $('#roster-list').addEventListener('submit',()=>queueMicrotask(update));
}
function matchup(root,db){
 const defender=db?.champions?.find(c=>c.id===root.dataset.target);
 const mode=$('#counter-mode')?.value;
 const roster=db?readRoster(db).champions:[];
 if(!defender)return;
 for(const card of root.querySelectorAll('.counter-card')){
  const head=$('.counter-head',card);if(!head||$('.versus',head))continue;
  const attacker=$('.badge',head)?.textContent.trim();
  const id=$('a',head)?.pathname.split('/').filter(Boolean).pop();
  const option=db.counters?.find(c=>c.attackerId===id&&c.defenderId===defender.id&&(!mode||c.modeIds.includes(mode)));
  const owned=roster.find(row=>row.id===id);
  if(option?.score===3&&(!owned||requirementCheck(option,owned).eligible)){
   const featured=make('small','featured-pick','Featured pick');
   featured.prepend(art('star'));featured.title='High matchup score in the guide. Check the node and build requirements.';
   $('.counter-head h3',card)?.closest('a')?.before(featured);
  }
  const idx=cycle.indexOf(attacker);
  const tag=make('div','versus'),opponent=link('/champions/'+defender.id,defender.name,defender.class.toLowerCase());
  opponent.prepend(art(defender.class.toLowerCase()));
  tag.append(make('small','','VS'),opponent);
  opponent.append(make('span','defender-label',defender.class));head.append(tag);
  if(idx>=0&&cycle.includes(defender.class)){
   const advantage=cycle[(idx+1)%6]===defender.class;
   const weak=cycle[(idx+5)%6]===defender.class;
   const text=advantage?'↑ Class advantage':weak?'↓ Class disadvantage':'Neutral classes';
   const info=make('span','class-edge '+(advantage?'positive':weak?'negative':''),text);
   info.title='Standard class relationship. Check the defender kit and nodes.';
   head.after(info);
  }
  if($('.ownership.owned',card))card.classList.add('in-collection');
  const plan=$('.counter-glance-plan',card);
  const prompt=$('.ownership:not(.owned,.not-owned)',card);
  if(prompt&&plan)plan.closest('.counter-glance')?.after(prompt);
  if(plan){
   const abilities=[...card.querySelectorAll('.counter-context > .chips .chip')].slice(0,3);
   if(abilities.length){
    const strip=make('div','chips matchup-utility');strip.setAttribute('aria-label','Relevant abilities');
    for(const chip of abilities)strip.append(chip);
    plan.before(strip);
   }
  }
 }
}
function highlight(root){
 const input=$(root.id==='search-results'?'#global-query':'#champ-query');
 const q=input?.value.trim().toLowerCase();if(!q)return;
 for(const el of root.querySelectorAll('.search-result h3,.champion-card-title h3 a')){
  const s=el.textContent,i=s.toLowerCase().indexOf(q);if(i<0||el.children.length)continue;
  el.replaceChildren(s.slice(0,i),make('mark','',s.slice(i,i+q.length)),s.slice(i+q.length));
 }
}
function cards(root,db){
 for(const el of root.querySelectorAll('.champion-card:not(.identified)')){
  el.classList.add('identified');
  const seal=$('.avatar .sigil',el);
  if(seal){
   const stamp=seal.cloneNode(true);stamp.classList.add('plate-seal');
   $('.champion-card-identity',el)?.append(stamp);
  }
  const title=$('.champion-card-title',el),meta=$('.coverage-label',el),id=$('[data-save]',el)?.dataset.save;
  if(!title||!meta)continue;
  const label=$('.badge',title);
  if(label&&meta.textContent.includes('7★ available')){
   const badge=make('span','rarity-gem','7★');badge.title='7-star available';label.after(badge);
   meta.textContent=meta.textContent.replace(/^7★ available\s*·\s*/,'');
  }
  if(label&&['star-lord-kitty-pryde','doctor-doom-doomsday','doctor-doom-stellar-forged','magik-stellar-forged'].includes(id)&&todayKey().startsWith('2026-12'))label.after(make('span','recent-tag','New'));
  if(label&&id==='beast'&&todayKey().startsWith('2026-12'))label.after(make('span','recent-tag','Updated'));
  const model=db?.champions?.find(c=>c.id===id);
  const protections=(model?.protections||[]).filter(p=>p.availability==='always'&&p.forms?.includes('debuff'));
  const name=db?.immunities?.find(i=>i.id===protections[0]?.effectId)?.name;
  if(name&&$('.chips',el)){
   const chip=make('span','chip',name+' debuff immunity');effect(chip,name,true);$('.chips',el).append(chip);
  }
 }
}
function profile(){
 const head=$('.profile-head');if(!head)return;
 const seal=$('.avatar .sigil',head)?.cloneNode(true);
 if(seal){seal.classList.add('watermark');head.append(seal)}
 const nav=$('.profile-jump');
 if(nav){
  const sections=[...nav.querySelectorAll('a')].map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(pair=>pair[1]);
  let frame=0;
  const update=()=>{
   frame=0;
   const current=sections.filter(([,el])=>el.getBoundingClientRect().top<175).pop()||sections[0];
   if(!current||current[0].hasAttribute('aria-current'))return;
   for(const [a] of sections)a.removeAttribute('aria-current');
   current[0].setAttribute('aria-current','location');
   nav.scrollLeft=current[0].offsetLeft-nav.clientWidth/2+current[0].offsetWidth/2;
  };
  window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update)},{passive:true});update();
 }
 for(const h of document.querySelectorAll('.matchup-directions h3'))h.prepend(art(/^Using/.test(h.textContent)?'swords':'shield'));
}
function filters(){
 const select=$('#immune-filter');if(!select)return;
 const label=$('label[for="immune-filter"]');
 const sync=()=>{
  label.querySelector('.effect')?.remove();
  if(select.value)effect(label,select.selectedOptions[0].textContent,true);
 };
 select.addEventListener('input',sync);$('#class-filter')?.addEventListener('input',sync);sync();
}
export function polish(db){
 if(location.pathname.includes('/tools/banquet-2026'))return;
 privacy();const ids=recent();
 home(db,ids);adorn();profile();roster(db);filters();
 if($('.live-filter-bar,.news-card')){
  const setup=()=>{calendar();digest()};
  if(!document.getElementById('live-event-source'))setup();
  else window.addEventListener('DOMContentLoaded',setup,{once:true});
 }
 const update=root=>{
  cards(root,db);
  for(const link of root.querySelectorAll('.loadout-card h2 a,.card-link span[aria-hidden=true]')){
   if(link.textContent.trim().endsWith('↗')&&!link.children.length)
    link.replaceChildren(link.textContent.trim().slice(0,-1),art('direction'));
  }
  if(root.id==='counter-results')matchup(root,db);
  if(root.id==='champ-results'||root.id==='search-results')highlight(root);
  for(const empty of root.querySelectorAll('.empty'))if(!$('.mark',empty))empty.prepend(art(root.id==='saved-results'?'star':'search'));
  showEffects(root);
 };
 update(document);
 for(const list of document.querySelectorAll('#champ-results,#counter-results,#compare-table,#search-results,#saved-results,#loadout-results')){
  update(list);
  new MutationObserver(()=>update(list)).observe(list,{childList:true});
 }
}
