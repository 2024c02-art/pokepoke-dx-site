const ORIGINAL_COLLECTION_LOAD_ALL = "      async loadAllCollection(){\n        const codes=this.sourceCodes.filter(c=>!this.collectionLoaded.has(c));\n        for(let i=0;i<3;i++){} // keep set loading throttled below\n        for(let i=0;i<codes.length;i+=3) await Promise.all(codes.slice(i,i+3).map(code=>this.loadSet(code,true)));\n      }";
const REPLACEMENT_COLLECTION_LOAD_ALL = "      async loadAllCollection(){\n        const codes=this.sourceCodes.filter(c=>!this.collectionLoaded.has(c));\n        for(let i=0;i<codes.length;i+=3) await Promise.all(codes.slice(i,i+3).map(code=>this.loadSet(code,true,false)));\n      }";
const ORIGINAL_CATALOGUE_LOAD_GUARD = "        const missingCodes=neededCodes.filter(code=>!CARD_DATA_SUPPLEMENT.gameplayLoaded.has(code)||!CARD_DATA_SUPPLEMENT.collectionLoaded.has(code));\n        if(missingCodes.length){\n          const grid=document.getElementById('game-pack-cards-grid');\n          if(grid) grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs font-bold text-slate-700\\\">カード詳細・レアリティデータを読み込み中… 初回は少し時間がかかります。</div>';\n          const load=showAll?CARD_DATA_SUPPLEMENT.loadAllCollection():CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true);\n          load.then(()=>this.openPackCards(packId,showAll,limit,keepScroll)).catch(()=>{if(grid)grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs text-rose-700\\\">補完データを取得できませんでした。ネット接続を確認して再度開いてください。</div>';});\n          return;\n        }";
const REPLACEMENT_CATALOGUE_LOAD_GUARD = "        // A catalogue needs print/rarity data, not battle gameplay handlers. Keep those loads independent.\n        const missingCodes=neededCodes.filter(code=>!CARD_DATA_SUPPLEMENT.collectionLoaded.has(code));\n        if(missingCodes.length){\n          const modal=document.getElementById('modal-pack-cards');\n          const title=document.getElementById('pack-cards-title');\n          const count=document.getElementById('pack-cards-count');\n          const grid=document.getElementById('game-pack-cards-grid');\n          const requestToken=(this.catalogLoadRequest||0)+1;\n          this.catalogLoadRequest=requestToken;\n          if(title)title.textContent=showAll?'ゲーム内カード図鑑（収録確認分）':pack.name+' — 収録カード';\n          if(count)count.textContent='収録カード・レアリティデータを読み込み中…';\n          if(grid)grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs font-bold text-slate-700\\\">収録カード一覧を読み込み中… 画面を閉じずにお待ちください。</div>';\n          // Show progress immediately; otherwise the spinner is hidden behind this modal.\n          if(modal)modal.classList.remove('hidden');\n          const load=showAll?CARD_DATA_SUPPLEMENT.loadAllCollection():CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false);\n          load.then(()=>{\n            if(this.catalogLoadRequest!==requestToken)return;\n            this.openPackCards(packId,showAll,limit,keepScroll);\n          }).catch(error=>{\n            if(this.catalogLoadRequest!==requestToken)return;\n            console.warn('[Pokepoke DX] pack catalogue data lookup failed:',error);\n            if(count)count.textContent='収録一覧データの読み込みに失敗しました';\n            if(grid)grid.innerHTML='<div class=\\\"col-span-full p-4 text-center text-xs text-rose-700\\\">収録一覧データを取得できませんでした。しばらくしてからもう一度お試しください。</div>';\n          });\n          return;\n        }";
const ORIGINAL_CLOSE_CATALOGUE = "      closePackCards() { document.getElementById('modal-pack-cards').classList.add('hidden'); },";
const REPLACEMENT_CLOSE_CATALOGUE = "      closePackCards() {\n        this.catalogLoadRequest=(this.catalogLoadRequest||0)+1;\n        document.getElementById('modal-pack-cards').classList.add('hidden');\n      },";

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

export { ORIGINAL_COLLECTION_LOAD_ALL, REPLACEMENT_COLLECTION_LOAD_ALL, ORIGINAL_CATALOGUE_LOAD_GUARD, REPLACEMENT_CATALOGUE_LOAD_GUARD, ORIGINAL_CLOSE_CATALOGUE, REPLACEMENT_CLOSE_CATALOGUE };