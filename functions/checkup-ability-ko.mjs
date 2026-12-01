const ORIGINAL_CHECKUP_KO_REFERENCE =
  "              if(opposingBoard.active.hp<=0)knockedOut.push(owner==='player'?'opp':'player');";
const REPLACEMENT_CHECKUP_KO_REFERENCE =
  "              // resolveKnockoutBatch scans both boards after Checkup damage resolves.";

export function patchCheckupAbilityKnockout(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  if(html.includes(REPLACEMENT_CHECKUP_KO_REFERENCE))return html;
  const first=html.indexOf(ORIGINAL_CHECKUP_KO_REFERENCE);
  const duplicate=first<0?-1:html.indexOf(ORIGINAL_CHECKUP_KO_REFERENCE,first+ORIGINAL_CHECKUP_KO_REFERENCE.length);
  const count=first<0?0:duplicate<0?1:2;
  if(count!==1)throw new Error('Expected one Checkup KO reference; found '+count+'.');
  return html.replace(ORIGINAL_CHECKUP_KO_REFERENCE,REPLACEMENT_CHECKUP_KO_REFERENCE);
}

export { ORIGINAL_CHECKUP_KO_REFERENCE, REPLACEMENT_CHECKUP_KO_REFERENCE };
