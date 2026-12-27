import {art} from './emblems.c70020a65970ce12.mjs';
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

import {focusPublicValue} from './loadouts.c70020a65970ce12.mjs';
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
 if(sequence.children.length){one('.play-plan h2')?.after(sequence);rotation(steps,sequence)}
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
 previews(db);phaseGuide();
 if(one('.live-filter-bar')){
  if(one('#live-event-source'))window.addEventListener('DOMContentLoaded',eventWeek,{once:true});else eventWeek();
 }
}

// Directory cards keep their direct profile links. Previews use the directory data only.
function previews(db){
 if(!db?.champions||!window.HTMLDialogElement)return;
 const models=new Map(db.champions.map(c=>[c.id,c]));
 const dialog=el('dialog','si-peek');
 dialog.setAttribute('aria-labelledby','si-name');
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 const base=document.body.dataset.base||'';
 const link=(name,path)=>{const a=el('a','field-btn',name);a.href=base+path;return a};
 function preview(c,card){
  if(!dialog.isConnected)document.body.append(dialog);
  dialog.style.setProperty('--tone',getComputedStyle(card).getPropertyValue('--class-accent')||'var(--accent)');
  const inner=el('div','si-sheet'),head=el('div','si-line'),close=btn('×',()=>dialog.close());
  close.setAttribute('aria-label','Close preview');
  const meta=el('strong','si-label',c.class+'  /  Quick view');
  head.append(meta,close);
  const name=el('h2','',c.name);name.id='si-name';
  inner.append(head,name);
  if(c.summary)inner.append(el('p','',c.summary));
  function group(title,items){
   if(!items.length)return;
   const list=el('div','si-tags');
   for(const item of new Set(items))list.append(el('span','',item));
   inner.append(el('h3','',title),list);
  }
  group('Abilities',(c.abilityIds||[]).map(id=>db.abilities.find(a=>a.id===id)?.name).filter(Boolean));
  group('Always active',(c.protections||[]).filter(p=>p.availability==='always').map(p=>{
   const n=db.immunities.find(i=>i.id===p.effectId)?.name;
   return n&&n+(p.forms?.length?' · '+p.forms.join(' / '):'');
  }).filter(Boolean));
  if(c.protections?.some(p=>p.availability!=='always'))inner.append(el('p','muted','See the full guide for conditional protections.'));
  const actions=el('div','si-actions-row'),star=one('[data-save]',card);
  const save=btn('',()=>{star.click();sync()});
  function sync(){const on=star.getAttribute('aria-pressed')==='true';save.textContent=on?'★ Saved':'☆ Save';save.setAttribute('aria-pressed',String(on))}
  sync();
  actions.append(link('Full guide →','/champions/'+c.id+'/'),link('Matchups','/counters/'+c.id+'/'),link('Compare','/compare/?ids='+encodeURIComponent(c.id)));
  if(!one('#saved-results'))actions.append(save);
  inner.append(actions);dialog.replaceChildren(inner);dialog.showModal();dialog.scrollTop=0;
 }
 for(const sel of ['#champ-results','#saved-results']){
  const root=one(sel);if(!root)continue;
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  watch(sel,host=>{
   for(const card of all('.champion-card:not(.si-ready)',host)){
    const c=models.get(one('[data-save]',card)?.dataset.save),head=one('.champion-card-identity',card);
    if(!c||!head)continue;
    const open=btn('',()=>preview(c,card));
    open.className='si-eye';open.title='Preview '+c.name;open.setAttribute('aria-label',open.title);open.setAttribute('aria-haspopup','dialog');
    open.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    head.append(open);card.classList.add('si-ready');
    card.onpointermove=e=>{
     if(!fine.matches||e.pointerType==='touch')return;
     const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
     card.style.setProperty('--shine',Math.round(x*100)+'%');
     card.style.setProperty('--tilt','perspective(720px) rotateY('+((x-.5)*5)+'deg) rotateX('+((.5-y)*4)+'deg)');
    };
    card.onpointerleave=()=>card.style.removeProperty('--tilt');
   }
  });
 }
}

