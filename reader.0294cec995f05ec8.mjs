import {applyEmblems} from "./emblems.0294cec995f05ec8.mjs";
const one=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const phone=matchMedia('(max-width:800px)');
function el(tag,cls,text){
 const x=document.createElement(tag);x.className=cls;
 if(text)x.textContent=text;
 return x;
}
const paths={
 crest:'M12 2 21 7V17L12 22 3 17V7Z M16 8H9L7 12H17L15 16H8',
 roster:'M4 5H20V19H4Z M8 9H16M8 13H13',
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
 swap:'M3 7H21L17 3M21 17H3L7 21',
 shield:'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6Z M8 12L11 15L16 9',
 top:'M5 14L12 7L19 14',arrow:'M5 12H19M13 6L19 12L13 18',external:'M5 19L19 5M6 5H19V18'
};
function icon(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','si-svg');svg.setAttribute('aria-hidden','true');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.innerHTML='<path d="'+paths[key]+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
 return svg;
}
function group(label,n){
 const section=el('details','si-group'),head=el('summary','',label);
 head.append(el('small','',String(n)));section.append(head);return section;
}
function groupRows(list,rows,name,klass){
 if(rows.length<17)return;
 const buckets=new Map();
 for(const row of rows){
  const ch=name(row).trim().charAt(0).toUpperCase();
  if(!buckets.has(ch))buckets.set(ch,[]);
  buckets.get(ch).push(row);
 }
 const out=document.createDocumentFragment();
 for(const [ch,items] of [...buckets].sort(([a],[b])=>a.localeCompare(b))){
  const g=group(ch,items.length),body=el('div',klass);
  body.append(...items);g.append(body);out.append(g);
 }
 list.replaceChildren(out);
}
function roster(){
 const list=one('#roster-list');if(!list)return;
 const update=()=>{
  const rows=all('form.roster-row',list);
  if(!one('.si-group',list))groupRows(list,rows,row=>one('strong',row).textContent,'si-roster');
  if(!phone.matches&&one('.si-group',list)&&!one('.si-group[open]',list))one('.si-group',list).open=true;
 };
 new MutationObserver(update).observe(list,{childList:true});
 phone.addEventListener('change',update);update();
}
function opponentDirectory(){
 const grid=one('#all-opponents .counter-all-opponents-grid');
 if(!grid)return;
 const options=all('#opponent option').filter(o=>o.value);
 if(!options.length)return;
 const cards=one('main .champion-grid');
 const title=one('main .section-head h2');
 if(title)title.textContent='Popular matchups';
 if(cards){cards.classList.add('si-featured');all(':scope > a',cards).slice(6).forEach(a=>a.remove())}
 const block=grid.closest('details');
 one('summary',block).textContent='All '+options.length+' opponents';
 block.open=true;
 const links=options.map(o=>{
  const link=el('a','',o.textContent);link.href=(o.parentElement.label==='Mechanics only'?(o.dataset.guide==='bosses'?'/bosses/':'/champions/'):'/counters/')+encodeURIComponent(o.value)+'/';
  link.append(el('small','',o.parentElement.label==='Mechanics only'?'Guide':'Picks'));return link;
 }).sort((a,b)=>a.firstChild.data.localeCompare(b.firstChild.data));
 groupRows(grid,links,a=>a.firstChild.data,'si-picks');
}
const openImmunities=new URLSearchParams(location.search).get('browse')==='immunity';
function filters(){
 const trigger=one('#champ-mobile-filters');if(!trigger)return;
 const ids=trigger.getAttribute('aria-controls').split(' ');
 const fields=ids.map(id=>document.getElementById(id));
 const panel=el('dialog','si-sheet');panel.setAttribute('aria-label','Champion filters');
 const title=el('h2','','Filter champions'),controls=el('div','si-filter-grid');
 const footer=el('div','si-filter-actions'),clear=el('button','secondary','Reset'),done=el('button','primary','Show results');
 footer.append(clear,done);panel.append(title,controls,footer);document.body.append(panel);
 const anchors=fields.map(f=>{const marker=document.createComment('filter');f.closest('.field').before(marker);return marker});
 const update=()=>{
  const active=fields.filter(f=>f.selectedIndex>0).length;
  trigger.textContent='Filters'+(active?' · '+active:'');
  done.textContent='Show '+one('#champ-count').textContent.split(' ')[0]+' results';
 };
 const close=()=>panel.close();
 panel.addEventListener('close',()=>{
  fields.forEach((f,i)=>anchors[i].after(f.closest('.field')));
  trigger.setAttribute('aria-expanded','false');update();
  if(phone.matches)trigger.focus({preventScroll:true});
 });
 clear.onclick=()=>{fields.forEach(f=>f.selectedIndex=0);fields[0].dispatchEvent(new Event('input',{bubbles:true}));update()};
 done.onclick=close;
 panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)close()};
 trigger.onclick=()=>{
  controls.append(...fields.map(f=>f.closest('.field')));
  trigger.setAttribute('aria-expanded','true');update();panel.showModal();
 };
 phone.addEventListener('change',()=>{if(!phone.matches&&panel.open)close()});
 new MutationObserver(update).observe(one('#champ-count'),{childList:true});update();
 if(openImmunities){
  if(phone.matches)trigger.click();
  one('#immune-filter').focus();
 }
}
function directory(){
 const list=one('#champ-results');if(!list)return;
 const jump=el('select','si-jump');
 jump.setAttribute('aria-label','Jump to a letter');list.before(jump);
 const sync=()=>{
  const groups=all('.champ-letter-section',list);
  jump.hidden=groups.length<2;
  jump.replaceChildren(new Option('Jump to letter…',''));
  const collapse=groups.length>3&&all('.champion-card',list).length>28;
  groups.forEach((g,i)=>{
   const h=one('h2',g),cards=one('.champ-letter-grid',g);
   if(!h||!cards)return;
   const letter=h.textContent;
   jump.add(new Option(letter+'   ·   '+cards.children.length,h.id));
   if(!collapse)return;
   const d=group(letter,cards.children.length);
   d.open=i===0;d.id=h.id;g.removeAttribute('aria-labelledby');d.append(cards);g.replaceChildren(d);
  });

 };
 jump.onchange=()=>{
  const target=document.getElementById(jump.value);if(!target)return;
  if(target.tagName==='DETAILS')target.open=true;
  (one('summary',target)||target).focus({preventScroll:true});
  target.scrollIntoView({block:'start'});jump.selectedIndex=0;
 };
 new MutationObserver(sync).observe(list,{childList:true});sync();
}
function comparison(){
 const panel=one('#compare-table');if(!panel)return;
 const picks=all('[data-compare]');
 const row=el('div','si-tools'),swap=el('button','','Swap 1 and 2');
 swap.prepend(icon('swap'));row.append(swap);one('#compare-controls').after(row);
 swap.onclick=()=>{
  if(!picks[1].value)return;
  [picks[0].value,picks[1].value]=[picks[1].value,picks[0].value];
  picks[0].dispatchEvent(new Event('change'));
 };
 const update=()=>{
  const count=all('thead th',panel).length-1;
  panel.style.setProperty('--si-cols',String(Math.max(1,count)));
  const grid=one('.compare-mini-grid',panel);
  if(grid)grid.style.setProperty('--si-cols',String(count));
  one('[data-compare-toggle]',row)?.remove();
  const toggle=one('[data-compare-toggle]',panel);
  if(toggle)row.append(toggle);
  const text=one('.compare-insights p',panel);
  if(text)text.textContent='Unknown means the attribute has not been reviewed.';
  for(const node of all('.compare-unreviewed',panel))node.textContent='Unknown';
  one('.compare-table-scroll',panel)?.setAttribute('aria-label','Champion comparison');
  if(toggle&&panel.classList.contains('compare-only-differences')){
   toggle.setAttribute('aria-pressed','true');toggle.textContent='Show all attributes';
  }
  swap.disabled=!picks[1].value;
 };
 new MutationObserver(update).observe(panel,{childList:true});update();
}
function profile(){
 const header=one('main .profile-head');if(!header)return;
 const nav=one('main > nav.quick-row:has(a[href^="/compare"])');
 if(nav){nav.classList.add('si-actions');header.after(nav)}
 const block=one('main .profile-head + .si-actions + section.panel');
 if(block)for(const p of all('p',block)){
  if(!/^(Abilities|Immunities)\s*·/.test(p.textContent))continue;
  const [title,...parts]=p.textContent.split('·');
  const chips=el('div','chips');parts.join('·').split(',').forEach(s=>chips.append(el('span','chip',s.trim())));
  p.replaceWith(el('h3','',title.trim()),chips);
 }
 const details=one('.fight-step-details');
 if(details)details.addEventListener('toggle',()=>{
  const loop=details.previousElementSibling;
  if(loop&&!loop.matches('h2,h3')&&/quick loop/i.test(loop.textContent))loop.hidden=details.open;
 });
}
export function enhanceReader(){
 if(document.body.dataset.page==='/tools/banquet-2026')return;
 for(const b of all('.brand b'))b.replaceChildren(icon('crest'));
 all('.shortcut-icon').forEach((b,i)=>b.replaceChildren(icon(['roster','book','star','swap','shield'][i%5])));
 for(const node of all('main .shortcut h3,main a.text-link,main .quick-row a,main .boss-grid .panel h2')){
  if(node.children.length||!/[↗→]$/.test(node.textContent.trim()))continue;
  const s=node.textContent.trim();node.textContent=s.slice(0,-1);node.append(icon(s.endsWith('↗')?'external':'arrow'));
 }
 const results=one('#counter-results');
 const movePrompts=()=>all('.ownership:not(.owned,.not-owned) + .counter-glance').forEach(plan=>plan.after(plan.previousElementSibling));
 if(results)new MutationObserver(movePrompts).observe(results,{childList:true});
 movePrompts();
 const top=el('button','si-top');top.setAttribute('aria-label','Back to top');top.append(icon('top'));
 top.hidden=true;document.body.append(top);
 const refresh=()=>{top.hidden=scrollY<innerHeight*1.35};
 window.addEventListener('scroll',refresh,{passive:true});refresh();
 top.onclick=()=>{one('main').focus({preventScroll:true});window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
 for(const card of all('.live-card,.news-card')){
  const details=one('details',card),action=one('.live-card-actions,:scope > .text-link',card);
  if(details&&action)details.append(action);
  const dates=one('.live-dates',card),head=one('h3',card);
  if(dates&&head)head.after(dates);
 }
 coverage();roster();opponentDirectory();filters();directory();comparison();profile();
 applyEmblems();
}
function coverage(){
 const rows=one('#research-rows');if(!rows)return;
 const labels=all('thead th',rows.closest('table')).map(th=>th.textContent);
 for(const row of rows.rows){
  const btn=el('button','','Details');
  btn.setAttribute('aria-expanded','false');
  btn.setAttribute('aria-label','Details for '+row.cells[0].textContent);
  btn.onclick=()=>{
   const open=btn.getAttribute('aria-expanded')==='true';
   btn.setAttribute('aria-expanded',String(!open));btn.textContent=open?'Details':'Close';
  };
  row.cells[0].append(btn);
  all('td',row).forEach(td=>td.dataset.label=labels[td.cellIndex]);
 }
}
