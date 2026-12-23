import {publishLibrary} from './guide-library.mjs';
import {readerEdit} from './reader-edit.mjs';
import {guides} from './strategy.mjs';
import {decisions} from './decisions.mjs';
import {escapeHtml as esc} from '../domain.mjs';
import fs from 'node:fs';
import path from 'node:path';

const practice={
 'okoye':['When to hold Special 2','Test two openings against an opponent with Evade. In one, start with a Parry. In the other, dodge a hit and look for Ensnare. Track how long you have left when you reach two bars.','If the timer is running out, dodge again before committing. Against Spider-Woman, check your own Power Sting timer as well. You need both a safe hit and a safe Special activation.'],
 'titania':['Save Haymaker for the second opening','Take a fight where you usually spend Haymaker immediately. On the next attempt, bait the defender’s first Special before using the burst window. Count the hits that actually connect during Haymaker.','If the defender spends the window blocking or throwing a Special, move the setup later. Against Dormammu, check whether damage follows a buff expiring or a separate node trigger. Buff immunity only covers the first problem.'],
 'warlock':['Measure the gap between Infections','Against a healing defender, watch the health bar during the first Infection and immediately after it expires. Note the number of hits you need to get the next one running.','If the defender recovers more during the gap than your Special removes, bait their Special earlier. This leaves you room to rebuild Infection instead of waiting for an opening while they heal.'],
 'archangel':['Identify the missing step','After your first Heavy, count the Bleeds. Block a contact hit when safe and check for Poison. After the next Heavy, look for a Neurotoxin. The first missing effect tells you where the rotation broke.','Repeat the test before blaming immunity because the applications involve chance. If effects appear briefly and disappear, check for Purify. When relying on ability accuracy reduction, include awakening and signature level in your decision.'],
 'falcon':['Plan around the last second of Lock On','Against Thing, take a screenshot or note the Rock Stack count just before your scan. Compare it after the first combo. If the count holds steady, use the remaining timer to decide whether a second full combo fits.','Try ending a hit early and backing out before cooldown. Compare the space you have left with a full combo that ends against the wall. That space is what lets you safely scan again.'],
 'wiccan':['Cast Silence before the buff trigger','Try a Medium followed by four Lights. Look for Neutralize and use a different spell while it is active to pause your spell timers. Check whether the next attempted buff actually fails.','A buff already on the opponent can outlast your setup. Against Hulkling, inspect Indestructible before using Special 2. If it is still up, wait for it to expire and renew your control first.'],
 'doctor-octopus':['Choose the leading Research category','For a healing matchup, land basic hits and watch Biology. Compare it with Physics just before using Special 1. If Physics overtakes it while you bait a Special, you may get power control when you wanted Heal Block.','Once the right Breakthrough is active, refresh it with Special 1. Compare the duration with a Heavy finish on a separate run so you can see the cost of consuming the effect.'],
 'spider-woman':['Count the damage after the Special','Build Fury while keeping the opponent close to one bar. Spend the buffs with Special 1, then back away to draw out the opponent’s Special. Count the damage after Power Sting triggers.','Repeat from the same opening but fire when the opponent has little power. If your Stings expire before the opponent spends power, adjust their power bar before building more Fury.'],
 'iron-fist':['Time an Armor Break window','Against Killmonger, watch the Armor Break icon and the Reverb cycle together. Begin with short combos and check whether the armor is still down when you reach a bar of power.','Try spending a Special immediately after a fresh Armor Break. Compare your remaining health with a run where you wait for a longer combo. If the debuff is removed early, use the Reverb downtime instead.'],

 'beast':['When to spend your power','Compare two openings against the same defender. In the first, fire a Special as soon as you have the power. In the second, build several Ruptures and spend before they expire. Compare the health removed by the end of the next combo, including the damage ticks. That tells you whether waiting for extra stacks pays off in this fight.','If the defender keeps purifying Rupture, shorten the setup. On a path with unavoidable Bleed or Coldsnap, budget for the remaining damage even if the first tick looks small. Against Tech, do not count on Thorns healing to recover a bad exchange.'],
 'star-lord-kitty-pryde':['Choose the opening by the node','Use a non-contact parry to set up the Element Gun when a conventional contact parry would fail. Check which effect you actually received before deciding to push the defender over another power bar. If you needed Suppression and did not get it, bait the Special first.','On a combo requirement, compare the counter before and after your string. Light hits can keep the defender occupied without progressing the objective. If the target is time-sensitive, build around the hits that advance it or choose a different attacker.'],
 'doctor-doom-doomsday':['Plan the Heavy before spending Poison','After a Medium, look for Poison on the opponent. If it was purified, the next Heavy charge has nothing to convert into your stun. Wait for another application or punish a long recovery. When the stun works, release the Heavy in time to land the hit that starts the aura.','On defence, treat the aura and the Poison as two separate problems. An attacker immune to Poison can disrupt the setup. If the aura is already running, check Auto-Block and the knockdown response before using a Heavy or a multi-hit Special.'],
 'thing-victorious':['Spend or save Stone Stacks?','Spend on Fragility when you have a confirmed opening and enough time to attack again. If the defender is already near a Special, keep the stacks. Charging a Heavy and then immediately backing away uses the resource without taking advantage of the damage window.','Against Thing, count the hits remaining in your combo against the gap to 15. If the next string crosses that threshold, end early and make space. Avoid starting a long Special you cannot interrupt just before the transition.'],
 'mister-fantastic-victorious':['Pick the vulnerability you can use','For physical damage, finish with the second Medium and look for Physical Vulnerability before extending the sequence. For Shock damage, check that Shock will still be present when you start charging the Heavy. The stun gives you a chance to land Energy Vulnerability.','If the opponent is immune to Shock, skip the charge in neutral. Bait a Heavy and punish its recovery instead. Against an opponent who purifies quickly, compare the time left on Shock with the time it takes to create space.'],
 'invisible-woman-victorious':['Decide whether to add or preserve Trauma','With Trauma close to expiring, take the well-timed block first. Once you have preserved the stack, look for a long recovery to charge the Heavy. Trying to fit both actions into a short opening can cost you the stack you already built.','Against a defender with a way to bypass Miss, use a confirmed stun or recovery for the Heavy. If the node also punishes blocking, check how much health you trade to keep Trauma active before committing to a long fight.'],
 'human-torch-victorious':['How much pressure is worth it?','If the defender is blocking, use a short string to build Ignition and check the Empty Buff count before launching a Special. When you have enough resources, wait for a clean opening instead of spending into the same block.','On a tile that punishes hitting block, build through normal punishes instead. If Ignition keeps falling off while you wait for Special 2, compare the damage from a shorter Special 1 cycle before trying to rebuild the full setup.'],
 'doctor-doom-stellar-forged':['Read the aura before committing','Use a short Heavy setup to check how many Empty Buffs you can maintain. Save Special 1 for a window where you can use the aura immediately. If the opponent is holding a Special, watch for Untouchable before attempting a risky punish.','When fighting this version, look for the passive icon after removing a buff. If the same effect remains, a second Nullify may have no eligible target. When choosing him for a damaging path, account for the portion of Poison or Disintegration that still gets through.']
};
const guidePath='/guides/choosing-counters/';
const title='How to choose an MCOC counter from your own roster';
const summary='Replace a missing counter by matching the trigger, timing and failure conditions. Worked examples for Dormammu, Killmonger, Void and Magik.';
const article=`<main id="main" tabindex="-1"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/guides/">Guides</a></nav>
<header class="hero"><div><span class="eyebrow">Fight strategy</span><h1>${title}</h1><p>By MCOC 1ALL1 · 22 December 2026</p></div></header>
<div class="prose">
<p>Suppose the finder recommends Titania for Dormammu, but your best Science attacker is a ranked Hulk. Should you take him? Start with the reason Titania appears in the list. If you lose health when a buff expires, a stronger Poison-immune champion still leaves that problem unsolved.</p>
<h2>Start with the last exchange you lost</h2>
<p>Before using a revive, replay the last few seconds in your head. Did damage appear when you struck the defender, when a timer ended, or when either champion crossed a power bar? That one observation can change your pick.</p>
<ul><li><strong>On contact</strong> — Check who triggered the effect. A safe attack into the opponent can become unsafe into their block. On Biohazard, hitting the defender can inflict Bleed, while hitting their block can inflict Poison.</li>
<li><strong>On expiry</strong> — Find the icon that disappeared. Preventing the buff in the first place can be safer than shortening it.</li>
<li><strong>At a threshold</strong> — Count how many hits you have before the trigger. Decide whether to finish the combo, stop short, or spend a Special now.</li></ul>
<h2>Four fights, four different solutions</h2>
<h3>1. Dormammu — remove the trigger</h3>
<p>Against an awakened Dormammu, watch your own Precision buff after using Dexterity. Even a champion with no personal Fury or Armor Up can gain that buff. Its expiry can expose you to Degeneration. Titania’s buff immunity avoids that route.</p>
<p><strong>Substitute test</strong> — Look for another buff-immune attacker in <a href="/champions/">Champions</a>. Check whether the path requires you to gain a buff to deal damage. If it does, the same immunity that saves health can stall your fight. Keep dodging dangerous hits while you test alternatives.</p>
<a href="/counters/dormammu/">See the Dormammu matchup →</a>
<h3>2. Killmonger — cover the entire attack</h3>
<p>Armor Break can disrupt Vibranium Armor. The question is whether it lasts long enough. Suppose your Armor Break is about to expire and Reverberation is active. If you begin a long Special, the first hit may be safe while later hits expose you to reflected damage.</p>
<p><strong>Substitute test</strong> — Compare how each attacker applies Armor Break. A short effect you can refresh on demand may be more useful than a longer one that costs two bars. If neither is reliable, wait for Reverberation to finish before your burst.</p>
<a href="/counters/killmonger/">Check Killmonger’s armor interaction →</a>
<h3>3. Void — change the combo</h3>
<p>At nine hits, with Void’s next debuff just about to appear, another full combo may work against you. If you can safely wait, let the debuff appear and then land hit ten. Crossing the milestone first leaves almost a full cycle before the next chance to clear it.</p>
<p><strong>Substitute test</strong> — Try the same timing with a champion you already play well. If the tile changes the combo meter, check whether the tenth hit actually clears the effect. If the problem is a separate node debuff, solving Void’s timer alone will not fix the fight.</p>
<a href="/counters/void/">Review the Void fight plan →</a>
<h3>4. Magik — check the setup cost</h3>
<p>Awakened Archangel can reduce the chance of Limbo through Neurotoxins. Check that the encounter allows both Bleed and Poison. An immunity that prevents either part can stop the setup before the first power threshold.</p>
<p><strong>Substitute test</strong> — If you cannot suppress the trigger reliably, compare options that keep Magik below a bar. Check how soon the power control starts. A solution that needs two bars of your own power still leaves an opening phase to survive.</p>
<a href="/counters/magik/">Check the Magik matchup →</a>
<h2>Choose between two candidates</h2>
<p>Use <a href="/compare/">Compare champions</a> to put the suggested attacker beside your substitute. Check the exact effect, whether it needs awakening, and the first point in the fight when you can use it. Then choose the game mode in <a href="/counters/">Counter Finder</a>. A successful quest strategy can take too long for a timed Battlegrounds round.</p>
<p>For a quick practice run, record three things after the first Special exchange. How much health did you lose? Did the counter work on the first dangerous trigger? Can you repeat it without a perfect opening? If two attackers survive, choose the one that leaves you the safer second cycle.</p>
<p class="muted">These examples explain base mechanics. Check the current node text and your champion’s abilities before spending items. Each linked matchup includes its own conditions and references.</p></div></main>`;

