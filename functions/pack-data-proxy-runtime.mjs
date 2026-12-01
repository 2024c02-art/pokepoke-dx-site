const ORIGINAL_FETCH_SHARD = "      async fetchShard(setCode, kind) {\n        const code=String(setCode||'').toLowerCase();\n        const filename=kind==='collection' ? `${code}.collection.min.json` : `${code}.gameplay.min.json`;\n        const url=`https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/${code}/${filename}`;\n        const response=await fetch(url,{cache:'force-cache'}); if(!response.ok) throw new Error(`HTTP ${response.status} ${filename}`);\n        return response.json();\n      },";
const REPLACEMENT_FETCH_SHARD = "      async fetchShard(setCode, kind) {\n        const code=String(setCode||'').toLowerCase();\n        const filename=kind==='collection'?code+'.collection.min.json':code+'.gameplay.min.json';\n        const pagesUrl='/api/card-data/'+encodeURIComponent(code)+'/'+encodeURIComponent(kind);\n        const urls=[\n          {url:pagesUrl,cache:'force-cache'},\n          {url:pagesUrl,cache:'no-store'},\n          {url:'https://cdn.jsdelivr.net/gh/PocketDecks/pokemon-tcg-pocket-cards@main/data/v5/'+code+'/'+filename,cache:'no-store'},\n          {url:'https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/'+code+'/'+filename,cache:'no-store'},\n        ];\n        const failures=[];\n        for(const request of urls){\n          const url=request.url;\n          try{\n            const sameOrigin=url.charAt(0)==='/';\n            const response=await fetch(url,{cache:request.cache,credentials:sameOrigin?'same-origin':'omit'});\n            if(!response.ok){\n              let detail='';\n              try{const body=await response.json();detail=body?.error||'';}catch(_){}\n              failures.push(url+' HTTP '+response.status+(detail?' ('+detail+')':''));\n              // Keep trying independent mirrors even for structured 4xx responses.\n              // A stale Pages route must not prevent the CDN/raw source from serving this pack.\n              continue;\n            }\n            const data=await response.json();\n            if(!Array.isArray(data)||data.length===0){\n              failures.push(url+' returned an empty or non-array JSON response');\n              continue;\n            }\n            return data;\n          }catch(error){\n            failures.push(url+' '+String(error?.message||error));\n          }\n        }\n        throw new Error('カードデータ取得失敗 '+code+'/'+kind+': '+failures.join(' | '));\n      },";

const ORIGINAL_LOAD_SET_SIGNATURE = "      async loadSet(setCode, wantCollection=false) {";
const REPLACEMENT_LOAD_SET_SIGNATURE = "      async loadSet(setCode, wantCollection=false, loadGameplay=true) {";
const ORIGINAL_LOAD_SET_TASK_KEY = "        const taskKey=`\${code}:\${wantCollection?'both':'gameplay'}`;";
const REPLACEMENT_LOAD_SET_TASK_KEY = "        const taskKey=`\${code}:\${wantCollection?'both':'gameplay'}:\${loadGameplay?'with-gameplay':'collection-only'}`;";
const ORIGINAL_GAMEPLAY_FETCH = "            this.gameplayLoaded.has(code)?Promise.resolve(null):this.fetchShard(code,'gameplay'),";
const REPLACEMENT_GAMEPLAY_FETCH = "            (!loadGameplay || this.gameplayLoaded.has(code))?Promise.resolve(null):this.fetchShard(code,'gameplay'),";
const ORIGINAL_PACK_OPEN_LOAD = "CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true).then(()=>{this.executingOpen=false;this.executeOpen(packId,count);})";
const REPLACEMENT_PACK_OPEN_LOAD = "CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false).then(()=>{this.executingOpen=false;this.executeOpen(packId,count);})";

const ORIGINAL_OPEN_ERROR = "ui.toast('カードデータを読み込めず、開封できませんでした。通信を確認してください')";
const REPLACEMENT_OPEN_ERROR = "ui.toast('カードデータサーバーから取得できず、開封できませんでした。時間をおいて再度お試しください')";

function replaceExactlyOnce(source,needle,replacement,label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchPackDataProxyRuntime(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=html;
  if(!patched.includes(REPLACEMENT_FETCH_SHARD)){
    patched=replaceExactlyOnce(patched,ORIGINAL_FETCH_SHARD,REPLACEMENT_FETCH_SHARD,'supplemental card-data loader');
  }
  if(!patched.includes(REPLACEMENT_OPEN_ERROR)){
    patched=replaceExactlyOnce(patched,ORIGINAL_OPEN_ERROR,REPLACEMENT_OPEN_ERROR,'pack-open upstream error message');
  }

  if(!patched.includes(REPLACEMENT_LOAD_SET_SIGNATURE)){
    patched=replaceExactlyOnce(patched,ORIGINAL_LOAD_SET_SIGNATURE,REPLACEMENT_LOAD_SET_SIGNATURE,'loadSet signature');
  }
  if(!patched.includes(REPLACEMENT_LOAD_SET_TASK_KEY)){
    patched=replaceExactlyOnce(patched,ORIGINAL_LOAD_SET_TASK_KEY,REPLACEMENT_LOAD_SET_TASK_KEY,'loadSet pending key');
  }
  if(!patched.includes(REPLACEMENT_GAMEPLAY_FETCH)){
    patched=replaceExactlyOnce(patched,ORIGINAL_GAMEPLAY_FETCH,REPLACEMENT_GAMEPLAY_FETCH,'optional gameplay shard fetch');
  }
  if(!patched.includes(REPLACEMENT_PACK_OPEN_LOAD)){
    patched=replaceExactlyOnce(patched,ORIGINAL_PACK_OPEN_LOAD,REPLACEMENT_PACK_OPEN_LOAD,'pack opening collection load');
  }
  return patched;
}
