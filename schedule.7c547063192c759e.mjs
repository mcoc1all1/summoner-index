const DAY=86400000;
const todayKey=()=>{
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const value=type=>parts.find(part=>part.type===type)?.value;
 return value('year')+'-'+value('month')+'-'+value('day');
};

function classify(card){
 const today=todayKey(),start=card.dataset.start,end=card.dataset.end;
 if(card.dataset.opens && card.dataset.closes){
  const now=Date.now();
  if(now<Date.parse(card.dataset.opens))return 'upcoming';
  if(now<Date.parse(card.dataset.closes))return 'live';
  return now-Date.parse(card.dataset.closes)<=14*DAY?'ended':'archive';
 }
 // A published start date without an exact start hour is not proof that
 // the event has opened. Keep it in the scheduled section on day one.
 const opening=Date.parse(card.dataset.scheduledOpen);
 if(today<start || (today===start && !(Date.now()>=opening)))return 'upcoming';
 if(today===end && Date.now()>=Date.parse(card.dataset.scheduledEnd))return 'ended';
 // Date-only announcements have no verified end date. Do not label them
 // active indefinitely after their scheduled start.
 if(!end)return 'archive';
 if(today>end){
  const elapsed=Date.parse(`${today}T00:00:00Z`)-Date.parse(`${end}T00:00:00Z`);
  return elapsed<=14*DAY?'ended':'archive';
 }
 return 'live';
}

function relative(card,state){
 const start=card.dataset.start,end=card.dataset.end;
 const today=Date.parse(`${todayKey()}T00:00:00Z`);
 if(card.dataset.opens&&card.dataset.closes&&(state==='upcoming'||state==='live')){
  const live=state==='live';
  const time=new Date(live?card.dataset.closes:card.dataset.opens);
  const stamp=time.toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  const remaining=time.getTime()-Date.now();
  const minutes=Math.ceil(remaining/60000);
  const duration=(minutes>=60?Math.floor(minutes/60)+'h ':'')+(minutes%60?minutes%60+'m':'');
  const countdown=remaining>0&&remaining<=48*3600000?' · '+duration.trim()+(live?' left':' to start'):'';
  return (live?'Ends ':'Opens ')+stamp+countdown;
 }
 if(state==='upcoming'){
  const days=Math.max(0,Math.round((Date.parse(`${start}T00:00:00Z`)-today)/DAY));
  return days===0?'Scheduled today · check game':days===1?'Starts tomorrow (PT)':`Starts in ${days} days (PT)`;
 }
 if(state==='live'&&end){
  const days=Math.max(0,Math.round((Date.parse(`${end}T00:00:00Z`)-today)/DAY));
  return days===0?'Scheduled to end today (PT)':days===1?'Ends tomorrow (PT)':`Scheduled to end in ${days} days (PT)`;
 }
 return state==='live'?'Scheduled ongoing · check game':'Recently ended';
}

export {todayKey,classify,relative};
