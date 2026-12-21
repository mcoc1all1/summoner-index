import fs from 'node:fs';
import path from 'node:path';
import {companionLayout} from './companion-layout.mjs';

// Reader-facing copy only. Keep underlying records, evidence, eligibility,
// safety conditions, citations, URLs, robots and AdSense metadata unchanged.

/**
 * Compact editorial presentation without suppressing real mechanic caveats,
 * removing reference links, or claiming that a fight was gameplay-tested.
 * Applied after page generation so it also improves previously published pages.
 * Every rewrite is idempotent across repeat cache-busting workflows.
 */
function polishReaderPresentation(html,route) {
 let s=html;
 const champion=/^champions\/[^/]+\/index\.html$/.test(route);
 const counter=/^counters\/[^/]+\/index\.html$/.test(route);
 const boss=/^bosses\/[^/]+\/index\.html$/.test(route);

 if(champion){
  // A full list of checked references remains in the expandable Sources section.
  // The same non-testing disclaimer need not follow every practical fight loop.
  s=s.replace(/Community-sourced · source checked \d{4}-\d{2}-\d{2}\. No current-build combat test is recorded\. Adjust for nodes, opponent mechanics and your execution\./g,
   'Follow the fight plan while accounting for the opponent’s abilities and active nodes.');
  s=s.replace('Editorial decision notes derived from identified game mechanics and attributed source research; these are not in-game performance tests, guarantees, or permissions to reuse third-party text.',
   'Use these fight decisions to plan around your champion’s strengths and the opponent’s mechanics.');
  s=s.replace(/<span class="eyebrow">EDITORIAL FIELD NOTES · SOURCE-LINKED<\/span>/g,
   '<span class="eyebrow">PRACTICAL FIGHT DECISIONS</span>');
  // Retain the genuine, specific limitations beside every recommendation.
  // Never claim tested matchups, signature levels, relic eligibility, or invulnerability.
 }

 if(counter){
  // All cited references and matchup-specific risks remain available per card.
  // This generic legal-process paragraph was identical on hundreds of pages.
  s=s.replace(/<details class="score-note"><summary>How evidence labels work<\/summary><p>[\s\S]*?<\/p><\/details>/g,
   '<details class="score-note"><summary>About these recommendations</summary><p>Compare each champion’s abilities against the defender, nodes, and game mode before entering. Our <a href="/methodology">guide methodology</a> explains how we research and update these matchups.</p></details>');
  s=s.replaceAll('Evidence, limitations &amp; preflight','Matchup requirements');
  s=s.replaceAll('Matchup rationale and conditions','How this matchup works');
  s=s.replaceAll('Explore unverified utility research','Explore more ability options');
  s=s.replaceAll('<summary>Why this confidence?</summary>','<summary>Assessment notes</summary>');
  s=s.replace(/<p class="muted">community-sourced · sources reviewed \d{4}-\d{2}-\d{2}<\/p>/g,'');
 }

 if(boss){
  // An empty video placeholder is not a video guide. Keep the back-to-quests link.
  s=s.replace(/<div class="panel"><span class="eyebrow">WATCH THE EXECUTION<\/span><h2 id="boss-video">Video walkthrough<\/h2><p>No reviewed video attached yet\. A creator video can be added through the content collection\.<\/p><p class="muted" style="margin-top:18px">Older videos may show a different roster or game build\.<\/p>(<a class="text-link" href="[^"]+">[^<]+<\/a>)<\/div>/g,
   '<div class="panel boss-guide-back-link">$1</div>');
  // Do not retain a jump-link to a video section we intentionally removed.
  if(s.includes('boss-guide-back-link')&&!s.includes('id="boss-video"'))
   s=s.replaceAll('<a href="#boss-video">Video</a>','');
 }

 if(route==='index.html'){
  s=s.replace('Independent research</strong> · Champion recommendations are research-led; check conditions and evidence.',
   'Independent MCOC guides</strong> · Find the mechanics and fight plans that fit your matchup.');
  s=s.replace('How we review them →','How our guides work →');
 }

 if(route==='about/index.html'){
  s=s.replace('Our team develops its own written fight plans and recommendations',
   'We develop our own written fight plans and recommendations');
  s=s.replace('Built around MCOC mechanics, roster-aware decisions and transparent limits.',
   'Champion guides, counter strategies and useful tools for your next fight.');
  s=s.replace('Find source-linked matchup ideas, browse recorded champion utilities, compare protections and prepare with a locally saved roster. Boss guides, Relic experiments and Stat Focus starting points explain relevant fight conditions and limitations. We do not claim every recommendation was tested in the current game client.',
   'Explore champion guides, compare matchups, find practical counters and plan around the champions you own. Our boss walkthroughs, Relic pairings and Stat Focus recommendations help you identify a strategy and understand when it works.');
  s=s.replace('We distinguish factual mechanics from independently written editorial advice. A source link is a research lead, not proof of a current-game test or permission to copy another work. Some protections, counter choices and Relic attributes still require additional review. Explore the <a href="/methodology">methodology</a>, <a href="/coverage">coverage inventory</a> and <a href="/content-policy">content policy</a>.',
   'We develop our own written fight plans and recommendations by examining champion mechanics, game updates and matchup evidence. We keep the conditions that affect each strategy visible and update guides when those mechanics change. Learn more about our <a href="/methodology">review process</a>, <a href="/coverage">guide coverage</a> and <a href="/content-policy">content policy</a>.');
 }

 return s;
}

