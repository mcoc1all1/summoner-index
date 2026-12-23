import {art} from './emblems.3d4dc9e866749675.mjs';
const one=(s,n=document)=>n.querySelector(s),all=(s,n=document)=>[...n.querySelectorAll(s)];
const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n};
const btn=(label,fn)=>{const b=el('button','field-btn',label);b.type='button';b.onclick=fn;return b};
const wide=matchMedia('(min-width:801px)');
function watch(selector,fn){
 const root=one(selector);if(!root)return;
 const run=()=>fn(root);new MutationObserver(run).observe(root,{childList:true});run();
}
function modes(select){
 const bar=el('div','field-bar mode-tabs');
 bar.setAttribute('role','group');bar.setAttribute('aria-label','Game mode');
 const tabs=[...select.options].map(o=>btn(o.value?o.text:'All',()=>{select.value=o.value;select.dispatchEvent(new Event('change'))}));
 const sync=()=>tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===select.selectedIndex)));
 select.addEventListener('change',sync);sync();bar.append(...tabs);
 select.after(bar);select.classList.add('mode-native');
}
export function finderUI(choices,sync){
 const form=one('#finder'),field=one('#opponent-query'),select=one('#opponent'),status=one('#opponent-status');
 const wrap=el('div','op-picker'),list=el('div','op-options');
 field.before(wrap);wrap.append(field,list);list.hidden=true;
 list.id='op-results';list.setAttribute('role','listbox');list.setAttribute('aria-label','Matching opponents');
 for(const [key,v] of Object.entries({role:'combobox',autocomplete:'off','aria-autocomplete':'list','aria-expanded':'false','aria-controls':list.id}))field.setAttribute(key,v);
 const norm=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
 let index=-1,pool=[];
 const close=()=>{index=-1;list.hidden=true;field.setAttribute('aria-expanded','false');field.removeAttribute('aria-activedescendant')};
 const choose=o=>{field.value=o.label;select.value=o.id;sync();status.textContent=o.research?'Champion or boss guide':'Counter picks available';close();field.focus();close()};
 function suggest(){
  close();
  const q=norm(field.value);
  pool=choices.filter(o=>norm(o.label).includes(q)).sort((a,b)=>norm(a.label).indexOf(q)-norm(b.label).indexOf(q));
  const exact=pool.find(o=>o.label===field.value)||pool.find(o=>norm(o.label)===q)||(pool.length===1&&q?pool[0]:null);
  select.value=exact?.id||'';sync();
  status.textContent=exact?(exact.research?'Champion or boss guide':'Counter picks available'):!q?'':pool.length?'Choose a match below.':'No match. Try a shorter name.';
  if(!pool.length)return;
  list.replaceChildren(...pool.slice(0,40).map((o,i)=>{
   const item=el('div','op-item',o.label);item.id='op-'+i;item.setAttribute('role','option');
   item.append(el('small','',o.research?'Guide':'Counters'));item.onmousedown=e=>e.preventDefault();
   item.onclick=()=>choose(o);return item;
  }));
  field.setAttribute('aria-expanded','true');list.hidden=false;list.scrollTop=0;
 }
 field.addEventListener('input',suggest);
 field.addEventListener('click',suggest);
 field.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!list.hidden){e.preventDefault();close();return}
  if(e.key==='Enter'&&!list.hidden&&index>=0){e.preventDefault();choose(pool[index]);return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(list.hidden)suggest();const n=list.children.length;if(list.hidden||!n)return;
  index=e.key==='ArrowDown'?(index+1)%n:index<=0?n-1:index-1;
  [...list.children].forEach((x,i)=>x.setAttribute('aria-selected',String(i===index)));
  const item=list.children[index];field.setAttribute('aria-activedescendant',item.id);item.scrollIntoView({block:'nearest'});
 });
 field.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==field)close()},160));
 select.hidden=true;one('label[for=opponent]').hidden=true;
 select.selectedIndex=-1;sync();status.textContent='';
 form.classList.add('field-finder');
 const intro=form.previousElementSibling;if(intro?.matches('p'))form.after(intro);
 modes(one('#mode'));
 const recent=el('div','field-bar recent-fights'),key='si:recent-fights';
 let ids=[];try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v))ids=v.slice(0,4)}catch{}
 for(const id of ids){const o=choices.find(x=>x.id===id);if(o)recent.append(btn(o.label,()=>choose(o)))}
 if(recent.children.length){recent.append(btn('Clear recent',()=>{try{localStorage.removeItem(key)}catch{}recent.remove()}));recent.prepend(el('small','','Recent'));form.after(recent)}
 form.addEventListener('submit',e=>{
  if(!select.value){e.preventDefault();e.stopImmediatePropagation();field.focus();suggest();return}
  try{localStorage.setItem(key,JSON.stringify([select.value,...ids.filter(x=>x!==select.value)].slice(0,4)))}catch{}
 },true);
}
function directory(){
 const field=one('#champ-query'),classes=one('#class-filter');if(!classes||!one('#champ-view-switch'))return;
 const bar=el('div','field-bar class-picks'),toolbar=field.closest('.toolbar');
 const icons=[...classes.options].map(o=>{
  const b=btn(o.value||'All',()=>{classes.value=o.value;classes.dispatchEvent(new Event('input',{bubbles:true}))});
  if(o.value){b.prepend(art(o.value.toLowerCase()));b.style.setProperty('--tone','var(--class-'+o.value.toLowerCase()+',var(--accent))')}
  return b;
 });
 bar.append(...icons);
 const extra=el('details','field-extra'),head=el('summary'),grid=el('div','field-grid');
 extra.append(head,grid);
 const advanced=['immunity-form','immunity-activation','coverage-filter','rarity-filter'].map(id=>document.getElementById(id));
 const slots=advanced.map(s=>{const c=document.createComment('advanced');s.closest('.field').before(c);return c});
 toolbar.after(bar,extra);
 const info=one('main details.compact-disclosure'),anchor=document.createComment('immunity help');
 info?.before(anchor);
 
 const sync=()=>{
  icons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===classes.selectedIndex)));
  const n=advanced.filter(s=>s.selectedIndex>0).length;
  head.textContent='More filters'+(n?' · '+n+' active':'');
 };
 const layout=()=>{
  if(info){
   if(wide.matches)extra.append(info);else anchor.after(info);
  }
  advanced.forEach((s,i)=>{const n=s.closest('.field');if(wide.matches)grid.append(n);else slots[i].after(n)});
  toolbar.classList.toggle('field-directory',wide.matches);bar.hidden=extra.hidden=!wide.matches;sync();
 };
 wide.addEventListener('change',()=>setTimeout(layout,0));[classes,...advanced].forEach(s=>s.addEventListener('input',sync));layout();
 watch('#champ-results',root=>{for(const label of all('.coverage-label',root))if(!label.children.length)label.textContent=label.textContent.replace(/(^| · )Champion guide$/i,'')});
}
function recommendations(){
 const mode=one('#counter-mode');if(!mode)return;
 modes(mode);
 watch('#counter-results',root=>{
  const cards=all('.counter-card',root);if(!cards.length)return;
  const controls=el('div','field-bar picks-actions');
  const more=btn('Compare all '+cards.length,()=>{
   const open=more.getAttribute('aria-pressed')!=='true';
   all('.pick-extra',root).forEach(d=>d.open=open);
   more.textContent=open?'Collapse alternatives':'Compare all '+cards.length;
   more.setAttribute('aria-pressed',String(open));
  });
  if(cards.length>1&&!one('.picks-actions',root)){controls.append(more);root.prepend(controls)}
  cards.slice(1).forEach(card=>{
   if(card.closest('.pick-extra'))return;
   const d=el('details','pick-extra'),summary=el('summary');
   const name=one('h3',card)?.textContent;
   const traits=all('.counter-context > .chips .chip',card).slice(0,2).map(c=>c.textContent);
   summary.append(el('strong','',name),el('span','',traits.join(' · ')||one('.counter-head .badge',card)?.textContent||'Fight plan'));
   if(one('.ownership.owned',card))summary.append(el('small','','Owned'));
   card.before(d);d.append(summary,card);
  });
 });
}