const base='https://summonerindex.com';
function publishArticle(root,guidePath,title,summary,article){
 const location=path.join(root,guidePath,'index.html');
 const schema={'@context':'https://schema.org','@type':'Article',headline:title,description:summary,url:base+guidePath,datePublished:'2026-12-22',author:{'@type':'Organization',name:'MCOC 1ALL1',url:base+'/about/'}};
 const page=fs.readFileSync(path.join(root,'methodology/index.html'),'utf8')
 .replace(/<main[\s\S]*?<\/main>/,()=>article)
 .replace(/<title>.*?<\/title>/,'<title>'+title+' | Summoner Index</title>')
 .replace(/(<meta property="og:title" content=")[^"]*/,'$1'+title)
 .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1'+summary)
 .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'')
 .replace('</head>','<script type="application/ld+json">'+JSON.stringify(schema)+'</script></head>')
 .replace(/https:\/\/summonerindex\.com\/methodology\/?"/g,base+guidePath+'"')
 .replace('data-page="/methodology"','data-page="'+guidePath.slice(0,-1)+'"')
 .replace('path=%2Fmethodology','path='+encodeURIComponent(guidePath.slice(0,-1)))
 .replace('property="og:type" content="website"','property="og:type" content="article"');
 if(!page.includes('content="index,follow"')||!page.includes('<link rel="canonical" href="'+base+guidePath+'"'))throw Error('Guide template changed');
 fs.mkdirSync(path.dirname(location),{recursive:true});
 fs.writeFileSync(location,page);
}

