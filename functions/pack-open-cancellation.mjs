const OPEN_SIGNATURE = "      executeOpen(packId, count) {";
const UPDATED_OPEN_SIGNATURE = "      executeOpen(packId, count, requestToken = null) {";
const OPEN_END = "\n      sortResults(";
const OPEN_GUARD = "        if (this.executingOpen) return;";
const UPDATED_OPEN_GUARD = "        if (this.executingOpen && requestToken === null) return;\n        const activeRequestToken=requestToken===null?(this.openingRequestToken=(Number(this.openingRequestToken)||0)+1):requestToken;\n        if(activeRequestToken!==this.openingRequestToken)return;";
const ORIGINAL_LOAD_CALLBACK = "CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false).then(()=>{this.executingOpen=false;this.executeOpen(packId,count);}).catch(err=>{this.executingOpen=false;console.warn(err);this.resetStage();ui.toast('カードデータサーバーから取得できず、開封できませんでした。時間をおいて再度お試しください');});";
const UPDATED_LOAD_CALLBACK = "CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false).then(()=>{if(activeRequestToken!==this.openingRequestToken)return;this.executingOpen=false;this.executeOpen(packId,count,activeRequestToken);}).catch(err=>{if(activeRequestToken!==this.openingRequestToken)return;this.executingOpen=false;console.warn(err);this.resetStage();ui.toast('カードデータを読み込めず、開封できませんでした：'+String(err?.message||err));});";
const RESET_SIGNATURE = "      resetStage() {";
const RESET_END = "\n      }\n    };";
const RESET_TIMER_LINE = "        this.openingTimer = null;";
const RESET_TOKEN_LINE = "        this.openingTimer = null;\n        this.openingRequestToken=(Number(this.openingRequestToken)||0)+1;";

function replaceExactlyOnce(source,needle,replacement,label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}
function patchMethod(html,startMarker,endMarker,replacements,label){
  const start=html.indexOf(startMarker);
  if(start<0)throw new Error('Could not find '+label+' method.');
  const end=html.indexOf(endMarker,start);
  if(end<0)throw new Error('Could not find end of '+label+' method.');
  let method=html.slice(start,end);
  for(const [needle,replacement,name] of replacements)method=replaceExactlyOnce(method,needle,replacement,label+' '+name);
  return html.slice(0,start)+method+html.slice(end);
}
export function patchPackOpenCancellation(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  const marker='/* pack opening request cancellation v1 */';
  if(html.includes(marker))return html;
  let patched=patchMethod(html,OPEN_SIGNATURE,OPEN_END,[
    [OPEN_SIGNATURE,marker+'\n'+UPDATED_OPEN_SIGNATURE,'executeOpen signature'],
    [OPEN_GUARD,UPDATED_OPEN_GUARD,'request token guard'],
    [ORIGINAL_LOAD_CALLBACK,UPDATED_LOAD_CALLBACK,'stale load callback guard']
  ],'pack opening');
  patched=patchMethod(patched,RESET_SIGNATURE,RESET_END,[
    [RESET_TIMER_LINE,RESET_TOKEN_LINE,'pending request invalidation']
  ],'pack reset');
  return patched;
}
export {OPEN_SIGNATURE,UPDATED_OPEN_SIGNATURE,OPEN_GUARD,UPDATED_OPEN_GUARD,ORIGINAL_LOAD_CALLBACK,UPDATED_LOAD_CALLBACK,RESET_SIGNATURE,RESET_TIMER_LINE,RESET_TOKEN_LINE};
