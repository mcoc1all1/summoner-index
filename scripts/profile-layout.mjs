// Input may already have been published. Always leave record-specific text and links intact.
export function profileLayout(html){
 if(!html.includes('class="profile-head ') || html.includes('data-profile-layout'))return html;
 let s=html.replace('<main id="main"','<main id="main" data-profile-layout')
  .replace('</head>','<link rel="stylesheet" href="/profile-sheet.css"></head>');
 const title=s.match(/<header class="profile-head [\s\S]*?<\/header>/)?.[0];
 if(!title)return html;
 const chips=s.match(/<article class="overview-card profile-overview-primary"><span class="eyebrow">KEY UTILITY<\/span><h2>What stands out<\/h2>(<div class="chips">[^]*?<\/div>)<\/article>/);
 const actions=s.match(/<div class="actions profile-actions">[\s\S]*?<\/div>/)?.[0];
 const strip=s.match(/<div class="profile-decision-strip"[^>]*>(?:<div>[^]*?<\/div>){4}<\/div>/)?.[0];
 const matches=strip?.match(/<span>Matchup options<\/span><strong>([^<]+)<\/strong>/)?.[1];
 const extra=[];
 if(chips){s=s.replace(chips[0],'');extra.push('<div class="kit-icons" role="group" aria-label="Key abilities">'+chips[1]+'</div>')}
 if(actions){
  s=s.replace(actions,'');
  extra.push(actions.replace(/<span class="profile-action-desktop">Counters to [^<]*<\/span>/,'<span class="profile-action-desktop">View counters →</span>').replace(/<span class="profile-action-desktop">Compare [^<]*<\/span>/,'<span class="profile-action-desktop">Compare ⇄</span>'));
 }
 if(matches&&chips&&s.includes('id="matchups"')){
  s=s.replace(strip,'');
  extra.push('<a class="match-count" href="#matchups">'+matches+' ↘</a>');
 }
 s=s.replace(title,()=>title.replace('<small>Champion guide · ','<small>').replace('</header>',()=>extra.join('')+'</header>'));
 s=s.replace('<span class="eyebrow">BEST USE</span><h2>Where the kit helps</h2>','<h2>Strengths</h2>')
  .replace('<span class="eyebrow">WATCH OUT</span><h2>Watch out for</h2>','<h2>Watch out for</h2>')
  .replace(/<article class="overview-card"><span class="eyebrow">INVESTMENT<\/span><h2>Before ranking up<\/h2>(<dl>[\s\S]*?<\/dl>)<\/article>/,'<details class="rank-notes"><summary>Awakening and rank-up advice</summary>$1</details>')
  .replace('<span class="eyebrow">HOW TO PLAY</span><h2>Fight sequence</h2>','<h2>Fight sequence</h2>')
  .replace('<span class="eyebrow">PRACTICAL FIGHT DECISIONS</span><h2>Fight tips</h2>','<h2>Fight tips</h2>')
  .replace('href="#field-notes">Fight decisions','href="#field-notes">Fight tips')
  .replace('<h2>Loadout starting point</h2>','<h2>Relics and Stat Focus</h2>')
  .replace('<span class="eyebrow">RELICS & STAT FOCUS</span><h2>Relics and Stat Focus','<h2>Relics and Stat Focus')
  .replace(/(<section class="panel" id="loadout">)(<p class="loadout-feedback-link">.*?<\/p>)([\s\S]*?<details class="loadout[^>]*><summary>[^<]*<\/summary>)/,'$1$3$2');
 // Remove an exact second copy of the sequence, keeping the kit reference and anchor.
 const sequence=s.match(/id="play-plan">[\s\S]*?<ol class="steps">([\s\S]*?)<\/ol>/)?.[1];
 if(sequence){
  const plain=x=>x.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  s=s.replace(/<section class="panel" id="mechanics"><span class="eyebrow">KIT SNAPSHOT<\/span><h2>How the kit is built<\/h2><h3>Playstyle<\/h3><p>([^<]+)<\/p>(<a class="text-link full-kit-link"[^>]+>[^<]+<\/a>)<\/section>/,(all,copy,link)=>plain(sequence)===plain(copy)?'<div id="mechanics" class="kit-reference">'+link+'</div>':all);
 }
 return s;
}
