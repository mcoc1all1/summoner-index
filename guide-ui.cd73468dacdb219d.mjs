import {art} from './emblems.cd73468dacdb219d.mjs';
const all=(sel,el=document)=>[...el.querySelectorAll(sel)];
for(const el of all('[data-symbol]')){el.prepend(art(el.dataset.symbol));if(el.closest(".gb-lineup"))el.style.setProperty("--class-tone","var(--class-"+el.dataset.symbol+")")}
const controls=document.querySelector('#gb-controls');
if(controls){
 const input=controls.querySelector('input'),buttons=all('button',controls),feature=document.querySelector('.gb-feature');
 function filter(){
  const terms=input.value.toLowerCase().replace(/[’']/g,'').split(/\s+/).filter(Boolean);
  const group=buttons.find(b=>b.getAttribute('aria-pressed')==='true').textContent;
  let count=0;
  for(const section of all('.gb-group')){
   const cards=all('.gb-card',section);
   for(const card of cards){
    card.hidden=!(group==='All'||group===section.dataset.group)||!terms.every(t=>card.dataset.key.includes(t));
    if(!card.hidden)count++;
   }
   section.hidden=cards.every(c=>c.hidden);
  }
  feature.hidden=!!terms.length||group!=='All'||Date.now()>=Date.parse('2027-01-04T18:00Z');
  controls.querySelector('[role=status]').textContent=count?'':'No guides found. Try a shorter search or select All.';
 }
 input.addEventListener('input',filter);
 for(const b of buttons)b.addEventListener('click',()=>{
  buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  filter();
 });
 controls.hidden=false;
 filter();
}
function reveal(){
 const step=document.getElementById(location.hash.slice(1));
 if(!step?.matches('.gb-step'))return;
 for(let el=step;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
 step.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',reveal);
window.addEventListener('load',reveal);
for(const a of all('.boss-phase-rail a'))a.addEventListener('click',()=>requestAnimationFrame(reveal));

function track(host,items,name){
 const key='guide:v1:'+location.pathname;
 const bar=document.createElement('div'),status=document.createElement('span'),reset=document.createElement('button');
 bar.className='gb-progress';
 status.setAttribute('role','status');
 reset.type='button';reset.textContent='Reset';
 bar.append(status,reset);
 host.before(bar);
 let saved=[];
 try{const data=JSON.parse(localStorage.getItem(key));if(Array.isArray(data))saved=data}catch{}
 function sync(){
  const done=items.filter(x=>x.checked).map(x=>x.value);
  let scope='Saved on this device';
  try{localStorage.setItem(key,JSON.stringify(done))}catch{scope='This page only'}
  status.textContent=done.length+' / '+items.length+' '+name+' · '+scope;
  reset.disabled=!done.length;
 }
 items.forEach((x,i)=>{
  x.value=(x.closest(".gb-fight")?.querySelector("h3").textContent||"drop")+"-"+i;
  x.checked=saved.includes(x.value);
  x.addEventListener('change',sync);
 });
 reset.onclick=()=>{if(confirm('Clear this checklist?')){items.forEach(x=>x.checked=false);sync()}};
 sync();
}
const plan=document.querySelector('#complete-plan .challenge-plan-cards');
if(plan&&plan.children.length&&all('.gb-fight',plan).length===plan.children.length){
 const boxes=all('.gb-fight',plan).map(card=>{
  const label=document.createElement('label'),box=document.createElement('input');
  box.type='checkbox';label.append(box,' Cleared');card.prepend(label);return box;
 });
 plan.closest('#complete-plan').classList.add('gb-tracking');
 track(plan,boxes,'cleared');
}
for(const host of all('[data-tracker="drops"]'))track(host,all('input',host),'steps');
const contents=document.querySelector('.gb-reader>nav');
if(contents){
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.textContent=contents.querySelector('strong').textContent;
 contents.prepend(toggle);
 const mobile=matchMedia('(max-width:760px)');
 function expand(open){
  toggle.setAttribute('aria-expanded',String(open));
  all('a',contents).forEach(link=>link.hidden=!open);
 }
 function layout(){
  toggle.hidden=!mobile.matches;
  contents.querySelector('strong').hidden=mobile.matches;
  expand(!mobile.matches);
 }
 toggle.onclick=()=>expand(toggle.getAttribute('aria-expanded')!=='true');
 mobile.addEventListener('change',layout);
 layout();
}