// Preserve any detail that is absent from the shorter, visible card.
function concise(card){
 const glance=card.match(/<section class="counter-glance"[^>]*>[\s\S]*?<\/section>/)?.[0];
 if(!glance)return card;
 const preflight=card.match(/<div class="counter-preflight">[\s\S]*?<\/div>/)?.[0]||'';
 return card.replace(/<section class="counter-plan">([\s\S]*?)<\/section>/g,(old,body)=>{
  const rest=body.replace(/<h4>Fight plan<\/h4><p>([^<]+)<\/p>/g,(block,t)=>glance.includes(t)?'':block)
   .replace(/<p class="risk"><strong>Watch out<\/strong> ([^<]+)<\/p>/g,(block,t)=>glance.includes(t)?'':block)
   .replace(/<h4>Check before choosing<\/h4>(<ul>[\s\S]*?<\/ul>)/g,(block,list)=>preflight.includes(list)?'':block);
  return rest.trim()?'<section class="counter-plan">'+rest+'</section>':'';
 });
}
const link='<a class="text-link" href="'+guidePath+'">How to find a substitute in your roster →</a>';
const feature='<section class="panel field-feature" id="strategy-guide"><span class="eyebrow">Fight strategy · MCOC 1ALL1</span><h2><a href="'+guidePath+'">Missing the recommended counter?</a></h2><p>Use Dormammu, Killmonger, Void and Magik to learn when to change champions and when to change your timing.</p>'+link+'</section>';
function improve(html,route){
 let s=html.replace(/(<a href="\/feedback\/?(?:\?[^"]*)?">)Report an issue<\/a>/g,'$1Contact &amp; feedback</a>');
 if(route==='/about/'){
  s=s.replace('is an Marvel Contest','is a Marvel Contest').replace('As of 15 November 2026','As of 22 December 2026');
  if(!s.includes('id="why-index"'))s=s.replace('<h2>What can you do here?</h2>','<h2 id="why-index">Why we built the Index</h2><p>On the MCOC 1ALL1 channel we cover Battlegrounds, quest runs, crystal openings and event rewards. A video can show the timing of a difficult fight. Between attempts, it helps to have the exact trigger, the next move and a fallback option in one place.</p><p>Start with the <a href="/counters/">defender</a> if you are stuck on a fight, or <a href="/roster/">your own roster</a> if you are deciding whom to bring. Our <a href="'+guidePath+'">counter selection guide</a> explains how to adapt a recommendation to the champions you own.</p><h2>What can you do here?</h2>');
 }
 if(route==='/privacy/'){
  s=s.replace('Small footprint. Clear choices.','Privacy and local data')
   .replace(/<p>Roster entries and editorial drafts[\s\S]*?<\/p>/,'<h2>What stays on this device</h2><p>Your roster, saved champions, recent guides, display preferences and any saved drafts stay in this browser. Clearing site data also removes your theme, list preferences and any progress left by the retired Doomscrip tracker. The current guide does not use that progress.</p><p>Search runs in your browser. Search terms may appear in the address bar, browser history and hosting access logs. Remove personal details before sharing a search link.</p>')
   .replace('Fonts are provided by your device; this build makes no external font requests.','This site serves Inter and Exo 2 from its own domain. Your browser does not contact a separate font service.')
   .replace(/<h2>Analytics readiness<\/h2><p>.*?<\/p>/,'<h2>Site usage</h2><p>Searches, page views and tool interactions generate events inside your browser. We do not send those events to an analytics provider or keep an analytics history.</p>')
   .replace('Current status (15 November 2026):','As of 22 December 2026,')
   .replace('</strong> No AdSense ad code, advertising cookies or third-party ad scripts are active. This notice explains the current site; it is not a consent request.','</strong> this site does not serve ads or use advertising cookies. The Google publisher tag verifies ownership.')
   .replace(' A visual banner alone is not a substitute for a real consent platform and its configured provider data.','')
   .replace('Privacy notice last reviewed 28 November 2026','Privacy notice last reviewed 22 December 2026');
 }
 if(!s.includes('id="strategy-guide"')){
  if(route==='/guides/')s=s.replace('<section class="guide-hub-section">',feature+'<section class="guide-hub-section">');
  if(route==='/')s=s.replace(/<section class="panel live-home-callout">[\s\S]*?<\/section>/,m=>m+feature);
 }
 const [,section,id]=route.split('/');
 if(route==='/guides/'){
  const shelf='<section class="guide-hub-section"><h2>Strategy guides</h2><ul>'+guides.map(([slug,name])=>'<li><a href="/guides/'+slug+'/">'+esc(name)+'</a></li>').join('')+'</ul></section>';
  s=s.replace(/<!--strategy-list-->[\s\S]*?<!--end-list-->/g,'').replace('<section class="guide-hub-section">','<!--strategy-list-->'+shelf+'<!--end-list--><section class="guide-hub-section">');
 }
 if(section==='counters'&&id){
  s=s.replace(/<article class="counter-card"[^>]*>[\s\S]*?<\/article>/g,concise);
  s=s.replace(/<!--decision-->[\s\S]*?<!--end-decision-->/g,'');
  const tip=decisions[id];
  const noPick=!s.includes('id="counter-results"');
  if(tip){
   const name=s.match(/<div class="counter-head">[\s\S]*?<h3>([^<]+)<\/h3>/)?.[1];
   if(name)s=s.replace('A practical shortlist, with the conditions that matter. These are community recommendations and editorial analysis.',()=> 'Matchup option · '+name);
   if(id==='spider-woman')s=s.replace(/ The mechanical hypothesis to inspect is: Check Spider-Woman[^<]+<\/p>/,'</p>');
   const insert='<!--decision--><section class="panel matchup-decision"><h2>What to watch for</h2><p>'+esc(tip)+'</p>'+link+'</section><!--end-decision-->';
   s=s.replace('<div class="counter-layout">',insert+'<div class="counter-layout">');
  }else if(noPick&&s.includes('data-generated-matchup')){
   s=s.replace('</main>','<!--decision--><section class="panel matchup-decision"><h2>Need a roster alternative?</h2>'+link+'</section><!--end-decision--></main>');
  }
 }
 if(section==='champions'&&Object.hasOwn(practice,id)){
  const [h,a,b]=practice[id];
  s=s.replace(/<!--practice-->[\s\S]*?<!--end-practice-->/g,'')
   .replace(/<section id="field-notes"|<details class="panel"><summary>References/,m=>'<!--practice--><section class="panel practice"><h2>'+esc(h)+'</h2><p>'+esc(a)+'</p><p>'+esc(b)+'</p></section><!--end-practice-->'+m);
 }
 return s;
}

