
function saga(s){
 return s.replace('CURRENT MCOC SAGA · NOVEMBER 2026','EMPIRE OF DOOM · DECEMBER 2026')
 .replace(/<p class="doom-updated">.*?<\/p>/,'<p class="doom-updated">Calendar updated 23 December 2026 · Check each activity’s countdown before entry.</p>')
 .replace('Alliances, Bounty Missions, the Tower, Recruitment and special weekend events','Banquet, Recruitment and faction events')
 .replace(/<section class="doom-section" id="doom-events">[\s\S]*?(?=<section class="doom-section" id="doom-faq">)/,'<section class="doom-section" id="doom-events"><h2>December and January deadlines</h2>'+table(['Date','Activity','What to check'],[
 ['23 Dec','Doom’s Dojo','Check the Incursions timer before starting another run.'],
 ['24 Dec','Holiday gift','Check your in-game mail.'],
 ['30 Dec','Banquet Towers','Check entry requirements when the Towers open.'],
 ['4 Jan','Banquet and Reclamation War','Claim earned milestones. Check your <a href="/guides/banquet-budget/">Banquet budget</a> before buying more crystals.'],
 ['6 Jan','Recruitment, Bot Farm, Coliseum Disassembled and Victorious Four','Finish eligible objectives before their individual timers expire.'],
 ['10 Feb','Empire of Doom','The saga has a separate end date from Reclamation War.']
 ])+'<a href="/events/">Full event calendar →</a></section>')
 .replace(/<details><summary>Can I still complete the Tower.*?<\/details>/,'')
 .replace(/<p>Summoner Index independently summarizes.*?<\/p>/,'<p><a href="https://playcontestofchampions.com/news/v60-0-release-notes/">December release notes ↗</a></p>');
}
export function publishLibrary(root){
 const read=p=>fs.readFileSync(path.join(root,p,'index.html'),'utf8');
 const db=JSON.parse(fs.readFileSync(path.join(root,'catalog-counters.json'),'utf8'));
 const times={};
 function update(p,fn,style=true){
  const old=read(p);
  let s=fn(old);
  if(style&&!s.includes('data-guide-ui'))s=s.replace('</head>','<link data-guide-ui rel="stylesheet" href="/guide-library.css"><script type="module" src="/guide-ui.mjs"></script></head>');
  if(s!==old)fs.writeFileSync(path.join(root,p,'index.html'),s);
 }
 for(const [url] of topics)update(url,s=>article(s,url,times));
 for(const b of db.bosses)update('bosses/'+b.id,s=>boss(s,b.id,db));
 const carina='challenges/carina-volume-4/';
 for(const name of fs.readdirSync(path.join(root,carina)))if(/-(heroes|villains)$/.test(name))update(carina+name,s=>challenge(s,name,db));
 update('masteries',s=>(s.includes('Compare 59-point builds')?s:s.replace('<section class="panel" id="principles">',overview+'$&')).replace(/Parry<\/h3><p><strong>Points:<\/strong> 1 minimum; add more when stun duration matters<\/p><p>.*?<\/p>/,'Parry</h3><p><strong>Points:</strong> Start with 1.</p><p>Extra ranks reduce damage on well-timed blocks. Perfect Block chance affects the stun bonus. For longer stuns, check Stupefy.</p>'));
 for(const id of ['general','battlegrounds','recoil','specialist'])update('masteries/'+id,s=>s.includes('gb-build')?s:s.replace('<div class="counter-layout">',build(id)+'$&'));
 for(const [url] of groups.Bosses)update(url,s=>s.replace(/\b1 guides\b/g,'1 guide'),false);
 update('twitch-drops',s=>s.includes('gb-drops')?s:s.replace('<section id="claim-steps"','<section class="panel gb-drops"><h2>Check your Drop</h2><p>First, find Marvel Contest of Champions in <a href="https://www.twitch.tv/drops/campaigns">active campaigns ↗</a>. If it is missing, check the next campaign dates before watching.</p><div data-tracker="drops">'+['Correct game and Twitch accounts linked','Eligible stream selected','Watch progress reached 100%','Reward claimed in <a href="https://www.twitch.tv/drops/inventory">Drops Inventory ↗</a>','Reward received in game'].map((v,i)=>'<div><input type="checkbox" id="drop-'+i+'"><label for="drop-'+i+'">'+v+'</label></div>').join('')+'</div></section>$&'));
 update('doom-saga',saga);
 update('doomscrip',s=>s.replace(/(<div class="di-kpi di-kpi-featured"><span>Projected.*?<\/div>)\s*(<div class="di-kpi">.*?<\/div>)/,(_,a,b)=>b.replace('di-kpi','di-kpi di-kpi-featured')+'\n '+a.replace(' di-kpi-featured','')).replace('Reclamation War milestones 1–18 · currently in-game','Reclamation War milestones 1–18 · 16 December snapshot'),false);
 const bosses=url=>Array.from(read(url).matchAll(/href="\/bosses\/([^"]+)\/"/g),x=>x[1].replaceAll('-',' ')).join(' ');
 update('guides',s=>s.replace(/<main[^>]*>[\s\S]*?<\/main>/,()=>'<main id="main" tabindex="-1">'+hub(times).replace(/data-key="(quests\/[^\s]+) ([^"]*)"/g,(_,url,k)=>'data-key="'+url+' '+k+' '+bosses(url)+'"')+'</main>'));
 update('search',s=>s.replace('<h2>Challenge guides</h2>','<h2>Guides</h2>'+[...topics,...groups.Builds,...groups.Events].map(row=>'<a class="search-result" data-challenge-search="'+words(row)+'" href="/'+row[0]+'/"><div><h3>'+row[1]+'</h3><p>'+row[2]+'</p></div></a>').join('')),false);
}

import fs from 'node:fs';
import path from 'node:path';
import {extra,table} from './playbooks.mjs';
import {build,overview} from './builds.mjs';
import {boss,challenge} from './encounters.mjs';
const topics=[
 ['choosing-counters','Find a replacement counter','Match an ability to the moment a fight goes wrong.','target','Beginner','Dormammu Void Magik Killmonger'],
 ['damage-check','Why did my damage stop?','Diagnose six common symptoms in a quest.','bolt','Beginner','nodes immunity cap protection'],
 ['relic-timing','Time your Striker','Extend a combo or hold the relic for later.','clock','Intermediate','rotation relic'],
 ['battlegrounds-draft','Draft around a ban','Plan two rounds when Falcon is banned and Thing is in play.','swords','Advanced','battlegrounds bg draft'],
 ['rank-up','Which 7-star should I rank?','Score Titania and Warlock against gaps in your roster.','star','Intermediate','rank up 7 star'],
 ['banquet-budget','When to stop buying crystals','Compare five budgets and protect your January reserve.','chest','All levels','banquet 2026 units crystals calculator']
].map(([id,...props])=>['guides/'+id,...props]);
const groups={
 Strategy:topics,
 Bosses:[['quests','Boss walkthroughs','Browse all 28 encounters.','target'],...['5','6','7','8','9','10','everest'].map((n,i)=>['quests/'+(i===6?n:'act-'+n),i===6?'Everest':'Act '+n,['Collector and Ultron','Champion, Crossbones and more','Gwenmaster and Kang','Bahamet, Glykhan and more','Orochi, Doom and Carina','Chronoserpent','Nameless Grandmaster'][i],'shield'])],
 Challenges:[['challenges/carina-volume-4','Carina’s Challenges · Vol. 4','All six teams, restrictions and routes.','helmet'],...['ordeal','epoch','abyss'].map((v,i)=>['challenges/carina-volume-4/'+v+'-heroes',['Ordeal','Epoch','Abyss'][i],'Heroes','swords','', 'carina volume 4 challenges villains heroes'])],
 Builds:[['masteries','Compare mastery builds','Four ways to spend 59 points.','tools','','recoil specialist general battlegrounds'],['loadouts','Champion loadouts','Choose a relic and Stat Focus.','gem']],
 Events:[['doom-saga','Empire of Doom','Weekly priorities, Sieges and closing dates.','calendar'],['doomscrip','Doomscrip','Separate listed rewards from estimates and plan Doom A1.','chest'],['twitch-drops','Twitch Drops','Connect, watch and troubleshoot missing rewards.','eye']]
};
const words=row=>row.join(' ').toLowerCase().replace(/[’']/g,'').replaceAll('"','');
function hub(times){
 const panels=Object.entries(groups).map(([group,rows])=>'<section class="gb-group" data-group="'+group+'"><h2>'+group+'</h2><div class="gb-grid">'+rows.map(row=>{
 const [url,title,desc,icon,level]=row;
 const body='<span class="gb-icon" data-symbol="'+icon+'"></span><strong>'+title+'</strong>';
 return '<div class="gb-card" data-key="'+words(row)+'">'+(url.endsWith('-heroes')?body+'<div class="gb-route"><a href="/'+url+'/">Heroes →</a><a href="/'+url.replace('-heroes','-villains')+'/">Villains →</a></div>':'<a href="/'+url+'/">'+body+'<span>'+desc+'</span>'+(level?'<small>'+level+' · '+times[url]+'</small>':'')+'</a>')+'</div>';
 }).join('')+'</div></section>').join('');
 return '<header class="gb-head"><span class="eyebrow">SUMMONER INDEX</span><h1>Game guides</h1><div hidden id="gb-controls"><input type="search" aria-label="Search guides" placeholder="Search guides or bosses…"><div class="gb-route">'+['All',...Object.keys(groups)].map((g,i)=>'<button type="button" aria-pressed="'+(!i)+'">'+g+'</button>').join('')+'</div><p role="status"></p></div></header><a class="gb-feature" href="/guides/banquet-budget/"><span data-symbol="chest">Banquet 2026 · 21 Dec – 4 Jan</span><strong>How many Units can you spare?</strong><span>See five worked examples →</span></a>'+panels+'<nav class="gb-route" aria-label="Planning tools"><a href="/roster/">My Roster</a><a href="/counters/">Counter Finder</a><a href="/events/">Events &amp; News</a></nav>';
}
function article(s,url,times){
 const key=url.split('/')[1];
 s=s.replace(/<h2>Read the draft[\s\S]*?(?=<h2>Practice)/,'').replace(/<h2>Protect your January reserve[\s\S]*?(?=<h2>Recognise)/,'')
 .replace('<p><a href="/guides/">Browse all strategy guides →</a></p>','')
 .replace('22 December 2026','Updated 23 December 2026').replace(/"dateModified":"[^"]+"/,'"dateModified":"2026-12-23"');
 const toc=[];
 s=s.replace(/<h2>/,()=>extra[key]+'<h2>').replace(/<h2>(.*?)<\/h2>/g,(_,label)=>{
 const id='part-'+(toc.length+1);
 toc.push('<a href="#'+id+'">'+label+'</a>');
 return '<h2 id="'+id+'">'+label+'</h2>';
 });
 const time=times[url]=Math.ceil(s.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g,' ').split(/\s+/).length/210)+' min';
 const related={'choosing-counters':[1,3],'damage-check':[0,2],'rank-up':[0,3],'battlegrounds-draft':[0,4],'relic-timing':[1,3],'banquet-budget':[4,0]}[key];
 return s.replace('<div class="prose">','<div class="gb-reader"><nav aria-label="On this page"><strong>On this page · '+time+'</strong>'+toc.join('')+'</nav><div class="prose">').replace('</main>','</div><nav class="gb-route" aria-label="Read next">'+related.map(i=>'<a href="/'+topics[i][0]+'/">'+topics[i][1]+' →</a>').join('')+'<a href="/guides/">All guides</a></nav></main>');
}