function rotation(steps,sequence){
 const buttons=all('button',sequence),line=el('div','si-line si-play'),status=el('small','');
 status.setAttribute('aria-live','polite');
 let index=-1,timer;
 const play=btn('▷ Play rotation',()=>timer?stop():show(index===steps.length-1?0:Math.max(0,index),true));
 function stop(){clearTimeout(timer);timer=null;play.textContent=index===steps.length-1?'↻ Replay':index<0?'▷ Play rotation':'▷ Resume'}
 function show(i,auto){
  index=i;stop();
  steps.forEach((step,j)=>{
   step.classList.toggle('si-active',j===i);
   buttons[j].setAttribute('aria-pressed',String(j===i));
   buttons[j].classList.toggle('si-past',j<i);
  });
  status.textContent='Step '+(i+1)+' of '+steps.length;
  if(auto&&i<steps.length-1){
   play.textContent='Ⅱ Pause';
   timer=setTimeout(()=>show(i+1,true),Math.max(4000,steps[i].textContent.trim().split(/\s+/).length*340));
  }
 }
 for(const n of [...sequence.childNodes])if(n.nodeType===3)n.remove();
 buttons.forEach((b,i)=>{b.onclick=()=>show(i,false);b.setAttribute('aria-controls',steps[i].id);b.setAttribute('aria-pressed','false')});
 const reset=btn('Reset',()=>{index=-1;stop();steps.forEach(s=>s.classList.remove('si-active'));buttons.forEach(b=>{b.classList.remove('si-past');b.setAttribute('aria-pressed','false')});status.textContent=steps.length+' steps'});
 status.textContent=steps.length+' steps';
 line.append(play,reset,status);sequence.after(line);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 const parent=sequence.closest('details');parent?.addEventListener('toggle',()=>{if(!parent.open)stop()});
}