export function editSite(root){
 const revise=readerEdit(root);
 publishArticle(root,guidePath,title,summary,article);
 for(const [slug,name,intro,sections] of guides){
  const body=article.slice(0,article.indexOf('<header'))+
   '<header class="hero"><div><span class="eyebrow">Strategy guide</span><h1>'+esc(name)+'</h1><p>'+esc(intro)+'</p></div></header><div class="prose"><p class="muted">Summoner Index · 22 December 2026</p>'+
   sections.map(([heading,paragraph])=>'<h2>'+esc(heading)+'</h2><p>'+paragraph+'</p>').join('')+
   '<p><a href="/guides/">Browse all strategy guides →</a></p></div></main>';
  publishArticle(root,'/guides/'+slug+'/',name,intro,body);
 }
 const pages=new Map();
 function visit(dir){
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
   if(!item.isDirectory()||item.name.startsWith('.')||item.name==='node_modules')continue;
   const child=path.join(dir,item.name);
   if(child!==path.join(root,'tools','banquet-2026'))visit(child);
  }
  const file=path.join(dir,'index.html');
  if(fs.existsSync(file))pages.set('/'+path.relative(root,dir).split(path.sep).join('/'),file);
 }
 visit(root);
 function slash(url){
  return url!=='/'&&pages.has(url)?url+'/':url;
 }
 for(const [url,file] of pages){
  const original=fs.readFileSync(file,'utf8');
  const revised=revise(improve(original,slash(url)),slash(url))
   .replace(/https:\/\/summonerindex\.com(\/[a-z0-9/-]+)(?=")/g,(full,p)=>base+slash(p))
   .replace(/(<a\b[^>]*?\bhref=")(\/[a-z0-9/-]+)(?=["?#])/g,(full,prefix,p)=>prefix+slash(p));
  if(revised!==original)fs.writeFileSync(file,revised);
 }
 const file=path.join(root,'sitemap.xml');
 let sitemap=fs.readFileSync(file,'utf8').replace(/<loc>https:\/\/summonerindex\.com(\/[^<]*)<\/loc>/g,(_,url)=>'<loc>'+base+slash(url)+'</loc>');
 if(!sitemap.includes('<loc>'+base+guidePath+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url><loc>'+base+guidePath+'</loc></url>\n</urlset>');
 for(const [slug] of guides){
  const loc='<loc>'+base+'/guides/'+slug+'/</loc>';
  if(!sitemap.includes(loc))sitemap=sitemap.replace('</urlset>','  <url>'+loc+'</url>\n</urlset>');
 }
 fs.writeFileSync(file,sitemap);
 publishLibrary(root);
}
