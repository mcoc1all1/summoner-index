import {art} from './emblems.f6277ba17b4a4265.mjs';

// Line illustrations are decorative. Labels and links stay in the original DOM.
const covers={
 quests:['ice','M13 84V37l12-10 10 10V24l15-13 15 13v13l10-10 12 10v47H61V67a11 11 0 0 0-22 0v17ZM35 37v17m30-17v17M50 12V3h17l-6 5 6 5H50M19 45h8m46 0h8M44 30l6-6 6 6-6 6Z'],
 'carina-volume-4':['gold','M28 16h44v18C72 54 58 61 50 63 42 61 28 54 28 34ZM28 23H12v7q0 18 23 21m37-28h16v7q0 18-23 21M46 63l-2 12-12 5v6h36v-6l-12-5-2-12M50 25l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z'],
 masteries:['amber','M50 60V42M23 32v18h54V32M50 60l14 14-14 14-14-14ZM50 12l11 11-11 11-11-11ZM23 13l10 10-10 10-10-10Zm54 0 10 10-10 10-10-10ZM17 68l6-6 6 6-6 6ZM71 68l6-6 6 6-6 6ZM23 50v12m54-12v12'],
 roster:['mint','M50 11 83 24v23Q81 73 50 89 19 73 17 47V24ZM50 20 74 30v16Q73 65 50 78 27 65 26 46V30ZM50 31l5 11 13 2-10 9 2 12-10-6-10 6 2-12-10-9 13-2Z'],
 events:['violet','M15 23h70v58H15ZM15 37h70M30 13v16M70 13v16M50 43l-13 18h12l-3 13 16-19H50ZM22 46h6m-6 11h6m-6 11h6m44-22h6m-6 11h6m-6 11h6'],
 counters:['rose','M15 13l15 4 47 57-5 5-55-51ZM59 81l22-22M19 59l22 22M17 84l17-17m32 0 17 17M56 34l14-17 15-4-2 15-19 18M42 55 29 69l-5-5 12-16'],
 'banquet-2026':['gold','M16 36 33 13h34l17 23-34 51ZM16 36h68M33 13l-2 23 19 51 19-51-2-23M31 36l19-23 19 23M50 36v50M8 14h12m-6-6v12m68 46h10m-5-5v10'],
 doomscrip:['mint','M19 36 62 12l21 36-44 25-8-14q6-6-4-10ZM31 32l20 34m13-36-10 5 4 8 10-6 4 8-11 6M56 28l16 26M15 51l20 35 41-23'],
 compare:['ice','M13 22h31v55H13Zm43 0h31v55H56ZM20 37h16m-16 9h12m-12 9h8m35-18h12m-12 9h16m-16 9h9M35 12h30l-7-7M65 87H35l7 7'],
 loadouts:['violet','M50 9l33 25-13 45-20 12-20-12-13-45ZM17 34l33 20 33-20M50 54v37M34 44l16-25 16 25M31 67l10 7m28-7-10 7'],
 saved:['gold','M25 13h50v74L50 70 25 87ZM50 25l6 12 14 2-11 10 3 14-12-7-12 7 3-14-11-10 14-2Z'],
 'twitch-drops':['violet','M15 40h70v14H15ZM21 54v30h58V54M45 40v44m10-44v44M50 39C10 38 25 5 40 22ZM50 39C90 38 75 5 60 22Z']
};
function illustration(card,key){
 const def=covers[key];if(!def)return;
 const [color,d]=def;
 card.dataset.illustration=color;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','si-cover');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path);card.prepend(svg);
}
export function adorn(){
 pageIdentity();
 for(const tile of document.querySelectorAll('.guide-hub-card,body[data-page="/tools"] .boss-grid>a.panel')){
  illustration(tile,tile.pathname.split('/').filter(Boolean).pop());
 }
 for(const tile of document.querySelectorAll('.live-editorial-note')){
  const title=tile.querySelector('h2')?.textContent||'';
  illustration(tile,/banquet|crystal/i.test(title)?'banquet-2026':'events');
 }
 const home=document.querySelector('body[data-page="/"] main');
 if(home){
  const lead=home.querySelector('.hero');
  const search=lead?.querySelector('.companion-launch form');
  if(search){
   const label=search.querySelector('label');
   label.prepend(art('search'));
   search.querySelector('button').setAttribute('aria-label','Search champions');
  }
  const shelves=home.querySelector('.home-browse');
  if(shelves){
   // Keep the live headline and its schedule together when the viewport changes.
   const arrange=()=>home.querySelector('.live-home-callout').after(shelves);
   const mq=matchMedia('(max-width:800px)');mq.addEventListener('change',arrange);arrange();
  }
  const guides=document.createElement('nav');guides.className='guide-hub-grid quick-guides';guides.setAttribute('aria-label','Explore guides');
  for(const [path,title] of [['quests','Boss guides'],['masteries','Mastery setups'],['challenges/carina-volume-4','Carina challenges']]){
   const a=document.createElement('a');a.className='panel guide-hub-card';a.href=(document.body.dataset.base||'')+'/'+path;
   const h=document.createElement('h3');h.textContent=title;a.append(h,art('direction'));illustration(a,path.split('/').pop());guides.append(a);
  }
  const boss=home.querySelector(':scope > .boss-grid');
  if(boss)boss.after(guides);
  else home.append(guides);
 }
}