function phaseGuide(){
 const rail=one('.boss-phase-rail'),steps=all('details.gb-step');
 if(!rail||steps.length<2)return;
 const links=steps.map(step=>all('a',rail).find(a=>a.hash==='#'+step.id));
 if(links.some(a=>!a))return;
 const done=new Set(),meter=el('progress','si-meter'),info=el('span','si-count'),toggles=[];
 meter.max=steps.length;meter.setAttribute('aria-label','Steps completed');info.setAttribute('aria-live','polite');
 const reset=btn('Reset',()=>{done.clear();sync()});
 const row=el('div','si-line');row.append(info,meter,reset);
 one('p',rail)?.remove();rail.append(row);rail.classList.add('si-rail');
 const help=all('main h2').find(h=>h.textContent.includes('When the fight goes wrong'));
 let current=links.findIndex(a=>a.hash===location.hash);
 if(current<0)current=0;
 function sync(){
  meter.value=done.size;info.textContent=done.size+' / '+steps.length+' complete';reset.disabled=!done.size;
  links.forEach((a,i)=>{
   a.setAttribute('aria-current',current===i?'step':'false');
   const n=one('.phase-index',a);if(n)n.textContent=done.has(i)?'✓':String(i+1).padStart(2,'0');
   a.classList.toggle('si-done',done.has(i));
   toggles[i].setAttribute('aria-pressed',String(done.has(i)));
   toggles[i].textContent=done.has(i)?'✓ Done':'Mark done';
  });
 }
 function visit(i){current=i;sync();const step=steps[i];for(let n=step;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
  one('summary',step).focus({preventScroll:true});step.scrollIntoView({block:'start'})}
 steps.forEach((step,i)=>{
  const actions=el('div','si-actions-row'),toggle=btn('Mark done',()=>{done.has(i)?done.delete(i):done.add(i);sync()});
  toggles.push(toggle);actions.append(toggle);
  if(i>0)actions.append(btn('← Back',()=>visit(i-1)));
  if(i<steps.length-1)actions.append(btn('Next →',()=>visit(i+1)));
  else actions.append(btn('Fight flow ↑',()=>{rail.scrollIntoView({block:'center'});links[0].focus({preventScroll:true})}));
  if(help)actions.append(btn('Stuck?',()=>{for(let n=help;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;help.tabIndex=-1;help.focus({preventScroll:true});help.scrollIntoView({block:'center'})}));
  step.append(actions);
  links[i].addEventListener('click',()=>{current=i;sync()});
  one('summary',step).addEventListener('click',()=>{if(!step.open){current=i;sync()}});
 });
 sync();
}

function eventWeek(){
 const agenda=one('.agenda');if(!agenda)return;
 const week=el('section','si-week'),header=el('div','si-line'),days=el('div','si-days'),matches=el('div','si-matches');
 const title=el('strong'),dayMs=86400000,format=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
 const pacific=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Los_Angeles'});
 const local=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 let start=0,selected=0;
 const change=n=>{start+=n;selected=start;draw()};
 const prev=btn('‹',()=>change(-7)),next=btn('›',()=>change(7)),today=btn('Today',()=>{start=selected=0;draw()});
 prev.setAttribute('aria-label','Previous week');next.setAttribute('aria-label','Next week');
 header.append(title,prev,today,next);week.append(header,days,matches);
 matches.setAttribute('aria-live','polite');one('summary',agenda).after(week);
 const cards=all('[data-live-event]');
 function draw(){
  const now=Date.now(),pt=Date.parse(pacific.format(now)+'T00:00:00Z');
  const visible=cards.filter(c=>c.isConnected&&!c.hidden);
  days.replaceChildren();matches.replaceChildren();
  title.textContent=format.format(pt+start*dayMs)+' – '+format.format(pt+(start+6)*dayMs)+' PT';
  for(let i=start;i<start+7;i++){
   const date=new Date(pt+i*dayMs),key=date.toISOString().slice(0,10);
   const items=visible.filter(c=>[c.dataset.start,c.dataset.end].includes(key));
   const b=btn('',()=>{selected=i;draw();days.children[i-start].focus({preventScroll:true})});
   b.setAttribute('aria-pressed',String(i===selected));b.setAttribute('aria-label',format.format(date)+', '+items.length+' event dates');
   if(!i)b.setAttribute('aria-current','date');
   b.append(el('small','',date.toUTCString().slice(0,3)),el('strong','',String(date.getUTCDate())),el('i',items.length?'si-dot':''));
   days.append(b);
   if(selected!==i)continue;
   if(!items.length)matches.append(el('small','','No listed starts or deadlines on this day.'));
   for(const card of items){
    const a=el('a','',one('h3,.digest-title',card).textContent);
    a.prepend(el('small','',card.dataset.start===card.dataset.end?'Event':card.dataset.end===key?'Ends':'Starts'));
    a.href='#'+card.id;
    a.onclick=()=>{for(let n=card.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true};
    matches.append(a);
   }
  }
 }
 function tick(){
  for(const c of cards){
   if(!c.isConnected)continue;
   const begin=Date.parse(c.dataset.opens),end=Date.parse(c.dataset.closes),now=Date.now();
   if(!Number.isFinite(begin)||!(end>begin))continue;
   let box=one('.si-clock',c);
   if(now>=end){box?.remove();continue}
   if(!box){box=el('div','si-clock');box.append(el('strong'),el('small'),el('progress'));one('h3,.digest-title',c)?.after(box)}
   const active=now>=begin,deadline=active?end:begin,m=Math.ceil((deadline-now)/60000);
   one('strong',box).textContent=(active?'Ends in ':'Opens in ')+(m>=1440?Math.floor(m/1440)+'d ':'')+Math.floor(m%1440/60)+'h '+m%60+'m';
   one('small',box).textContent=local.format(deadline);
   const meter=one('progress',box);meter.hidden=!active;meter.value=Math.max(0,(now-begin)/(end-begin));meter.setAttribute('aria-label','Event time elapsed');
   box.classList.toggle('si-urgent',active&&m<=2880);
  }
 }
 const obs=new MutationObserver(draw);
 for(const c of cards)obs.observe(c,{attributes:true,attributeFilter:['hidden']});
 for(const section of all('[data-live-target]'))obs.observe(section,{childList:true});
 draw();tick();let day=pacific.format(new Date());
 setInterval(()=>{if(document.hidden)return;tick();const current=pacific.format(new Date());if(day!==current){day=current;draw()}},30000);
}
