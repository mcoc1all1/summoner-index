import {classify,relative} from './schedule.ba25a9542c2d67f3.mjs';
const source=document.querySelector('#live-event-source');
const filters=[...document.querySelectorAll('[data-live-filter]')];
// Kabam's published event dates use a Pacific calendar. Never use each
// visitor's timezone to move an event into 'ongoing' before its Pacific date.
function placeEvents(){
 if(!source)return;
 const cards=[...source.querySelectorAll('[data-live-event]')];
 cards.sort((a,b)=>{
  const key=c=>classify(c)==='live'?(c.dataset.end||'9999-12-31'):c.dataset.start;
  return key(a).localeCompare(key(b));
 });
 for(const card of cards){
  const state=classify(card);
  if(state==='archive'){card.remove();continue;}
  const target=document.querySelector(`[data-live-target="${state}"]`);
  const badge=card.querySelector('[data-live-status]');
  if(badge){badge.textContent=relative(card,state);badge.dataset.state=state;}
  if(target)target.append(card);
  if(card.dataset.opens){
   function refresh(){
    const next=classify(card);
    if(next==='archive'){card.remove();applyFilter(activeCategory);return;}
    const destination=document.querySelector('[data-live-target="'+next+'"]');
    if(destination && destination!==card.parentElement){
     destination.append(card);
     applyFilter(activeCategory);
    }
    if(badge){badge.textContent=relative(card,next);badge.dataset.state=next;}
    const deadline=Date.parse(next==='upcoming'?card.dataset.opens:card.dataset.closes);
    if(next==='live'||next==='upcoming')setTimeout(refresh,Math.max(100,Math.min(60000,deadline-Date.now()+50)));
   }
   refresh();
  }
 }
 source.remove();
}

const mobileQuery=typeof window!=='undefined'&&window.matchMedia?window.matchMedia('(max-width:800px)'):{matches:false,addEventListener(){}};
const editorialNotes=[...document.querySelectorAll('main#main > .live-editorial-note')];
const jump=document.querySelector('.live-jump');
const latestNews=document.querySelector('#latest-news');
const editorialGroup=editorialNotes.length&&document.createElement?document.createElement('section'):null;
if(editorialGroup){
 editorialGroup.id='editorial-updates';
 editorialGroup.className='live-mobile-context';
 editorialGroup.setAttribute('aria-label','Official context and clarifications');
 const title=document.createElement('h2');
 title.textContent='Official context & clarifications';
 editorialGroup.append(title);
}
let activeCategory='all',newsExpanded=false;
function updateMobileLayout(){
 if(editorialGroup&&jump&&latestNews){
  if(mobileQuery.matches){
   if(!editorialGroup.isConnected)latestNews.after(editorialGroup);
   for(const note of editorialNotes)editorialGroup.append(note);
  }else{
   for(const note of editorialNotes)jump.before(note);
   editorialGroup.remove();
  }
 }
 if(document.body)document.body.classList.toggle('events-mobile-ready',mobileQuery.matches);
 applyFilter(activeCategory);
}
function applyFilter(value){
 activeCategory=value;
 for(const card of document.querySelectorAll('.live-card'))card.hidden=value!=='all'&&card.dataset.category!==value;
 const matchingNews=[...document.querySelectorAll('.news-card')].filter(card=>value==='all'||card.dataset.category===value);
 const limit=newsExpanded?Infinity:(mobileQuery.matches?4:6);
 const accepted=new Set(matchingNews.slice(0,limit));
 for(const card of document.querySelectorAll('.news-card'))card.hidden=!accepted.has(card);
 filters.forEach(button=>{
  const selected=button.dataset.liveFilter===value;
  button.classList.toggle('active',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
 for(const state of ['live','upcoming','ended']){
  const target=document.querySelector(`[data-live-target="${state}"]`);
  const count=target?[...target.children].filter(card=>!card.hidden).length:0;
  const label=document.querySelector(`[data-count-for="${state}"]`);
  const empty=document.querySelector(`[data-empty-for="${state}"]`);
  if(label)label.textContent=`${count} ${count===1?'item':'items'}`;
  if(empty)empty.hidden=count>0;
 }
 const visible=matchingNews.filter(card=>!card.hidden).length;
 const emptyNews=document.querySelector('[data-empty-news]');
 if(emptyNews)emptyNews.hidden=visible>0;
 const count=document.querySelector('.live-news-count');
 if(count)count.textContent=`Showing ${visible} of ${matchingNews.length} updates`;
 const more=document.querySelector('#live-more-news');
 if(more){
  more.hidden=matchingNews.length<=(mobileQuery.matches?4:6);
  more.textContent=newsExpanded?'Show fewer updates':`Show ${matchingNews.length-visible} older updates`;
  more.setAttribute('aria-expanded',String(newsExpanded));
  more.setAttribute('aria-controls','latest-news');
 }
}

placeEvents();
updateMobileLayout();
filters.forEach(button=>button.addEventListener('click',()=>{newsExpanded=false;applyFilter(button.dataset.liveFilter);}));
const moreNews=document.querySelector('#live-more-news');
if(moreNews)moreNews.addEventListener('click',()=>{newsExpanded=!newsExpanded;applyFilter(activeCategory);});
mobileQuery.addEventListener('change',()=>{newsExpanded=false;updateMobileLayout();});