import {focusPublicValue} from './loadouts.3d4dc9e866749675.mjs';
function equipment(db){
 const section=one('#champion-loadouts');if(!section||!db)return;
 const intro=one('#loadout-intro-details'),header=one('.section-head',section);
 if(intro){
  intro.open=false;
  one('summary',intro).textContent='Eligibility and research notes';
  section.append(intro);
 }
 const nav=one('main>.quick-row');if(nav)section.after(nav);
 if(header)header.hidden=true;
 const label=one('label[for="loadout-query"]');
 if(label)label.textContent='Champion, relic or Stat Focus';
 const index=new Map(db.champions.map(c=>[c.id,c]));
 watch('#loadout-results',root=>{
  for(const card of all('.loadout-card',root)){
   const model=index.get(card.id),details=one('.loadout-mobile-details',card),line=one('.loadout-mobile-summary',card);
   if(!model||!details||!line||line.classList.contains('kit-grid'))continue;
   details.open=card.id===location.hash.slice(1)||root.children.length===1;
   one('summary',details).textContent='Pairing reasons and alternatives';
   line.classList.add('kit-grid');
   const gear=model.relicEditorial,trial=gear?.status==='independent-editorial-trial';
   const values=trial?[['Battlecast',gear.battlecastName,'swords'],['Statcast',gear.statcast?.name,'gem']]:[['Relics',one('div span',line)?.textContent||'See notes','gem']];
   for(const [role,title,icon] of [['attack','7★ attack','bolt'],['defense','7★ defense','shield']]){
    const value=focusPublicValue(model,role);
    if(role==='defense'&&/Hidden|Not eligible/.test(value))continue;
    values.push([title,value,icon]);
   }
   line.replaceChildren(...values.map(([title,value,icon])=>{
    const tile=el('div'),label=el('strong','',title);
    label.prepend(art(icon));tile.append(label,el('span','',value||'See details'));return tile;
   }));
   const title=one('h2',card);if(trial)title.after(el('small','trial-tag','Suggested pairings'));
  }
 });
}
function rotationCue(text,i,total){
 const special=text.match(/\b(?:special(?: attack)?|sp)\s*([123])\b/i);
 if(special)return ['SP'+special[1],'bolt'];
 const terms=[
  [/\bheav(?:y|ies)\b/i,'Heavy','swords'],
  [/\b(?:parry|well-timed blocks?)\b/i,'Block timing','shield'],
  [/\block on\b/i,'Lock On','target'],
  [/\b(?:precision|precisions)\b/i,'Precision','target'],
  [/\bvicious\b/i,'Vicious','swords'],
  [/\b(?:fury|furies)\b/i,'Fury','swords'],
  [/\b(?:virus|infection)\b/i,null,'alert'],
  [/\b(?:armor|armour) break/i,'Armor Break','shield'],
  [/\b(rupture|shock|bleed|poison|exhaustion|wither|incinerate|stun|flame|analysis|rage|aura|ferocity)\b/i,null,'bolt'],
  [/\b(?:medium|mediums)\b/i,'Medium','swords'],
  [/\blights?\b/i,'Light','swords'],
  [/\bspecials?\b/i,'Specials','bolt'],
  [/\bblock(?:ing|s)?\b/i,'Block','shield'],
  [/\b(?:dodge|dodges|dexterity|evade|dash)\b/i,'Movement','swap'],
  [/\bcombos?\b/i,'Combo','steps'],
  [/\bcharges?\b/i,'Charges','star'],
  [/\bpower\b/i,'Power','bolt'],
  [/\bspells?\b/i,'Spells','star']
 ];
 let first=Infinity, cue;
 for(const [pattern,name,icon] of terms){
  const m=text.match(pattern);
  if(m&&m.index<first){first=m.index;cue=[name??(m[0][0].toUpperCase()+m[0].slice(1).toLowerCase()),icon];}
 }
 return cue??[i===0?'Opening':i===total-1?'Follow-up':'Setup','steps'];
}

