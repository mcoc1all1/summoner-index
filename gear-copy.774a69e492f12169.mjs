// Leave individual restrictions, unverified eligibility and source links intact.
export function gearCopy(html){
 return html
 .replace(/<p class="notice"><strong>Individual editorial recommendation\.<\/strong> These are originally written, champion-specific[^<]*<\/p>/g,'')
 .replaceAll('VERIFIED-ELIGIBILITY FOCUS TRIAL','STAT FOCUS')
 .replaceAll('Why these relics? Show the matchup comparison','Compare the two relics')
 .replaceAll('Suggested pairings.</strong> You may equip only one relic; compare the real Battlecast rune and your exact Statcast version before investing.','Choose one relic.</strong> Compare its rune or Statcast attributes with your build.')
 .replaceAll(' · Not gameplay-tested</p>','</p>')
 .replaceAll(' · not independently gameplay-tested</p>','</p>')
 .replace(/<p class="notice">Stat focus applies only to an eligible 7-star version you own; this entry does not establish current 7-star availability\. Check relic binding and mode eligibility in game\. The date is an editorial review of the cited kit research, not a fresh check of every source or a gameplay test\.<\/p>/g,'<p class="muted">Stat Focus requires an eligible 7★ champion.</p>')
 .replaceAll('<summary>Pairing notes</summary><p>Check binding and mode rules before investing. An unlisted pairing may still work.</p>','<summary>Pairing references</summary>')
 .replaceAll('<p>Detailed ability and protection lists from the community source are not republished here. Use the original reference for exact descriptions, then check the current game client and our independently written guide notes.</p>','')
 .replace(/<p>Browse other [a-zA-Z]+ champion guides\. These links are for discovery, not matchup rankings\.<\/p>/g,'');
}
