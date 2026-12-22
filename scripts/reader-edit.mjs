import {profileLayout} from './profile-layout.mjs';
import {gearCopy} from '../gear-copy.mjs';
import {counterResults} from '../components.mjs';
import {addPlans} from '../matchups.mjs';
import {applyRosterUpdates} from '../roster-updates.mjs';
import fs from 'node:fs';
import path from 'node:path';

export function readerEdit(root){
 const db=JSON.parse(fs.readFileSync(path.join(root,'catalog-counters.json'),'utf8'));
 applyRosterUpdates(db);
 addPlans(db);
 const named=new Set(db.counters.map(c=>c.defenderId));
 return (html,url)=>{
  const [,category,id]=url.split('/');
  if(category==='counters'&&!id)return html.replace('<p class="muted">Research-only pages do not present unverified attacker choices as tested counters.</p>','');
  if(category==='loadouts')return gearCopy(html);
  if(!id)return html;
  if(category==='champions'){
   let s=html.replace(/<p class="muted rotation-source">Follow the fight plan while accounting for the opponent’s abilities and active nodes.<\/p>/g,'')
    .replace(/<p class="muted">Use these fight decisions to match the champion’s abilities[^<]*?(Checked [\d-]+)[^<]*<\/p>/g,'<p class="muted">$1</p>')
    .replace(/<p class="muted">Original editorial pairing candidate, not in-client tested\. Exact Battlecast[^<]+<\/p>/g,'<p class="muted">Choose one relic. Check the rune and attributes on your own copy.</p>')
    .replace(/<div class="basic-loop"><span>Quick loop<\/span><strong>([^<]+)<\/strong><\/div><details class="fight-step-details"><summary>Step-by-step instructions<\/summary>(<ol class="steps">[\s\S]*?<\/ol>)<\/details>/g,(all,line,list)=>{
     const steps=[...list.matchAll(/<li><p>([^<]+)<\/p><\/li>/g)].map(m=>m[1]);
     return steps.join(' → ')===line&&steps.length===(list.match(/<li>/g)||[]).length?list:all;
    });
   if(!named.has(id))s=s.replace(new RegExp('<a href="/counters/'+id+'/?">Matchup notes →</a>','g'),'');
   return profileLayout(gearCopy(s));
  }
  if(category!=='counters')return html;
  let s=html.replace(/<p class="muted counter-research-disclaimer">[^<]+<\/p>/g,'<p class="muted counter-research-disclaimer">These ability matches are outside the roster and mode filters.</p>')
   .replace(/<h2>Check your context<\/h2><p>Always check the current fight[^<]+<\/p><p>These entries are not a live Battlegrounds season ranking.<\/p>/g,'<h2>Plan your next fight</h2>')
   .replace(/<details class="score-note">[\s\S]*?<\/details>/g,'')
   .replace('A practical shortlist, with the conditions that matter. These are community recommendations and editorial analysis.','Compare fight plans by mode or filter by your roster.')
   .replace('These picks address specific abilities. Check the active nodes before choosing.','Base kit matchups');
  s=s.replace(/<details class="(?:counter-research-expander|companion-detail)"><summary>(?:Explore more ability options|More ability options)<\/summary><section class="panel counter-research"[\s\S]*?<\/details>/g,block=>block.includes('No reliable utility category is mapped')&&!block.includes('href="/champions?')&&!block.includes('href="/champions/?')&&block.split('counter-research-card').length===2?'':block);
  if(!named.has(id)){
   // Keep old links usable. Send players straight to the kit from listings.
   return s.replace(' Check the full kit before choosing an attacker.','')
    .replace('Need a roster alternative?','How to assess a substitute');
  }
  return s.replace(/(<div id="counter-results" data-target="([\w-]+)">)[\s\S]*?<\/article>\s*<\/div>(?=\s*<(?:details|section|aside|\/section|\/div|\/main|nav|p)\b)/, (all,open,target)=>{
   if(target!==id)return all;
   const cards=counterResults(db,id);
   if((all.match(/<article class="counter-card"/g)||[]).length>(cards.match(/<article class="counter-card"/g)||[]).length)return all;
   return open+cards+'</div>';
  });
 };
}
