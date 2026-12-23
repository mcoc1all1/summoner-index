import {counterResults} from '../components.mjs';
import {escapeHtml as esc} from '../domain.mjs';
const options={
 'collector-act5':['hit-monkey','Short burst','Take the first clean opening for a short critical string. Leave room to pass Bane back before its timer ends. Skip a long setup when the Collector is close to a Special.'],
 'ultron-act5':['magneto','Metal control','Build Prowess on safe Heavy openings. Check the dormant icon before applying a debuff. If it shows Power Gain, bait a Special or wait for a safer icon before attempting your burst.'],
 'crossbones-act6':['warlock','Poison immunity and heal control','Use the opening Poison immunity to start building Infection immediately. Line up Infection with Arc Overload and keep enough space to transfer Bane. Check for a heal tick if the infection timer runs out.'],
 'sentinel-act6':['medusa','Robot control after Fisticuffs','Open by punishing a Heavy or Special. Wait for Fisticuffs to end before stacking Armor Break. Confirm Armor Shattered is active before depending on reduced power gain.'],
 'mister-sinister-act6':['hyperion','Poison immunity and Fury','Build Fury on a safe Heavy opening. Spend power while Fury is visible and bait a Special before the next cycle. Watch for healing from critical hits even when the damage condition is met.'],
 grandmaster:['juggernaut','Reversed controls','Keep the Crimson Gem active going into the reversed-control phase. If the gem shuts down, recheck your inputs. You still need to dodge the opening beam and follow each projectile prompt.'],
 gwenperion:['sunspot','Incinerate timing','Apply an Incinerate shortly before the Selective Timestream check. Save Solar Charges for the next cycle and avoid consuming your last Incinerate just before the timer resolves.'],
 'ice-phoenix':['warlock','Opening Coldsnap','Coldsnap immunity lets you start building Infection immediately. Keep your dodge timing for her Specials separate from your protection against the opening damage.'],
 'spider-witch':['red-hulk','Poison and Incinerate management','Use the conversion into Heat to cover incoming effects. Keep strings short as Spider-Sense rises. You still need to reverse your dodge during Specials and respect Backblast.'],
 gwenmaster:['juggernaut','Emma phase','Preserve the gem for inverted controls. For the Doom objective, save enough time to land a Heavy and each distinct Special knockdown. Repeating the same attack wastes the window.'],
 'kang-conqueror':['shang-chi','Power pacing','Use short strings to approach the requested bar count. Pause before another combo would overshoot it. Save a knockdown for the opening and plan the final Special 3 before crossing 2%.'],
 scytalis:['hercules','Controlled knockdowns','Bait Special 1. Move onto an armed trap and punish with a knockdown when she is in position. Delay your usual Heavy or intercept if it would push her out of the trap.'],
 lotan:['titania','Debuffs and spacing','Use short combos to steer Lotan to her wall for Form. Switch to your own corner for Mind. Her seal determines the required attack, so save Haymaker for a Sanctified opening.'],
 'dread-emperor-doom':['silk','Special timing','Keep Silk’s Special Evade available as a backup. Watch Amplify and attempt the required hits during Doom’s Special. Track Will after your own final Special hit and reserve the Heavy for the finish.']
};
const variants=[['mutant-mystic','Jean Grey','Infection'],['science-tech','Ironheart','Blast'],['skill-cosmic','Yelena Belova','Traps']];
export function boss(s,id,db){
 const option=options[id];
 if(option||id==='carina-chronoserpent'){
  const content=option?'<span class="eyebrow">Roster suggestion · '+option[1]+'</span><h2><a href="/champions/'+option[0]+'/">'+esc(db.champions.find(c=>c.id===option[0]).name)+' →</a></h2><p>'+option[2]+'</p><a class="text-link" href="/guides/choosing-counters/">Find a substitute by ability →</a>':
   '<h2>Choose by Signature Ability</h2>'+variants.map(([pair,name,key])=>'<p><a class="text-link" href="/bosses/carina-'+pair+'-vulnerability/">'+key+' · '+name+' →</a></p>').join('');
  s=s.replace(/<div id="boss-counters"><div class="section-head">.*?<\/div><p class="notice">No named counter shortlist[^<]+<\/p><\/div>/,'<div id="boss-counters" class="panel gb-pick">'+content+'</div>');
 }else{
  s=s.replace(/(<div data-boss-counters="([^"]+)">)[\s\S]*?<\/article>\s*<\/div>(?=<\/div>)/,(all,open,target)=>{const cards=counterResults(db,target,'questing');return cards.includes('<article')?open+cards+'</div>':all});
 }
 s=s.replaceAll('Follow the fight phases below, then match your attacker and setup to the active in-game nodes.','')
 .replaceAll('Mark each step as you verify it. This is your own preparation tracker, not a claim that the fight has been completed.','')
 .replaceAll('These are useful traits, not a claim that one Champion is mandatory.','')
 .replaceAll('Linked sources describe mechanics or community observations, not guaranteed wins.','')
 .replaceAll('No current-build gameplay test is claimed.','')
 .replace(/<p[^>]*>Browse other story and quest boss walkthroughs\.[^<]*<\/p>/g,'')
 .replace(/<p class="muted">\s*<\/p>/g,'')
 .replace('Open the full walkthrough for phase mechanics and execution details.','Choose a phase for instructions.')
 .replace('SOURCED FIGHT GUIDE','WALKTHROUGH');
 const loop=s.indexOf('id="fight-loop"'),end=s.indexOf('</div></div></div></div>',loop);
 if(loop<0||end<0||s.includes('id="gb-phase-1"'))return s;
 let i=0,j=0;
 const revised=s.slice(loop,end+24).replace(/<div class="step"><div><h3>([^<]+)<\/h3>([\s\S]*?)<\/div><\/div>/g,(_,name,copy)=>{
  i++;
  return '<details class="gb-fold gb-step" id="gb-phase-'+i+'"'+(i===1?' open':'')+'><summary><b>'+i+'</b> '+name+'</summary><div>'+copy+'</div></details>';
 });
 const rail=s.slice(0,loop).replace(/<li>(<span class="phase-index">.*?<\/span><span>[^<]+<\/span>)<\/li>/g,(_,label)=>'<li><a href="#gb-phase-'+(++j)+'">'+label+'</a></li>');
 if(!i||i!==j)return s;
 return rail+revised+s.slice(end+24);
}
export function challenge(s,id,db){
 if(s.includes('class="gb-lineup"'))return s;
 const norm=t=>t.toLowerCase().replaceAll('&#39;','').replace(/[^a-z0-9]/g,'');
 const intro=s.match(/<span>(Featured team|Proposed four-slot core)<\/span><strong>([^<]+)<\/strong>/);
 if(!intro)return s;
 const team=intro[2].split(' · ').map(n=>{
  const c=db.champions.find(x=>norm(x.name)===norm(n));
  return c?'<a href="/champions/'+c.id+'/"><span data-symbol="'+c.class.toLowerCase()+'">'+c.class+'</span>'+n+'</a>':'<span>'+n+'</span>';
 });
 if(team.length===4)team.push('<span>Flex slot · 7★ Villain</span>');
 const lineup='<div class="gb-lineup"><h3>'+intro[1]+'</h3><div>'+team.join('')+'</div></div>';
 s=s.replace('<div>'+intro[0]+'</div>','').replace('<div class="challenge-glance-grid">',lineup+'<div class="challenge-glance-grid">')
 .replace(/<p class="muted">Use this as the starting point\.[^<]*<\/p>/,'')
 .replace('Do not invent a fixed fifth member; use the slot for Collector insurance or a route-specific weakness.','Reserve the last slot for the Collector if every lane fight is covered. Otherwise fill the first gap on your route.')
 .replace('This is intentionally not a fixed fifth member or ranking.','')
 .replace('This four-champion core is a player proposal, not a verified full-objective completion. The fifth slot must also meet the objective.','')
 .replace('Community-sourced · reviewed 2026-11-03 · not independently gameplay-tested.','Player reports · reviewed 3 Nov 2026.');
 return s.replace(/<article class="challenge-fight-card"><div class="challenge-fight-head"><span>(.*?)<\/span><h3>(.*?)<\/h3><\/div><dl><dt>Primary<\/dt><dd>(.*?)<\/dd><dt>Backup<\/dt><dd>(.*?)<\/dd>([\s\S]*?)<\/dl><\/article>/g,(_,num,who,pick,backup,more)=>'<article class="challenge-fight-card gb-fight"><div class="challenge-fight-head"><span>'+num+'</span><h3>'+who+'</h3></div><dl><dt>Primary</dt><dd>'+pick+'</dd>'+(backup==='—'?'':'<dt>Backup</dt><dd>'+backup+'</dd>')+'</dl><details class="gb-fold"><summary>Fight plan</summary><div><dl>'+more+'</dl></div></details></article>');
}
