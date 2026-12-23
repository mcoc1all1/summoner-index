import {table,fold,note,h} from './playbooks.mjs';
const common=[
 [['Strength',1],['Greater Strength',1],['Pierce',1],['Lesser Precision',1],['Precision',5],['Lesser Cruelty',1],['Cruelty',5]],
 [['Vitality',1],['Greater Vitality',1],['Salve',3],['Recovery',3],['Block Proficiency',4],['Perfect Block',1],['Stand Your Ground',2],['Willpower',3]],
 [['Limber',1],['Parry',3],['Dexterity',1],['Stupefy',3],['Petrify',3]]
];
const builds={
 general:['Questing','A mixed roster that uses Specials often. No self-inflicted Bleed or Poison.','If you rarely apply Bleed, shift up to four Deep Wounds points to Limber. Keep one in Deep Wounds for Assassin.',[['Glass Cannon',1],['Despair',3],['Deep Wounds',5],['Assassin',4]],[],[['Pacify',2]]],
 battlegrounds:['Battlegrounds','A two-way deck. Limber shortens defensive stuns, while Inequity and Resonate reward debuff coverage.','If the season punishes debuffs, move the Resonate point to Assassin and the Inequity point to Deep Wounds, in that order. Compare health and time across the same three matchups.',[['Glass Cannon',1],['Despair',3],['Deep Wounds',1],['Assassin',3]],[['Inequity',1],['Resonate',1]],[['Limber',4],['Pacify',1]]],
 recoil:['Recoil','For quick fights with attackers who manage both opening debuffs. Test a short path before committing to a long quest.','Compare your health before and after two Special 1 or 2 activations. Bleed and Poison immunity do not protect against Recoil itself. If the health cost erases the time saved, switch to the general build.',[['Glass Cannon',1],['Recoil',1],['Liquid Courage',3],['Double Edge',3],['Despair',1],['Deep Wounds',1],['Assassin',1]],[['Coagulate',3]],[['Pacify',1]]],
 specialist:['Mystic and Bleed','For a roster with frequent buff removal and reliable Bleed attackers. Mystic Dispersion can change the timing of your Specials.','If you keep overshooting Special 2, move two Mystic Dispersion points into Assassin. If opponents rarely bleed, move four Deep Wounds points into Limber instead.',[['Glass Cannon',1],['Despair',3],['Deep Wounds',5],['Assassin',1]],[],[['Mystic Dispersion',5]]]
};
export function build(slug){
 const [title,why,swap,...bonus]=builds[slug];
 const branches=common.map((base,i)=>{
  const points={};
  for(const [name,n] of [...base,...bonus[i]])points[name]=(points[name]||0)+n;
  const total=Object.values(points).reduce((a,b)=>a+b,0);
  return {title:['Offense','Defense','Proficiencies'][i],total,points};
 });
 if(branches.reduce((s,b)=>s+b.total,0)!==59)throw Error('Bad build '+slug);
 return '<section class="panel gb-build"><span class="eyebrow">Example allocation · 59 points</span><h2>'+title+'</h2><p>'+why+'</p><div class="gb-meter" aria-hidden="true">'+branches.map(b=>'<span style="flex:'+b.total+'"></span>').join('')+'</div><div class="gb-branches">'+branches.map(b=>'<section><h3>'+b.title+' <b>'+b.total+'</b></h3><dl>'+Object.entries(b.points).map(([name,n])=>'<div><dt>'+name+'</dt><dd>'+n+'</dd></div>').join('')+'</dl></section>').join('')+'</div>'+note(swap)+
 fold('Unlock order and smaller budgets','<p>This is a worked budget, assuming the listed masteries are unlocked. Ranks are totals to set, not additional points. Reserve cores and Units for locked nodes first.</p><ol><li>Start with one each in Parry, Limber and Dexterity. Add Stupefy for a longer stun.</li><li>Spend the first 15 Offense points through Precision and Cruelty before opening Despair or Glass Cannon. Deep Wounds leads to Assassin. Glass Cannon leads to Recoil, then Liquid Courage and Double Edge.</li><li>Build 15 points in Defense before Willpower. Take Willpower before Coagulate or Inequity and unlock Inequity before Resonate.</li><li>Spend 11 Proficiency points before Mystic Dispersion. With fewer than 59, cut optional end ranks before prerequisites. With extra points, test one change per run.</li></ol>')+
 '<p><a href="/masteries/">Compare all four builds →</a></p></section>';
}
export const overview='<section class="panel">'+h('Compare 59-point builds',table(['Build','Offense','Defense','Proficiencies'],Object.entries(builds).map(([slug,[name,,, ...bonus]])=>['<a href="/masteries/'+slug+'/">'+name+'</a>',...common.map((base,i)=>[...base,...bonus[i]].reduce((s,x)=>s+x[1],0))])))+'<p>Choose a row for the full allocation, unlock order and flexible points. These examples use a shared budget so you can compare trade-offs.</p></section>';
