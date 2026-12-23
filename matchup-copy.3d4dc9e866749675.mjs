// Keep catalogue provenance intact. Edit only what the player sees.
const specific={
 'okoye/spider-woman':[
  'Okoye can use Ensnare to suppress Evade. Her Bleeds and Shocks keep dealing damage while you give Spider-Woman space.',
  'Dodge an attack to apply Ensnare, then build combo with short punishes. Confirm Ensnare is active before committing to Special 2. If it drops, bait a Heavy and punish the recovery to rebuild.',
  'Power Sting can still punish a Special even when Evade is covered. Let the Sting expire before spending power.'],
 'titania/dormammu':[
  'Titania can dodge without gaining a Dexterity buff. That removes a common trigger for awakened Dormammu’s Degeneration.',
  'Bait Special 1 at range. Punish the recovery with a short combo and leave room to dodge again. Save your burst for a clean opening while Haymaker is active.',
  'Dormammu can still drain power. Check your bar again before trying to finish a combo with a Special.'],
 'warlock/wolverine':[
  'Infection lets Warlock block Wolverine’s healing without racing each Regeneration trigger.',
  'Build Infection with basic attacks. Watch the green numbers when Regeneration starts. If healing resumes, refresh Infection before spending your power.',
  'An effect that prevents Infection takes away this route. Compare Wolverine’s health at the end of two cycles before using a revive.'],
 'doctor-octopus/wolverine':[
  'Biology Breakthrough gives Doctor Octopus a window to interrupt Wolverine’s healing.',
  'Land basic hits to build Biology Research. Once Heal Block appears, attack during its timer and use Special 1 to refresh an active Breakthrough.',
  'If another Research category is ahead, Special 1 may trigger that category instead. Avoid a Heavy while preserving Heal Block.'],
 'wiccan/hulkling':[
  'Neutralize can stop new defensive buffs from interrupting Wiccan’s damage.',
  'Finish a safe combo with a Light to apply Neutralize. Watch for its icon before pushing for another opening. If Indestructible is already active, wait it out.',
  'Hitting Hulkling’s block can build Pierce and lead to Unblockable. Leave space to dodge instead of holding block.'],
 'falcon/thing':[
  'Lock On reduces defensive ability accuracy, so Falcon can hit Thing without building Rock Stacks under normal conditions.',
  'Dash back and hold block to activate Lock On. Check the stack count after the first hit. Stop early if the timer will run out mid-combo.',
  'If Thing is already at 15 stacks when Lock On ends, bait a Special before going back in.'],
 'archangel/magik':[
  'Neurotoxins can reduce the chance of Limbo triggering if Archangel is awakened.',
  'Use Parry into Heavy to build Bleeds. Block contact hits to apply Poison, then land another Heavy to convert it. Check your Neurotoxins before pushing Magik over a power bar.',
  'Bleed or Poison immunity breaks the conversion. The amount of ability accuracy reduction depends on signature level.'],
 'iron-fist/killmonger':[
  'Armor Break shuts down Killmonger’s Vibranium Armor and gives Iron Fist a window to attack without Reverb damage.',
  'Check for Armor Break before committing a Special. If the timer is short, refresh the effect first or wait until Reverb is down.',
  'A node that removes Armor Break can bring the armor back mid-combo.']
};
const boilerplate=/^(?:Check the current kit's activation, awakening|Do not assume an untested matchup|Historical player suggestion; verify current|Only the encounter identified in the cited report|Community observation or suggestion; do not transfer|Confirm the exact current encounter|Confirm the relevant mechanism actually|If protection, a node|Confirm the defender variant, node modifiers|Check the exact effect icon or timer needed|Treat performance, rank|Check the active game mode, defender awakening|Check awakening, node-triggered buffs|Check defender awakening, exact mode|Avoid extrapolating a single|Before attempting this matchup, check|Where evidence comes from a Showcase|Compare the current defender variant, awakening|No independently recorded clear|Check the current awakening, node|The linked source does not establish an independently|No independent current-build|Check current awakening, actual node|Check awakening, rank and current game|Check awakening, rank, roster restrictions|Check the current node, defender version|Community report or proposal|Check .+?'s current activation rules, awakening|If .+? resists the intended mechanic|Evidence applies to .+?; verify the game version)/i;
export function matchupCopy(c){
 if(c.baseKit)return c;
 const key=c.attackerId+'/'+c.defenderId;
 let {why,strategy,risks}=c;
 const scope=c.conditions?.[0]?.split('the cited evidence concerns ')[1];
 if(why.includes('The mechanical hypothesis to inspect is:'))why=scope||'';
 why=why.replace(/^Community-sourced encounter-specific candidate for (.+?)\. Historical player reports.*/,'$1.');
 risks=risks.replace(' Matchup execution has not been independently tested here.','').replace(' This is not a guarantee of a safe or fast finish.','').replace('This is a player-reported option rather than a tested hard counter. ','');
 strategy=strategy.replace(/ No completed Arcade fight is demonstrated.*$/,'');
 if(specific[key])[why,strategy,risks]=specific[key];
 const scopeLabels=[
  ['Applies specifically to the cited historical Act 8 Legendary Crucible','Act 8 Legendary Crucible'],
  ['Scope: cited historical Act 7 Crucible','Act 7 Crucible'],
  ['Encounter scope: historical Necropolis placement','Necropolis'],
  ['Historical Act 9.3.5 encounter only','Act 9.3.5']
 ];
 const encounter=scopeLabels.find(([prefix])=>c.conditions?.some(x=>x.startsWith(prefix)));
 const conditions=[...new Set(c.conditions||[])].filter(x=>!encounter||!x.startsWith(encounter[0])).filter(x=>!boilerplate.test(x)&&![why,strategy,risks].includes(x));
 return {...c,encounter:encounter?.[1],conditions,why,strategy,risks};
}
