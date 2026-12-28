// Derive both lookup modes from the same validated records as Counter Finder.
export function homePage(html,roster,opponents,named){
 const champions=new Set(roster.map(c=>c.id));
 const records=opponents.map(c=>[c.id,c.name,champions.has(c.id)?c.class:'Boss',named.has(c.id)]);
 const data=JSON.stringify(records).replaceAll('<','\\u003c');
 const main=`<main id="main" class="launchpad" tabindex="-1">
<section class="finder-lead" aria-labelledby="start-title">
<div class="lookup">
<span class="overline">Marvel Contest of Champions</span>
<h1 id="start-title">Know the matchup.<br>Win the fight.</h1>
<form role="search" action="/search/" aria-label="Fight planner" autocomplete="off">
<div class="lookup-modes" role="group" aria-label="Search mode" hidden>
<button type="button" aria-pressed="true" data-icon="swords">Find counters</button>
<button type="button" aria-pressed="false" data-icon="helmet">Champion guides</button>
</div>
<div class="lookup-box"><input id="fight-query" type="search" name="q" aria-label="Search champions and bosses" placeholder="Who are you fighting?" enterkeyhint="search" maxlength="100" required>
<button type="submit" aria-label="Search" data-icon="search">Search</button></div>
<div id="fight-options" role="listbox" aria-label="Matches" hidden></div>
<span id="fight-message" role="status"></span>
</form>
<noscript><a href="/counters/">Counter Finder</a> · <a href="/champions/">Champion directory</a></noscript>
</div>
</section>
<nav class="quick-tools" aria-label="Planning tools">
<a href="/roster/" data-icon="shield">My roster</a>
<a href="/compare/" data-icon="swap">Compare</a>
<a href="/champions/?browse=immunity" data-icon="bolt">Immunities</a>
<a href="/guides/" data-icon="book">Guides</a>
</nav>
<nav class="season-strip" aria-label="Seasonal links"><a href="/tools/banquet-2026/" data-icon="gem">Banquet Calculator</a><a href="/events/" data-icon="calendar">Events &amp; News</a></nav>
<a class="awards-promo" href="/awards/2026/"><span class="awards-promo-copy"><strong>MCOC Champion Awards 2026</strong><small>10 awards · 31 nominees · You decide the winners</small></span><span class="awards-promo-action">Vote now →</span></a>
<a class="strategy-link" id="strategy-guide" href="/guides/choosing-counters/">
<div><span class="overline">Fight strategy · MCOC 1ALL1</span><h2>Missing the recommended counter?</h2>
<p>Learn when to switch champions and when to change your timing against Dormammu, Killmonger, Void and Magik.</p></div><span class="strategy-action">Read guide</span></a>
<script type="application/json" id="fight-index">${data}</script>
</main>`;
 if(!html.includes('id="all-search"'))html=html.replace('</nav><div class="sidebar-bottom">','<a id="all-search" href="/search/"><i aria-hidden="true">⌕</i>Search all</a></nav><div class="sidebar-bottom">');
 return html.replace(/<main[\s\S]*?<\/main>/,()=>main);
}
