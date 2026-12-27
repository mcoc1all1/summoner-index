// One family of 24px pictograms. Labels stay in the document for screen readers.
const effects=[
 [/^(bleed|rupture|life steal)$/i,'rose','M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0c0-5-4-8-7-13ZM9 15q0 3 3 3'],
 [/^(poison|neurotoxin|petrify)$/i,'mint','M8 3h8M10 3v6L3 19q0 2 2 2h14q2 0 2-2L14 9V3M7 14h10m-5 3h1'],
 [/^(incinerate|nova flame|power burn)$/i,'orange','M10 2q1 6-3 9L6 8C0 17 9 23 12 21c9 0 11-10 5-14q0 4-2 5 1-6-5-10ZM10 20q-1-3 2-6 4 5 1 7'],
 [/shock|aftershock|energy vulnerability/i,'gold','M14 2 4 14h7l-1 8 10-12h-7Z'],
 [/cold|frost/i,'ice','M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l3-1-1-3m14 8-3 1 1 3'],
 [/armor break|armor shatter|crush|fragility|armor penetration/i,'orange','M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM14 3l-5 8 6 1-4 9'],
 [/heal block/i,'rose','M12 21 3 12C-1 5 7 1 12 7c5-6 13-2 9 5ZM4 20 20 4'],
 [/regen|healing/i,'mint','M12 21 3 12C-1 5 7 1 12 7c5-6 13-2 9 5ZM12 9v7m-3-4h6'],
 [/power (drain|control|steal)|wither|suppression/i,'ice','M3 5h16v11H3ZM21 9v3M7 9v3m5 2v8m-3-3 3 3 3-3'],
 [/unblockable/i,'rose','M9 4 3 7v6l5 6m7-15 6 3v6l-5 6M2 20 22 4M6 4l4 5m4 6 4 5'],
 [/unstoppable|fury|rage/i,'orange','M3 11V7h4V4h4V3h4v2h4v7l-3 8H8l-5-6ZM7 7v5m4-8v7m4-6v6M4 13h8l2 4'],
 [/evade|miss|phas|reversed controls/i,'ice','M2 7h7M4 12h6M2 17h7M12 5l7 7-7 7m5-14 6 7-6 7'],
 [/lock|fate seal/i,'gold','M5 10h14v11H5ZM8 10V6a4 4 0 0 1 8 0v4m-4 4v3'],
 [/armor up|shield|resistance|immunity|perfect block/i,'ice','M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM12 7v9m-4-5h8'],
 [/accuracy|precision|vigilance|true strike/i,'gold','M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6M11 12h2'],
 [/stun|stagger|concussion|fatigue|disorient/i,'gold','M12 2l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1ZM5 14C-5 21 29 21 19 14'],
 [/nullify|neutralize|purify|cleanse|removal/i,'mint','M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M5 19 19 5'],
 [/power gain|prowess|aptitude|buff/i,'mint','M4 12l8-8 8 8M4 20l8-8 8 8'],
 [/slow|exhaustion|decelerate/i,'ice','M4 5h16M6 5l6 7 6-7M6 19l6-7 6 7M4 19h16']
];
export function effect(node,label,protectedEffect=false){
 if(!node||node.querySelector('.effect'))return;
 const hit=effects.find(([pattern])=>pattern.test(label.trim()));
 if(!hit&&!protectedEffect)return;
 const [,tone,path]=hit||[null,'ice','M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM8 12l3 3 5-6'];
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('class','effect '+tone+(protectedEffect?' guarded':''));
 const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',path);
 svg.append(line);node.prepend(svg);
}
export function showEffects(root){
 for(const el of root.querySelectorAll('.chip,.protection-card-head strong')){
  const heading=el.closest('.chips')?.previousElementSibling;
  effect(el,el.textContent,!!el.closest('.protection-card')||heading?.textContent.trim()==='Immunities');
 }
 for(const row of root.querySelectorAll('#compare-table tbody tr')){
  const label=row.querySelector('th')?.textContent||'';
  if(!/^(Utility|Always-active protections|Reviewed conditional protections)/.test(label))continue;
  for(const cell of row.querySelectorAll('td')){
   if(cell.children.length||/^(None|Unknown)/.test(cell.textContent))continue;
   const items=cell.textContent.split(', ').map(name=>{
    const span=document.createElement('span');span.className='utility-item';span.textContent=name;
    effect(span,name,!label.startsWith('Utility'));return span;
   });
   cell.replaceChildren(...items);
  }
 }
}
