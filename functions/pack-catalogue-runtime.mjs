const ORIGINAL_COLLECTION_LOAD_ALL = \`      async loadAllCollection(){
        const codes=this.sourceCodes.filter(c=>!this.collectionLoaded.has(c));
        for(let i=0;i<3;i++){} // keep set loading throttled below
        for(let i=0;i<codes.length;i+=3) await Promise.all(codes.slice(i,i+3).map(code=>this.loadSet(code,true)));
      }\`;

const REPLACEMENT_COLLECTION_LOAD_ALL = \`      async loadAllCollection(){
        const codes=this.sourceCodes.filter(c=>!this.collectionLoaded.has(c));
        for(let i=0;i<codes.length;i+=3) await Promise.all(codes.slice(i,i+3).map(code=>this.loadSet(code,true,false)));
      }\`;

const ORIGINAL_CATALOGUE_LOAD_GUARD = String.raw\`        const missingCodes=neededCodes.filter(code=>!CARD_DATA_SUPPLEMENT.gameplayLoaded.has(code)||!CARD_DATA_SUPPLEMENT.collectionLoaded.has(code));
        if(missingCodes.length){
          const grid=document.getElementById('game-pack-cards-grid');
          if(grid) grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs font-bold text-slate-700\\\">カード詳細・レアリティデータを読み込み中… 初回は少し時間がかかります。</div>';
          const load=showAll?CARD_DATA_SUPPLEMENT.loadAllCollection():CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true);
          load.then(()=>this.openPackCards(packId,showAll,limit,keepScroll)).catch(()=>{if(grid)grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs text-rose-700\\\">補完データを取得できませんでした。ネット接続を確認して再度開いてください。</div>';});
          return;
        }\`;

const REPLACEMENT_CATALOGUE_LOAD_GUARD = String.raw\`        // A catalogue needs print/rarity data, not battle gameplay handlers. Keep those loads independent.
        const missingCodes=neededCodes.filter(code=>!CARD_DATA_SUPPLEMENT.collectionLoaded.has(code));
        if(missingCodes.length){
          const modal=document.getElementById('modal-pack-cards');
          const title=document.getElementById('pack-cards-title');
          const count=document.getElementById('pack-cards-count');
          const grid=document.getElementById('game-pack-cards-grid');
          const requestToken=(this.catalogLoadRequest||0)+1;
          this.catalogLoadRequest=requestToken;
          if(title)title.textContent=showAll?'ゲーム内カード図鑑（収録確認分）':pack.name+' — 収録カード';
          if(count)count.textContent='収録カード・レアリティデータを読み込み中…';
          if(grid)grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs font-bold text-slate-700\\\">収録カード一覧を読み込み中… 画面を閉じずにお待ちください。</div>';
          // Show progress immediately; otherwise the spinner is hidden behind this modal.
          if(modal)modal.classList.remove('hidden');
          const load=showAll?CARD_DATA_SUPPLEMENT.loadAllCollection():CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false);
          load.then(()=>{
            if(this.catalogLoadRequest!==requestToken)return;
            this.openPackCards(packId,showAll,limit,keepScroll);
          }).catch(error=>{
            if(this.catalogLoadRequest!==requestToken)return;
            console.warn('[Pokepoke DX] pack catalogue data lookup failed:',error);
            if(count)count.textContent='収録一覧データの読み込みに失敗しました';
            if(grid)grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs text-rose-700\\\">収録一覧データを取得できませんでした。しばらくしてからもう一度お試しください。</div>';
          });
          return;
        }\`;

const ORIGINAL_CLOSE_CATALOGUE = \`      closePackCards() { document.getElementById('modal-pack-cards').classList.add('hidden'); },\`;
const REPLACEMENT_CLOSE_CATALOGUE = \`      closePackCards() {
        this.catalogLoadRequest=(this.catalogLoadRequest||0)+1;
        document.getElementById('modal-pack-cards').classList.add('hidden');
      },\`;

function replaceExactlyOnce(source, original, replacement, label) {
  if(source.includes(replacement))return source;
  const first=source.indexOf(original);
  const duplicate=first<0?-1:source.indexOf(original,first+original.length);
  const count=first<0?0:duplicate<0?1:2;
  if(count!==1)throw new Error('Expected one '+label+' anchor; found '+count+'.');
  return source.replace(original,replacement);
}

export function patchPackCatalogueRuntime(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=html;
  patched=replaceExactlyOnce(patched,ORIGINAL_COLLECTION_LOAD_ALL,REPLACEMENT_COLLECTION_LOAD_ALL,'collection-only all-pack loader');
  patched=replaceExactlyOnce(patched,ORIGINAL_CATALOGUE_LOAD_GUARD,REPLACEMENT_CATALOGUE_LOAD_GUARD,'catalogue loading guard');
  patched=replaceExactlyOnce(patched,ORIGINAL_CLOSE_CATALOGUE,REPLACEMENT_CLOSE_CATALOGUE,'catalogue close cancellation');
  return patched;
}

export {
  ORIGINAL_COLLECTION_LOAD_ALL,
  REPLACEMENT_COLLECTION_LOAD_ALL,
  ORIGINAL_CATALOGUE_LOAD_GUARD,
  REPLACEMENT_CATALOGUE_LOAD_GUARD,
  ORIGINAL_CLOSE_CATALOGUE,
  REPLACEMENT_CLOSE_CATALOGUE
};
