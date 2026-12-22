import {art} from './emblems.632de00982a3bf29.mjs';

const normalize=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'');
export function setupLookup(recent){
 const byId=id=>document.getElementById(id);
 const input=byId('fight-query'),form=input.form,list=byId('fight-options'),message=byId('fight-message');
 const modes=[...form.querySelectorAll('.lookup-modes button')];
 const data=JSON.parse(byId('fight-index').textContent).map(([id,name,kind,pick])=>({id,name,kind,pick,key:normalize(name)}));
 const history=recent.map(id=>data.find(c=>c.id===id&&c.kind!=='Boss')).filter(Boolean);
 const base=document.body.dataset.base||'';
 for(const node of document.querySelectorAll('.launchpad [data-icon]'))node.prepend(art(node.dataset.icon));
 document.querySelector('.strategy-action').append(art('direction'));
 modes[0].parentElement.hidden=false;
 let guides=false,items=[],active=-1;
 input.setAttribute('role','combobox');
 input.setAttribute('aria-controls',list.id);
 input.setAttribute('aria-autocomplete','list');
 function hide(){
  active=-1;list.hidden=true;input.setAttribute('aria-expanded','false');
  input.removeAttribute('aria-activedescendant');message.textContent='';
 }
 function refresh(){
  hide();
  const q=normalize(input.value);
  if(!q&&!input.value.trim()&&!(guides&&history.length))return;
  const rank=c=>c.key===q?0:c.key.startsWith(q)?1:c.name.toLowerCase().split(/[^a-z0-9]+/).includes(q)?2:3;
  items=input.value.trim()?data.filter(c=>q&&(!guides||c.kind!=='Boss')&&c.key.includes(q))
   .sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name)).slice(0,6):history;
  list.replaceChildren();
  if(!items.length){
   message.textContent=guides?'No champion found. Try a shorter name.':'No match. Try part of a champion or boss name.';
   return;
  }
  items.forEach((c,i)=>{
   const row=document.createElement('div'),label=document.createElement('span'),hint=document.createElement('small');
   row.setAttribute('role','option');row.id='match-'+i;row.setAttribute('aria-selected','false');
   label.textContent=c.name;
   hint.textContent=guides?(q?c.kind:'Recent'):c.pick?(c.kind==='Boss'?'Boss counters':'Counters'):c.kind==='Boss'?'Boss guide':'Champion guide';
   row.append(label,hint);row.onmousedown=e=>e.preventDefault();row.onclick=()=>go(c);list.append(row);
  });
  list.hidden=false;input.setAttribute('aria-expanded','true');
 }
 function go(c){
  location.assign(base+(guides?'/champions/':!c.pick?(c.kind==='Boss'?'/bosses/':'/champions/'):'/counters/')+encodeURIComponent(c.id)+'/');
 }
 function selectMode(i){
  guides=i===1;
  modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
  input.placeholder=guides?'Find a champion':'Who are you fighting?';
  input.setAttribute('aria-label',guides?'Find a champion guide':'Find counters for a champion or boss');
  hide();
 }
 selectMode(0);
 modes.forEach((b,i)=>b.onclick=()=>{selectMode(i);input.focus();refresh()});
 input.addEventListener('input',refresh);
 input.addEventListener('focus',refresh);
 input.addEventListener('click',()=>{if(list.hidden)refresh()});
 form.addEventListener('focusout',e=>{if(!form.contains(e.relatedTarget))hide()});
 document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))hide()});
 input.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!list.hidden)e.preventDefault();hide();return}
  if(!['ArrowUp','ArrowDown'].includes(e.key))return;
  if(list.hidden)refresh();
  if(list.hidden)return;
  e.preventDefault();
  if(active>=0)list.children[active].setAttribute('aria-selected','false');
  active=active<0?(e.key==='ArrowDown'?0:items.length-1):(active+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
  const row=list.children[active];row.setAttribute('aria-selected','true');
  input.setAttribute('aria-activedescendant',row.id);row.scrollIntoView({block:'nearest'});
 });
 form.onsubmit=e=>{
  e.preventDefault();
  if(list.hidden)refresh();
  if(list.hidden||!items.length){input.focus();return}
  go(items[active<0?0:active]);
 };
}
