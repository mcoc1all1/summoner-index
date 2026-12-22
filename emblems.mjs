// Original 32-unit class silhouettes. Each remains distinct in monochrome.
const classes={
 science:'M4 4h23l-2 4v18q0 2-2 2H9q-2 0-2-2V8ZM7 16q4-3 9 0t9 0M7 10h5M7 21h5M17 23h.1M21 20h.1',
 skill:'M4 12V6h6m12 0h6v6m0 9v6h-6m-12 0H4v-6M16 3v6m0 14v6M2 16h6m16 0h6M16 9l7 7-7 7-7-7ZM15 16h2',
 mutant:'M15.3 1.6C9.3 12.1 22.8 19.9 16.7 30.4M28.8 9.4C22.8 19.9 9.3 12.1 3.2 22.6M14.3 5.1L26.3 11.9M14.4 10.1L21.9 14.4M10.1 17.6L17.6 21.9M5.7 20.1L17.7 26.9',
 cosmic:'M6 18A10 10 0 0 1 21 7M26 14A10 10 0 0 1 11 25M23 8q9-3 6 2C23 19 1 29 3 22q0-2 5-6M23 17l1.7 3.3L29 22l-4.3 1.7L23 28l-1.7-4.3L17 22l4.3-1.7Z',
 tech:'M7 7h18v18H7ZM11 3v4m5-4v4m5-4v4M11 25v4m5-4v4m5-4v4M3 11h4m-4 5h4m-4 5h4m18-10h4m-4 5h4m-4 5h4M11 11h10v10H11ZM15 16h2',
 mystic:'M16 2l9 14-9 14-9-14ZM9 5C-1 13 4 26 16 26S33 13 23 5M4 16q12-12 24 0-12 12-24 0ZM16 13l2 3-2 3-2-3Z',
 universal:'M16 2l12 7v14l-12 7-12-7V9ZM4 9l12 7 12-7M16 16v14M16 2v7L4 16m24 0-12-7'
};
const symbols={
 direction:'M5 12h14m-6-6 6 6-6 6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 home:'M3 9l9-6 9 6v10l-9 3-9-3ZM8 20v-8l4-3 4 3v8',
 swords:'M4 3l4 1 12 15-1 2L4 7ZM14 20l6-6M4 14l6 6M4 21l6-7m4-5 4-5 3-1-1 4-4 5',
 helmet:'M4 13V9a8 8 0 0 1 16 0v4l-2 6-4 2v-6l4-3-6 1-6-1 4 3v6l-4-2Z M12 2v6',
 calendar:'M3 6h18v15H3ZM7 3v5m10-5v5M3 10h18m-8 2-3 4h4l-3 3',
 book:'M12 7Q7 3 2 5v14q5-2 10 2 5-4 10-2V5q-5-2-10 2v14M6 9l2 1m8 0 2-1',
 shield:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6ZM8 12l3 3 5-6',
 tools:'M7 12a6 6 0 0 1 7-9l-4 4 1 3 3 1 5-5a6 6 0 0 1-7 9l-7 7-4-4Z',
 gem:'M8 3h8l6 8-10 11L2 11ZM2 11h20M8 3l4 19 4-19',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6M11 12h2',
 swap:'M3 7h18l-4-4M21 17H3l4 4',
 alert:'M12 3l10 17H2ZM12 9v4m0 3v.5',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 steps:'M4 5l7 7-7 7m9-14 7 7-7 7',
 chest:'M3 9l3-5h12l3 5v11H3ZM3 11h7m4 0h7m-11-1h4v4h-4ZM7 5v5m10-5v5',
 news:'M3 9h5l12-6v16l-12-5H3ZM8 9v5l2 7H6l-2-7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'
};
const nav={'/':'home',counters:'swords',champions:'helmet',live:'calendar',events:'calendar',guides:'book',roster:'shield',tools:'tools',compare:'swap',loadouts:'gem',saved:'star',search:'search',masteries:'target','twitch-drops':'chest',feedback:'news',quests:'target'};
export function art(key){
 const crest=Object.hasOwn(classes,key),size=crest?32:24;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const attrs={'aria-hidden':'true',focusable:'false',viewBox:'0 0 '+size+' '+size,class:crest?'sigil':'mark',fill:'none',stroke:'currentColor','stroke-width':crest?2.1:1.8,'stroke-linejoin':'round','stroke-linecap':'round'};
 for(const [k,v] of Object.entries(attrs))svg.setAttribute(k,v);
 const path=document.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d',crest?classes[key]:symbols[key]);svg.append(path);return svg;
}
function stamp(el,key){
 if(el&&key&&!el.querySelector(':scope > .mark'))el.prepend(art(key));
}
function decorate(root){
 for(const el of root.querySelectorAll('.avatar:not(.emblazoned),.roster-crest:not(.emblazoned),.badge:not(.emblazoned)')){
  const key=Object.keys(classes).find(k=>el.classList.contains(k));if(!key)continue;
  el.classList.add('emblazoned');
  if(el.matches('.badge')){
   if(el.closest('.loadout-card'))el.prepend(art(key));
   continue;
  }
  el.dataset.monogram=el.textContent.trim().slice(0,3);el.replaceChildren(art(key));
  el.closest('.champion-card,.profile-head,.roster-row,.compare-mini-card,.counter-card')?.setAttribute('data-emblem',key);
 }
 for(const node of root.querySelectorAll('.counter-glance-plan,.counter-glance-risk,.ownership.owned,.counter-glance h4,.counter-glance .notice')){
  stamp(node,node.matches('.counter-glance-risk')?'alert':node.matches('.owned')?'shield':node.matches('.notice')?'star':node.matches('h4')?'eye':'target');
 }
 for(const n of root.querySelectorAll('.coverage-label,.profile-title small'))if(n.textContent.includes('7★ available'))stamp(n,'star');
}
const topics=[[/immunit|protection|resistance/i,'shield'],[/fight sequence|how to play|step.by.step/i,'steps'],[/watch out|weakness|avoid|risk/i,'alert'],[/loadout|relic/i,'gem'],[/counter|facing|attacking/i,'swords'],[/stat focus|check in the fight|where the kit|strengths/i,'target'],[/signature|ranking up/i,'star'],[/abilit|stands out|kit is built/i,'bolt'],[/at a glance|overview/i,'eye'],[/complete kit|guide/i,'book']];
function events(){
 const categories={alliance:'shield',battlegrounds:'swords',champions:'helmet',event:'calendar'};
 for(const card of document.querySelectorAll('.news-card,.live-card')){
  const name=card.querySelector('h3')?.textContent||'';
  stamp(card.querySelector('.live-category'),/reward|supply drop|gift/i.test(name)?'chest':categories[card.dataset.category]||'news');
  const status=card.querySelector('[data-live-status]');if(!status)continue;
  const refresh=()=>{
   const active=status.dataset.state==='live';
   const start=Date.parse(card.dataset.opens),end=Date.parse(card.dataset.closes);
   const hours=(end-Date.now())/3600000;
   status.dataset.urgency=active?(/end today/i.test(status.textContent)||hours<=24?'today':/tomorrow|in 2 days/i.test(status.textContent)||hours<=48?'soon':'active'):status.dataset.state||'';
   if(active&&end>start)card.style.setProperty('--elapsed',Math.min(100,Math.max(0,100*(Date.now()-start)/(end-start)))+'%');
  };
  new MutationObserver(refresh).observe(status,{childList:true,attributes:true,attributeFilter:['data-state']});refresh();
 }
}
function classLinks(){
 const hero=document.querySelector('body[data-page="/"] main>.finder-lead');
 if(!hero)return;
 const dial=document.createElement('nav');
 dial.setAttribute('aria-label','Browse champions by class');dial.className='class-dial';
 for(const label of ['Cosmic','Tech','Mutant','Skill','Science','Mystic','Universal']){
  const a=document.createElement('a');
  a.className=label.toLowerCase();a.title=label+' champions';a.setAttribute('aria-label',a.title);
  a.href=(document.body.dataset.base||'')+'/champions?class='+label;
  a.append(art(a.className));dial.append(a);
 }
 hero.append(dial);
}
export function applyEmblems(){
 if(location.pathname.includes('/tools/banquet-2026'))return;
 for(const link of document.querySelectorAll('.sidebar nav a,.mobile-more-links a,.shortcut')){
  const path=new URL(link.href).pathname.split('/').filter(Boolean).pop()||'/';
  const key=link.matches('.shortcut')&&link.search?'shield':nav[path];if(!key)continue;
  const slots=link.querySelectorAll('i,.mobile-nav-icon,.shortcut-icon');
  for(const slot of slots)slot.replaceChildren(art(key));
  if(!slots.length&&link.closest('.mobile-more-links'))stamp(link,key);
 }
 for(const h of document.querySelectorAll('main:has(.profile-head) h2,main:has(.profile-head) .fight-step-details summary'))stamp(h,topics.find(([pat])=>pat.test(h.textContent))?.[1]);
 stamp(document.querySelector('[aria-label="Featured tools"] a[href*="banquet-2026"]'),'gem');
 classLinks();events();decorate(document);
 const updates=new MutationObserver(records=>{
  for(const node of new Set(records.map(r=>r.target)))decorate(node);
 });
 for(const list of document.querySelectorAll('#champ-results,#roster-list,#counter-results,#compare-table,#saved-results,#search-results,#loadout-results,[data-boss-counters]'))updates.observe(list,{childList:true});
}
