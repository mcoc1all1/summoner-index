// Apply to the final editorial markup, before the asset fingerprinting pass.
function disclosure(label, body) {
 return '<details class="companion-detail"><summary>'+label+'</summary><div class="companion-body">'+body+'</div></details>';
}

function home(html) {
 if(html.includes('class="companion-launch"'))return html;
 const base=html.match(/data-base="([^"]*)"/)?.[1]||'';
 const destinations=[['/counters','Counter Finder'],['/champions','Champion guides'],['/compare','Compare champions'],['/quests','Boss guides']];
 const links=destinations.map(([url,title])=>'<a href="'+base+url+'">'+title+'</a>').join('');
 const launch='<div class="companion-launch"><p>Your MCOC guide to champions, counters and events.</p>'+
  '<form role="search" aria-label="Champion directory" action="'+base+'/champions"><label for="home-champ-query">Find a champion</label>'+
  '<div><input id="home-champ-query" name="q" type="search" placeholder="Try Tigra or Doctor Doom"><button type="submit">Search</button></div></form>'+
  '<nav aria-label="Quick destinations">'+links+'</nav></div>';
 return html.replace('<h1>Know the matchup. Win the fight.</h1>',
  '<h1><span class="companion-desktop-title">Know the matchup. Win the fight.</span><span class="companion-mobile-title">MCOC fight planner</span></h1>')
  .replace(/(<div class="hero"><div>[\s\S]*?<\/div>)<\/div>/,(_,intro)=>intro+launch+'</div>');
}

export function companionLayout(html,route) {
 // Move supporting evidence after the fight plan on pre-rendered matchup cards.
 html=html.replace(/(<details class="counter-evidence-mobile"(?: open)?>(?:(?!<\/details>)[\s\S])*?<\/details>)(<section class="counter-glance"[^>]*>[\s\S]*?<\/section>)/g,
  (_,evidence,plan)=>plan+evidence.replace(' open>','>'));
 if(route==='index.html')return home(html);
 if(route==='events/index.html'){
  return html.replaceAll('<details class="live-card-details" open>','<details class="live-card-details">')
   .replace(/(<aside class="panel live-editorial-note"[^>]*>(?:(?!<\/aside>)[\s\S])*?<\/h2>)(<p>[\s\S]*?<\/p>)(<a class="text-link")/g,
    (_,heading,copy,link)=>heading+disclosure('Announcement details',copy)+link)
   .replace('<div id="live-event-source" hidden>','<div id="live-event-source"><h2>Published event dates</h2>');
 }
 if(/^champions\/[^/]+\/index\.html$/.test(route)){
  return html.replace(/(<section id="field-notes" class="field-notes">[\s\S]*?<\/section>)/g,section=>
   section.replace(/<article class="panel">(<span class="eyebrow">[^<]*<\/span>)<h3>([^<]*)<\/h3>(<p>[\s\S]*?<\/p>)<\/article>/g,
    (_,number,title,copy)=>disclosure(number+'<strong>'+title+'</strong>',copy)));
 }
 if(/^bosses\/[^/]+\/index\.html$/.test(route)){
  return html.replace(/(<h2>When the fight goes wrong<\/h2>)((?:<h3>[^<]+<\/h3><p>[\s\S]*?<\/p>)+)/g,
   (_,heading,items)=>heading+items.replace(/<h3>([^<]+)<\/h3>(<p>[\s\S]*?<\/p>)/g,(_,title,copy)=>disclosure(title,copy)));
 }
 if(route==='doom-saga/index.html'){
  return html.replace(/<article class="panel"><div class="doom-event-head"><h3>([^<]+)<\/h3>(<span class="doom-period">[^<]+<\/span>)<\/div>(<p>[\s\S]*?<\/p>)<\/article>/g,
   (_,title,period,copy)=>disclosure('<strong>'+title+'</strong>'+period,copy));
 }
 if(route==='twitch-drops/index.html'){
  return html.replace('<h1>Know the matchup. Win the fight.</h1>',
  '<h1><span class="companion-desktop-title">Know the matchup. Win the fight.</span><span class="companion-mobile-title">MCOC fight planner</span></h1>')
  .replace(/(<div class="twitch-trouble-grid">)([\s\S]*?)(<\/div>)/,(_,start,cards,end)=>
   start+cards.replace(/<article class="panel"><h3>([^<]+)<\/h3>([\s\S]*?)<\/article>/g,(_,title,copy)=>disclosure(title,copy))+end);
 }
 return html.replace(/<section class="panel search-landing-guidance">[\s\S]*?<\/section>/g,section=>
  section.includes('class="companion-detail"')?section:section.replace(/(<\/h2><p>(?:(?!<\/p>)[\s\S])*<\/p>)(<p>[\s\S]*)(<\/section>)/,
   (_,intro,copy,end)=>intro+disclosure('More guidance',copy)+end));
}
