import fs from 'node:fs';
import path from 'node:path';
import {applyRosterUpdates} from '../roster-updates.mjs';
import {plans,addPlans} from '../matchups.mjs';
import {escapeHtml as esc} from '../domain.mjs';

export function publishGuides(root){
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const write=(p,s)=>{
  const file=path.join(root,p);
  if(fs.existsSync(file)&&read(p)===s)return;
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,s);
 };
 const db=JSON.parse(read('catalog-champions.json'));
 const matches=JSON.parse(read('catalog-counters.json'));
 applyRosterUpdates(db);applyRosterUpdates(matches);addPlans(matches);
 const byId=new Map(db.champions.map(c=>[c.id,c]));
 if(byId.size!==db.champions.length)throw Error('Duplicate champion');
 const roster=[...byId.values()].sort((a,b)=>a.name.localeCompare(b.name));
 const opponents=[...roster,...matches.bosses];
 const named=new Set(matches.counters.map(c=>c.defenderId));
 const ids=new Set(opponents.map(c=>c.id));
 for(const p of plans)if(!byId.has(p.attacker)||!byId.has(p.defender))throw Error('Unknown matchup '+p.attacker+' '+p.defender);
 const option=c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>';
 const finder=[true,false].map(has=>'<optgroup label="'+(has?'Counter picks':'Mechanics only')+'">'+opponents.filter(c=>named.has(c.id)===has).sort((a,b)=>a.name.localeCompare(b.name)).map(option).join('')+'</optgroup>').join('');
 const summary=opponents.filter(c=>named.has(c.id)).length+' of '+opponents.length+' opponents';
 const frame=read('counters/abomination/index.html');
 const controls=frame.slice(frame.indexOf('<div class="toolbar">'),frame.indexOf('<div id="counter-results"'));
 if(!controls.includes('roster-only'))throw Error('Counter controls missing');

 for(const c of roster){
  const {id}=c,name=esc(c.name),profile='champions/'+id+'/index.html',route='counters/'+id+'/index.html';
  const profilePage=read(profile);
  if(!profilePage.includes('<h1'))throw Error('Missing champion title '+id);
  const picks=plans.filter(x=>x.defender===id);
  const exists=fs.existsSync(path.join(root,route));
  const prior=exists?read(route):'';
  if(!exists||prior.includes('data-generated-matchup')||(picks.length&&!prior.includes('class="counter-card"'))){
   const oldNotes=prior.match(/<section class="panel counter-research"[\s\S]*?<\/a><\/section>(?=<details class="score-note"|<\/details>)/)?.[0]||'';
   const notes=oldNotes?'<details class="companion-detail"><summary>More ability options</summary>'+oldNotes+'</details>':'';
   const cards=picks.map(x=>'<article class="counter-card"><h2><a href="/champions/'+x.attacker+'">'+esc(byId.get(x.attacker).name)+'</a></h2><p>'+esc(x.why)+'</p><p>'+esc(x.play)+'</p><p><strong>Watch out</strong> · '+esc(x.risk)+'</p></article>').join('');
   const intro=cards?'These picks address specific abilities. Check the active nodes before choosing.':esc(c.summary)+' Check the full kit before choosing an attacker.';
   const form=cards?controls+'<div id="counter-results" data-target="'+id+'">'+cards+'</div>':'';
   const main='<main id="main" tabindex="-1" data-generated-matchup><div class="hero"><div><span class="eyebrow">COUNTER FINDER</span><h1>'+name+(cards?' counters':' matchup notes')+'</h1><p>'+intro+'</p></div></div><nav class="quick-row"><a href="/champions/'+id+'">View '+name+' abilities →</a> <a href="/counters">Change opponent →</a></nav>'+form+notes+'</main>';
   const shell=frame.replace(/<main[\s\S]*?<\/main>/,'@MAIN@').replaceAll('Abomination',name).replaceAll('abomination',id).replaceAll('strategy, caveats, game modes and evidence','a fight plan and risks').replace('@MAIN@',main);
   write(route,shell);
  }
  if(!profilePage.includes('href="/counters/'+id+'/"')&&!profilePage.includes('href="/counters/'+id+'"')&&profilePage.includes('profile-head')){
   write(profile,profilePage.replace('</main>','<nav class="quick-row"><a href="/counters/'+id+'">'+(named.has(id)?'Counter picks':'Matchup notes')+' →</a> <a href="/compare?ids='+id+'">Compare →</a></nav></main>'));
  }
 }
 for(const id of ids)if(!fs.existsSync(path.join(root,'counters',id,'index.html')))throw Error('Missing counter route '+id);
 const walk=dir=>{
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   if(entry.name.startsWith('.')||entry.name==='node_modules')continue;
   const file=path.join(dir,entry.name),p=path.relative(root,file).split(path.sep).join('/');
   if(p==='tools/banquet-2026')continue;
   if(entry.isDirectory()){walk(file);continue;}
   if(entry.name!=='index.html')continue;
   let html=read(p);
   if(p==='index.html'||p==='counters/index.html'){
    html=html.replace(/(<select[^>]*id="opponent"[^>]*>)[\s\S]*?<\/select>/,'$1'+finder+'</select>')
     .replace(/<p class="muted home-counter-coverage">.*?<\/p>/,'<p class="muted home-counter-coverage"><strong>'+summary+'</strong> have named picks. The rest have matchup notes.</p>')
     .replace(/Choose an opponent\. Research-only entries[^<]*/g,'Pick an opponent to see counters or matchup notes.');
   }
   if(p==='index.html'){
    html=html.replace(/<p class="home-beta-note">.*?<\/p>/,'').replace(/<div class="stats-strip">.*?<\/div>/,'')
     .replace(/Explore all [0-9]+ →/,'Explore all '+roster.length+' →')
     .replace('Not listed as 7★ · Champion guide</small>\n  <p class="champion-card-summary">Power control and buff management','7★ available · Champion guide</small>\n  <p class="champion-card-summary">Power control and buff management')
     .replace(/(<article[^>]*>[^<]*<div class="champion-card-identity">[\s\S]*?<\/article>)/g,a=>a.includes('data-save="doctor-doom"')?a.replace('Not listed as 7★','7★ available'):a)
     .replace('Free reward sources, all 18 verified Reclamation War payouts and Doctor Doom A1 requirements, with community estimates clearly labelled.','Check free rewards and Doctor Doom A1 costs.')
     .replace('Empire of Doom: all the connected events','Empire of Doom').replace('See what to prioritize in Reclamation War, Sieges, Doomscrip, and the current weekly chase.','Plan your weekly rewards and Sieges.');
    const workspace=html.match(/<div class="workspace-grid">[\s\S]*?<\/section><\/div>(?=<div class="section-head">)/)?.[0];
    if(!html.includes('id="season-links"')&&workspace&&!workspace.includes('live-home-callout'))html=html.replace(workspace,'').replace('<div class="home-proof"',workspace+'<div class="home-proof"');
    if(!html.includes('id="season-links"'))html=html.replace('<div class="home-proof"','<nav id="season-links" class="quick-row" aria-label="Featured tools"><a href="/tools/banquet-2026/">Banquet Calculator →</a><a href="/champions/doctor-doom-doomsday">Doomsday Doom</a><a href="/champions/star-lord-kitty-pryde">Star-Lord (Kitty Pryde)</a></nav><div class="home-proof"');
   }
   if(p==='compare/index.html')html=html.replace(/(<select[^>]*data-compare[^>]*>)([\s\S]*?)<\/select>/g,(_,start,body)=>start+body+roster.filter(c=>!body.includes('value="'+c.id+'"')).map(option).join('')+'</select>');
   if(p==='champions/index.html')html=html.replace(/\b\d+ champions(?= by name|<\/p>)/g,roster.length+' champions');
   if(p==='coverage/index.html'){
    html=html.replace(/<p class="notice">\d+ linked external.*?<\/p>/,'<p class="notice">Search by name to see which guides include a fight plan, relics or Stat Focus.</p>').replace(/\d+ champion records/,roster.length+' champion records');
    html=html.replace(/<tbody id="research-rows">([\s\S]*?)<\/tbody>/,(_,rows)=>{
     const current=new Map([...rows.matchAll(/<tr [\s\S]*?<\/tr>/g)].map(m=>[m[0].match(/href="\/champions\/([^/"]+)\/?"/)?.[1],m[0]]));
     return '<tbody id="research-rows">'+roster.map(c=>current.has(c.id)&&c.id!=='beast'?current.get(c.id):'<tr data-name="'+esc(c.name.toLowerCase())+'" data-guide-pending="true" data-focus-pending="true" data-source-gap="false"><th><a href="/champions/'+c.id+'">'+esc(c.name)+'</a></th><td>'+c.abilityIds.length+'</td><td>'+c.protections.length+'</td><td>—</td><td>Overview</td><td>'+(c.rarityAvailability.label==='January preview'?'Preview':'Quick plan')+'</td><td>—</td><td>Overview</td></tr>').join('')+'</tbody>';
    });
   }
   if(p==='loadouts/index.html')html=html.replace(/\d+ champion entries · showing/,roster.length+' champion entries · showing').replace(/Relic references and editorial focus research for the .*?<\/p>/,'Choose a champion to compare relic options and 7★ Stat Focus.</p>').replace('Eligibility and research limitations','How to choose a loadout').replace('id="loadout-intro-details" open','id="loadout-intro-details"');
   if(p==='about/index.html')html=html.replace('independent Marvel Contest of Champions companion project associated with the','Marvel Contest of Champions guide and toolkit from the');
   if(p==='methodology/index.html'){
    const library=html.match(/<details class="sources">[\s\S]*?<\/details>/)?.[0]||'';
    if(library)write('references/index.html',html.replace(/<main[\s\S]*?<\/main>/,()=>'<main id="main" tabindex="-1"><h1>Reference directory</h1><p><a href="/methodology">How we write our guides</a></p>'+library+'</main>').replaceAll('/methodology"','/references"').replace('href="/references">How we write','href="/methodology">How we write').replace('content="index,follow"','content="noindex,follow"').replace(/<title>.*?<\/title>/,'<title>Reference directory | Summoner Index</title>').replace(/<script type="application\/ld\+json">.*?<\/script>/g,''));
    html=html.replace(/<main[\s\S]*?<\/main>/,()=>'<main id="main" tabindex="-1"><div class="hero"><div><h1>How we write our guides</h1><p>Summoner Index is an independent MCOC guide from MCOC 1ALL1.</p></div></div><section class="panel"><h2>Champion guides</h2><p>We compare ability descriptions, game updates and community reports. A resistance reduces damage. An immunity can prevent the effect. Check whether the protection covers a debuff, a passive or both.</p><h2>Counter picks</h2><p>We explain which ability helps, how to use it and where it can fail. A pick based on the base kit may need a different plan on a seasonal node. We only describe gameplay as tested when we have a record of the test.</p><h2>Rank-ups and loadouts</h2><p>Recommendations depend on the champion, awakening, fight and relics you own. Missing advice means we have no supported pick yet. Stat Focus requires a 7★ champion.</p><h2>Events and corrections</h2><p>We link official announcements, separate projections from confirmed payouts and update guides when mechanics change. <a href="/feedback">Report an issue</a> with the champion, node and game version.</p><p><a href="/content-policy">Editorial and advertising policy</a> · <a href="/coverage">Guide coverage</a></p></section><p><a href="/references">Browse the full reference directory →</a></p></main>');
   }
   if(p==='events/index.html')html=html.replace(/See which events are listed as ongoing,.*?<\/p>/,'Find events, deadlines and rewards. Dates follow Pacific time unless a precise opening time is shown.</p>').replace('Ongoing by schedule','Active events').replace('Track upcoming and ongoing events, plus official updates. Dates follow Pacific time; confirm opening hours in-game.','Check upcoming rewards and deadlines.');
   if(p.startsWith('champions/')&&p!=='champions/index.html'){
    const id=p.split('/')[1];
    const def=matches.counters.filter(x=>x.defenderId===id);
    const atk=matches.counters.filter(x=>x.attackerId===id);
    html=html.replace(/\d+ counters? · \d+ attacker match(?:es)?/g,def.length+' counter'+(def.length===1?'':'s')+' · '+atk.length+' attacker match'+(atk.length===1?'':'es'))
     .replace(/<strong>\d+<\/strong><span>(?:reviewed )?counter options<\/span>/g,'<strong>'+def.length+'</strong><span>counter options</span>')
     .replace('<section class="panel"><span class="eyebrow">SYNERGIES</span><h2>Build considerations</h2><p>No reviewed recommendations yet.</p></section>','')
     .replaceAll('ORIGINAL RELIC PAIRING TRIAL','RELIC OPTIONS')
     .replaceAll('Original editorial research ·','Updated')
     .replace(/<summary>Evidence & limits<\/summary><p>No externally compiled.*?<\/p>/g,'<summary>Pairing notes</summary><p>Check binding and mode rules before investing. An unlisted pairing may still work.</p>')
     .replace(/<strong>Bullseye’s older defensive interactions are version-sensitive\.<\/strong>.*?(?=<a )/g,'<strong>Watch his Specials.</strong> The Dexterity change for Basic Attacks does not cover Special Attacks. ');
    if(atk.length&&atk.some(x=>x.baseKit)){
     const links=atk.map(x=>'<a href="/counters/'+x.defenderId+'">'+esc(byId.get(x.defenderId)?.name||matches.bosses.find(b=>b.id===x.defenderId)?.name||x.defenderId)+' →</a>').join('');
     html=html.replace(/<p class="muted">Reviewed fights where this champion is an attacker\.<\/p>(?:<div class="matchup-links">.*?<\/div>|<p class="muted">Browse the champion’s abilities.*?<\/p>)/,'<details class="companion-detail"><summary>Attack matchups ('+atk.length+')</summary><div class="matchup-links">'+links+'</div></details>');
    }
    html=html.replace('class="fight-step-details" open','class="fight-step-details"').replace('Show step-by-step fight instructions','Step-by-step instructions').replace('What the kit is protected from','Immunities and resistances').replace('Champion-specific fight decisions','Fight tips').replace('Limits & caveats','Watch out for').replace('Why these choices, alternatives & evidence','Why these picks?');
    // Preserve source links and attribution. Only move standalone reference lists.
    if(html.includes('id="research-center"')){
     const parts=html.split('<details class="panel research-center"');
     if(parts.length===2){
      const lists=[];
      const first=parts[0].replace(/<details class="sources">[\s\S]*?<\/details>/g,x=>{lists.push(x);return '';});
      if(lists.length)html=first+'<details class="panel research-center"'+parts[1].replace('<div class="research-center-body">',x=>x+lists.join(''));
     }
    }
   }
   if(p.startsWith('counters/')||p.startsWith('champions/')||p.startsWith('bosses/')||p==='loadouts/index.html'){
    html=html.replaceAll('Evidence & sources ','References ').replaceAll('Recorded utility','Abilities').replaceAll('Source-linked matchup ideas','Counter picks').replaceAll('source-linked matchup ideas','counter picks').replaceAll('No source-linked options in this context','No picks for these filters').replaceAll('No named counter is available yet. Use the opponent profile and mechanic research below to plan your own approach.','Use these ability notes to plan the fight. No named pick yet.').replaceAll('Explore an approach','Useful abilities').replaceAll('Full relic &amp; focus guidance, evidence and limits','Relics and Stat Focus');
   }
   if(p==='index.html'||p==='counters/index.html'||p==='compare/index.html'){
    for(const c of roster)if(!html.includes('value="'+c.id+'"'))throw Error('Missing choice '+c.id+' in '+p);
   }
   write(p,html);
  }
 };
 walk(root);
 // Keep the latest announcements on the event page and preserve older reports separately.
 const events=read('events/index.html');
 const archivePath='events/archive/index.html';
 const articles=html=>html.match(/<article class="panel news-card"[^>]*>[\s\S]*?<\/article>/g)||[];
 const current=articles(events);
 const history=fs.existsSync(path.join(root,archivePath))?articles(read(archivePath)):[];
 const key=x=>x.match(/<h3>(.*?)<\/h3>/)?.[1]||x;
 const recent=new Set(current.slice(0,12).map(key));
 const older=new Map();
 for(const item of [...current.slice(12),...history]){
  const title=key(item);
  if(!recent.has(title)&&!older.has(title))older.set(title,item);
 }
 if(older.size){
  let count=0;
  const trimmed=events.replace(/<article class="panel news-card"[^>]*>[\s\S]*?<\/article>/g,x=>++count<=12?x:'');
  const link='<a class="text-link" href="/events/archive/">News archive →</a>';
  write('events/index.html',trimmed.includes(link)?trimmed:trimmed.replace('<div class="live-news-footer">','<div class="live-news-footer">'+link));
  function secondary(slug,title,description,main){
   return read('methodology/index.html').replace(/<main[\s\S]*?<\/main>/,()=>main)
    .replace(/<script type="application\/ld\+json">.*?<\/script>/g,'')
    .replaceAll('https://summonerindex.com/methodology','https://summonerindex.com/'+slug)
    .replace('data-page="/methodology"','data-page="/'+slug+'"').replace('path=%2Fmethodology','path=%2F'+slug.replaceAll('/','%2F'))
    .replace('content="index,follow"','content="noindex,follow"')
    .replaceAll('Sources and methodology | Summoner Index · MCOC',title+' | Summoner Index')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1'+description);
  }
  write(archivePath,secondary('events/archive','MCOC news archive','Earlier game updates and announcements by publication date.','<main id="main" tabindex="-1"><div class="hero"><div><h1>MCOC news archive</h1><p>Dates and rewards reflect the original announcements. <a href="/events/">See current events →</a></p></div></div><div class="live-grid news-grid">'+[...older.values()].join('')+'</div></main>'));
  const refs='references/index.html';
  if(fs.existsSync(path.join(root,refs))){
   const main=read(refs).match(/<main[\s\S]*?<\/main>/)?.[0];
   if(main)write(refs,secondary('references','Reference directory','Champion, event and game mechanic references for Summoner Index.',main));
  }
 }
 for(const p of ['index.html','counters/index.html']){
  const choices=read(p).match(/<select[^>]*id="opponent"[\s\S]*?<\/select>/)?.[0]||'';
  for(const id of ids)if(!choices.includes('value="'+id+'"'))throw Error('Missing finder option '+id);
 }
 for(const match of read('sitemap.xml').matchAll(/<loc>https:\/\/summonerindex\.com\/([^<]*)<\/loc>/g)){
  if(!fs.existsSync(path.join(root,match[1],'index.html')))throw Error('Missing sitemap page '+match[1]);
 }
 console.log('Guide checks:',roster.length,'champions,',summary,'with picks.');
}