function guides(){
 const shortcuts=one('.profile-jump');
 if(shortcuts){
  const more=el('select','field-jump');more.setAttribute('aria-label','Jump to champion section');
  more.add(new Option('Jump to section…',''));
  for(const a of all('a[href^="#"]',shortcuts))more.add(new Option(a.textContent,a.hash));
  more.onchange=()=>{if(more.value)location.hash=more.value;more.selectedIndex=0};
  shortcuts.before(more);
 }
 const war=one('.di-war-overview');
 if(war){
  const shown=war.children[1]?.querySelector('strong');
  const match=shown?.textContent.match(/(\d+) of (\d+)/);
  if(match){
   const scale=el('progress','war-scale');scale.setAttribute('aria-label','Listed stages in this snapshot');
   scale.max=Number(match[2]);scale.value=Number(match[1]);shown.after(scale);
  }
 }
 const profile=one('main .profile-head');
 if(profile&&!shortcuts){
  const nav=el('nav','field-bar simple-profile');nav.setAttribute('aria-label','Champion sections');
  all('main h2').forEach((h,i)=>{if(h.closest('details')||i>4)return;
   h.id||='profile-part-'+i;const a=el('a','',h.textContent);a.href='#'+h.id;nav.append(a);
  });
  if(nav.children.length>1)(one('.si-actions')||profile).after(nav);
 }
 const steps=all('.play-plan .steps>li');
 const sequence=el('nav','field-bar move-path');
 sequence.setAttribute('aria-label','Fight sequence steps');
 for(const [i,step] of steps.entries()){
  const [label,key]=rotationCue(step.textContent,i,steps.length);
  const tag=el('span','move-symbol',label);tag.prepend(art(key));step.id||='move-'+i;
  if(steps.length>1){
   const jump=btn((i+1)+' · '+label,()=>{
    const panel=step.closest('details');if(panel)panel.open=true;
    step.tabIndex=-1;step.focus({preventScroll:true});step.scrollIntoView({block:'center'});
   });
   jump.title=step.textContent.trim();jump.prepend(art(key));if(i)sequence.append(' → ');sequence.append(jump);
  }else step.prepend(tag);
 }
 if(sequence.children.length)one('.play-plan h2')?.after(sequence);
 for(const region of all('.gb-scroll')){
  const heads=all('thead th',region);
  for(const cell of all('tbody td',region))if(/^[0-9,×.]+$/.test(cell.textContent.trim()))cell.classList.add('quantity');
  if(heads.length<4)continue;
  for(const row of all('tbody tr',region))all('td',row).forEach((td,i)=>{td.dataset.column=heads[i+1]?.textContent||''});
  region.classList.add('field-stack');
  for(const cell of all('tbody th',region))cell.dataset.column=heads[0].textContent;
 }
 for(const dl of all('.gb-branches dl')){
  for(const cell of all('dd',dl)){
   const dots=el('span','rank-pips');dots.setAttribute('aria-hidden','true');
   for(let i=0;i<Number(cell.textContent);i++)dots.append(el('i'));
   cell.prepend(dots);
  }
 }
 const build=one('.gb-build');
 if(build){
  const paths=el('div','master-paths');
  const included=all('dt',build).map(t=>t.textContent);
  for(const path of [['Despair','Deep Wounds','Assassin'],['Glass Cannon','Recoil','Liquid Courage / Double Edge'],['Willpower','Inequity','Resonate'],['Willpower','Coagulate']]){
   const nodes=path.filter(n=>n.split(' / ').some(x=>included.includes(x)));
   if(nodes.length<2)continue;
   const line=el('div','field-bar');nodes.forEach((n,i)=>{if(i)line.append(' → ');line.append(el('span','',n))});paths.append(line);
  }
  if(paths.children.length){paths.prepend(el('strong','','Unlock paths'));one('.gb-branches',build).after(paths)}
 }
 const loop=one('#fight-loop');
 if(loop){
  const jump=el('a','field-btn','Jump to fight phases ↓');jump.href='#fight-loop';one('main h1')?.after(jump);
 }
 const checklist=one('.gb-drops');if(checklist)one('.twitch-hero')?.after(checklist);
 const reader=one('.gb-reader');
 if(reader){
  const progress=el('progress','read-progress');progress.setAttribute('aria-label','Reading progress');progress.max=1;
  const sync=()=>{const r=reader.getBoundingClientRect();progress.value=Math.min(1,Math.max(0,(innerHeight-r.top)/r.height))};
  document.body.append(progress);window.addEventListener('scroll',sync,{passive:true});sync();
  const takeaways={
   'banquet-budget':'Set your reserve first. Only count rewards you can already claim.',
   'choosing-counters':'Identify what cost you health, then match an ability to that trigger.',
   'relic-timing':'Use the Striker when the extra hits fit inside your damage window.',
   'damage-check':'Watch one hit and the health bar immediately after it. Healing and damage caps need different answers.',
   'rank-up':'Rank the champion who changes your next difficult fight.',
   'battlegrounds-draft':'Keep an answer for the defender your remaining picks cannot handle.'
  };
  const line=takeaways[location.pathname.split('/').filter(Boolean).pop()];
  if(line){const box=el('p','field-answer',line);box.prepend(art('target'));one('.prose',reader).prepend(box)}
 }
 runNavigation();
}
function runNavigation(){
 const toc=one('#complete-plan');
 if(toc){
  const bar=one('.gb-progress',toc),cards=all('.gb-fight',toc);if(!bar||!cards.length){
   if(document.readyState!=='complete')window.addEventListener('load',runNavigation,{once:true});
   return;
  }
  const cleared=c=>one('input',c)?.checked;
  const resume=btn('Next fight ↓',()=>{
   const card=cards.find(c=>!cleared(c));if(!card)return;
   card.tabIndex=-1;card.focus({preventScroll:true});card.scrollIntoView({block:'center'});
  });
  const hide=btn('Hide cleared',()=>{hidden=!hidden;refresh()});
  const meter=el('progress','run-meter');meter.max=cards.length;meter.setAttribute('aria-label','Fights cleared');
  let hidden=false;
  function refresh(){
   meter.value=cards.filter(cleared).length;resume.disabled=meter.value===cards.length;
   hide.textContent=hidden?'Show all':'Hide cleared';hide.setAttribute('aria-pressed',String(hidden));
   cards.forEach(c=>c.hidden=hidden&&cleared(c));
  }
  bar.append(resume,hide,meter);
  const entry=btn('Resume run ↓',()=>resume.click());
  one('main h1')?.after(entry);
  function sync(){refresh();entry.disabled=resume.disabled;entry.textContent=resume.disabled?'Run complete':meter.value?'Resume run ↓':'Start run ↓'}
  toc.addEventListener('change',sync);one('button',bar).addEventListener('click',sync);sync();
 }
}
export function fieldUI(db){
 if(location.pathname.includes('/tools/banquet-2026'))return;
 const season=one('.season-strip a[href*="banquet-2026"]');
 if(season&&Date.now()<Date.parse('2027-01-04T18:00Z'))season.append(el('small','season-end','Ends Jan 4'));
 const collection=one('#roster-manager .collection');
 if(collection&&wide.matches&&one('#roster-list [data-owned=true]'))collection.open=true;
 const quick=one('#compare-table');
 if(quick)watch('#compare-table',root=>{
  for(const row of all('tbody tr',root)){
   const values=all('td',row).map(x=>x.textContent.trim());
   row.classList.toggle('different',new Set(values).size>1);
  }
 });
 const search=one('#global-query');
 if(search){
  const hints=el('div','field-bar search-hints');
  hints.append(el('small','','Try'),...['Poison','The Serpent','Grandmaster','Battlegrounds'].map(q=>btn(q,()=>{search.value=q;search.dispatchEvent(new Event('input'));search.focus()})));
  search.form.after(hints);
 }
 
 for(const run of [directory,recommendations,()=>equipment(db),guides])run();
}