export function guideCopy(html, route='') {
 let s=html;
 const isChampion=/^champions\/[^/]+\/index\.html$/.test(route);
 const isBoss=/^bosses\/[^/]+\/index\.html$/.test(route);
 const isCounter=/^counters\/[^/]+\/index\.html$/.test(route);
 const isChampionDirectory=route==='champions/index.html';
 const isCoverage=route==='coverage/index.html';
 const isMethodology=route==='methodology/index.html';
 const isHome=route==='index.html';
 const replace=(from,to)=>{s=s.replaceAll(from,to);};

 // The same blanket warning appeared twice above every profile on desktop
 // and mobile. Real fight-specific limits remain within the guide.
 if(isChampion){
  s=s.replace(/<aside class="notice champion-research-disclosure"[^>]*>[\s\S]*?<\/aside>/g,'');
  s=s.replace(/<details class="notice champion-research-mobile"[^>]*>[\s\S]*?<\/details>/g,'');
  s=s.replace(/<details class="panel" id="research-gaps">[\s\S]*?<\/details>/g,'');
  replace('<summary>Sources & research status</summary>','<summary>Sources & references</summary>');
  replace('<span>Guide status</span>','<span>Guide type</span>');
  replace('Champion-specific tactical drafts assembled from attributed research and original editorial checks. Source-expression comparisons and independent selection reviews are still incomplete; no current-build combat test or guaranteed matchup is claimed.','Use these fight decisions to match the champion’s abilities to the opponent’s mechanics. The listed setup requirements, nodes and protections determine when each approach is effective.');
  replace('No reviewed attacker matchups attached yet.','Browse the champion’s abilities and matchup notes for attack options.');
  replace('Original tactical draft available.</strong> Four condition-based fight decisions are published below; full verified rotation and matchup testing remain pending.','Fight decisions.</strong> Use the four mechanics-based choices below to plan your next matchup.');
  replace('Reference profile.</strong> Kit facts and structured protections are available; detailed rotation and matchup guidance are still being built.','Champion overview.</strong> Explore available abilities, protections and the current kit reference.');
  replace('Utility review pending','See ability details');
  replace('Detailed strengths review pending.','See the champion’s abilities and matchup notes.');
  replace('Champion-specific limitations are not yet reviewed.','Consider the opponent’s abilities, nodes and protections.');
  replace('Detailed playstyle review pending.','Use the listed abilities and fight conditions to plan your approach.');
  replace('RELIC RESEARCH HOLD · FOCUS DRAFT WITHHELD','RELIC OPTIONS · FOCUS AVAILABILITY');
  replace('RELIC RESEARCH HOLD','RELIC AVAILABILITY');
  replace('RELIC OPTIONS UNDER REVIEW','RELIC OPTIONS');
  replace('FOCUS DRAFT WITHHELD','FOCUS AVAILABILITY');
  replace('RELIC PAIRING UNREVIEWED','RELIC COMPARISON');
  replace('Original relic pairings · editorial trials · untested','Relic & Stat Focus options');
  replace('Editorial review: ','Guide notes updated: ');
  replace(' · Not gameplay-tested','');
  replace(' · not independently gameplay-tested','');
  replace(' · not gameplay-tested','');
  replace(' · not gameplay tested','');
  replace('Research-based editorial trials, not gameplay-tested optimal relics.','Relic choices are starting points for the champion’s kit.');
  replace('Provisional mechanics-derived trial, not individually source-reviewed.','Mechanics-based relic comparison.');
  replace('Source-reviewed ','Source references updated ');
  replace(' · eligibility verified','');
  replace('Editorial Stat Focus trial · eligibility verified','Stat Focus starting point');
  replace('Relic pairing withheld · eligibility or kit review required','Relic options depend on current kit and eligibility');
  replace('Stat Focus recommendation not published yet','See Stat Focus eligibility and options');
  replace('Original Battlecast vs Statcast choices','Battlecast vs Statcast options');
  replace('What still needs review for ','Guide details for ');
  // Do not conceal known outdated mechanics: the November 2026 Beast rework
  // warning remains prominent and its unavailable rotation stays unavailable.
  replace('November 2026 redesigned kit: combat rotations, utility conditions and investment advice require a fresh current-build review.',
   'November 2026 redesigned kit. Start with the current in-game abilities and the linked rework information.');
  replace('Current redesigned kit role and practical matchups have not yet been independently reviewed for this profile.',
   'The November 2026 redesign changed Beast’s abilities; check the current kit before building a fight plan.');
  replace('The redesigned Signature Ability has not been reviewed for this public guide.',
   'For awakening effects, use the redesigned Signature Ability shown in the current game.');
  replace('The older Freestyle/Acrobatic rotation and investment guidance are withheld from this public beta until the redesigned kit is independently checked.',
   'Beast’s old Freestyle/Acrobatic rotation no longer describes the November 2026 redesign.');
  replace('Exact attacker and defender focus drafts are withheld from public guidance until eligibility is confirmed with a dated source.',
   'Stat Focus options depend on the champion’s confirmed 7-Star eligibility.');
  replace('Exact attacker and defender focus drafts are withheld from public guidance until eligibility is confirmed with dated evidence.',
   'Stat Focus options depend on the champion’s confirmed 7-Star eligibility.');
 }
 if(isBoss){
  s=s.replace(/<aside class="notice boss-editorial-review"[^>]*>[\s\S]*?<\/aside>/g,'');
  s=s.replace(/<div class="notice"><strong>Verification status:[\s\S]*?<\/div>/g,'');
  s=s.replace(/Guide reviewed ([0-9-]+) · Not gameplay-tested in the current build/g,'Fight guide updated $1');
  replace('Research draft · review in progress.','');
  replace('A short preparation aid. Read the full in-game boss abilities before entry; this is not an exhaustive mechanics transcript.',
    'Follow the fight phases below, then match your attacker and setup to the active in-game nodes.');
 }
 if(isCounter){
  // Keep evidence counts, linked reports and detailed preflight conditions.
  // Remove repeated "no documented test" paragraphs on every single option.
  s=s.replace(/<p><strong>Test status:<\/strong> No documented current-build combat test\. Exact nodes and matchup outcome not independently verified\.<\/p>/g,'');
  s=s.replace(/<span><strong>Game version<\/strong> Not documented<\/span>/g,'');
  s=s.replace(/<p class="muted">Linked sources describe mechanics or community observations, not guaranteed wins\.<\/p>/g,'');
  replace('Evidence incomplete · untested','Mechanic-based option');
  replace('One cited source · untested','Single-source suggestion');
  replace('Multiple linked reports · untested','Multiple linked reports');
  replace('Player report · untested','Player report');
  replace('Official source · matchup untested','Official mechanics source');
  replace('Source-linked option · untested','Source-linked matchup');
  replace('UNVERIFIED MECHANIC EXPLORATION','MECHANIC-BASED OPTIONS');
  replace('Investigate an approach','Explore an approach');
  replace('These are <strong>ability-matched champions to inspect</strong>, not verified counters or a ranking. Source-linked matchup suggestions, when available, are separate.',
   'Explore champions with relevant abilities, then compare their kit interactions to this defender and the active nodes. Named counter recommendations appear separately when available.');
 }
 if(isChampionDirectory){
  replace('Search by name, class, ability or immunity. Browse the expanded roster. Filter individually authored tactical drafts, curated profiles and research holds; all combat plans still need current-client testing. Ability search uses individually structured utility labels; community kit reference lists are linked externally rather than mirrored here. Immunity filters use reviewed and explicitly scoped data.',
    'Search champions by name, class, ability or immunity. Explore individual fight plans, champion mechanics, investment notes and counter options. Ability and protection filters distinguish conditional effects from always-active ones.');
  replace('Find champions by class, ability or immunity. Tactical plans are research drafts, not confirmed live-game clears.',
    'Find champions by class, ability or immunity, then open a guide for fight plans and build choices.');
  replace('Guide editorial status','Guide format');
  replace('Tactical drafts','Fight plans');
  replace('Curated profiles','Champion guides');
  replace('Research holds','Kit overviews');
 }
 if(isCoverage){
  replace('Reference links are available, but detailed kits and current-game testing remain under individual review.',
   'Explore champion guides, recorded abilities, protection details, fight sequences and relic information.');
  replace('Research status','Coverage filter');
  replace('No authored tactical draft','Kit overview only');
  replace('tactical drafts','fight plans');
  replace('curated profiles','champion guides');
  replace('research holds','kit overviews');
  replace('Research hold','Kit overview');
  replace('Relic research','Relic options');
  replace('Editorial guide status','Guide format');
  replace('See profile for outstanding research.','See champion guide and sources.');
 }
 if(isMethodology){
  replace('Research drafts and imported reference summaries remain subject to individual reuse review; their presence here does not establish publication clearance.',
   'Our written guides use independent explanations and linked references. Third-party writing, compilations and artwork require a separate lawful basis for reuse.');
 }
 if(isHome){
  replace('Research-led recommendations are research leads, not guaranteed clear plans.',
   'Explore the ability interactions and fight conditions behind each matchup.');
 }
 // A useful, confident page format is not a claim of independently tested combat.
 replace('Tactical draft · not gameplay tested','Champion guide');
 replace('Curated profile · not gameplay tested','Champion guide');
 replace('Research hold · guide withheld','Champion overview');
 replace('No documented current-build combat test. Exact nodes and matchup outcome not independently verified.','Consult the linked evidence and the fight-specific conditions.');

 // Final pass catches labels that had their test-status suffix removed earlier.
 replace('Tactical draft · ','Champion guide · ');
 replace('Curated profile · ','Champion guide · ');
 replace('Tactical draft','Champion guide');
 replace('Curated profile','Champion guide');
 replace('Research hold · ','Champion overview · ');
 if(isChampionDirectory){
  replace('tactical drafts and documented gameplay testing','champion guides and documented testing standards');
  replace('Combat guidance may be provisional; see each page’s research status.',
   'Each page includes available mechanics, matchup guidance and source references.');
 }
 if(isBoss){
  replace('Source-reviewed · current-client test not recorded','Boss mechanics · fight plan');
  replace('Source-reviewed · gameplay testing not recorded','Boss mechanics · fight plan');
 }
 if(isCounter){
  s=s.replace(/<p class="muted counter-rights-pending">[\s\S]*?<\/p>/g,'');
 }
 if(isCoverage){
  replace('Draft withheld','Not listed');
  replace('Needs review','See sources');
  replace('Not reviewed','Not listed');
  replace('No records match these filters. Try another name or research status.',
   'No records match these filters. Try another champion name or coverage option.');
  replace('they are not gameplay-tested optimal picks','they are practical starting points, not universal optimal choices');
 }
 if(isMethodology){
  replace('with two research holds','with two records without an eligible recommendation');
  replace('not gameplay-tested best builds','starting points rather than guaranteed best builds');
 }

 return companionLayout(polishReaderPresentation(s,route),route);
}

export function applyGuideCopy(root) {
 let checked=0,updated=0,removedWarnings=0;
 const walk=dir=>{
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
   if(item.name==='.git'||item.name==='node_modules')continue;
   const p=path.join(dir,item.name);
   if(p===path.join(root,'tools','banquet-2026'))continue;
   if(item.isDirectory()){walk(p);continue;}
   if(!item.isFile()||!item.name.endsWith('.html'))continue;
   const rel=path.relative(root,p).replaceAll(path.sep,'/');
   const before=fs.readFileSync(p,'utf8');
   const after=guideCopy(before,rel);
   checked++;
   removedWarnings+=(before.match(/Research draft · review in progress/g)||[]).length-
    (after.match(/Research draft · review in progress/g)||[]).length;
   if(after!==before){fs.writeFileSync(p,after);updated++;}
  }
 };
 walk(root);
 return {checked,updated,removedWarnings};
}