const directories={
 champions:['Champion directory','helmet','Search by name, class, ability or immunity.'],
 counters:['Counter Finder','swords','Choose a defender to see counters and fight plans.'],
 roster:['My roster','shield','Mark champions as owned to see your picks in Counter Finder. Saved in this browser.'],
 compare:['Compare champions','swap','Pick up to three champions to compare side by side.'],
 saved:['Saved champions','star'],
 tools:['Planning tools','tools',''],
 guides:['Game guides','book',''],
 quests:['Story quests','target','Choose an act to find boss mechanics and counters.'],
 masteries:['Mastery setups','bolt','Start with core masteries, then choose a build for your playstyle.'],
 search:['Search Summoner Index','search'],
 loadouts:['Relics & Stat Focus','gem'],
 coverage:['Guide coverage','eye'],
 feedback:['Send feedback','news']
};
function pageIdentity(){
 const entry=directories[document.body.dataset.page?.slice(1)];
 const title=document.querySelector('main>.hero h1');
 if(title&&entry){
  const [name,icon,description]=entry;
  title.closest('.hero').classList.add('directory-heading');
  title.parentElement.querySelector('.eyebrow')?.remove();
  title.replaceChildren(art(icon),name);
  const intro=title.parentElement.querySelector('p');
  if(intro&&description!==undefined){
   if(description)intro.textContent=description;
   else intro.remove();
  }
 }
 const notice=document.querySelector('#roster-manager>.notice');
 if(notice){
  const help=document.createElement('details'),label=document.createElement('summary');
  help.className='roster-help';label.textContent='Saving and backing up your roster';
  notice.replaceWith(help);help.append(label,notice);
 }
 for(const card of document.querySelectorAll('.boss-card')){
  const rail=card.querySelector('.boss-art');
  if(!rail)continue;
  rail.querySelector('span')?.replaceWith(art('target'));
  const arrow=card.querySelector('h3 span');
  if(arrow?.textContent.trim()==='↗')arrow.replaceWith(art('direction'));
  if(rail.querySelector('small')&&card.querySelector('.eyebrow')?.textContent.startsWith('STORY QUEST ·'))card.querySelector('.eyebrow').remove();
 }
 for(const label of document.querySelectorAll('.boss-fast-grid article>span')){
  const icon={DO:'target',BRING:'shield',AVOID:'alert'}[label.textContent.trim()];
  if(icon)label.prepend(art(icon));
 }
}
