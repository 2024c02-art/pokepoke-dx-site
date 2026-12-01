const ORIGINAL_FETCH_SHARD = "      async fetchShard(setCode, kind) {\n        const code=String(setCode||'').toLowerCase();\n        const filename=kind==='collection' ? `${code}.collection.min.json` : `${code}.gameplay.min.json`;\n        const url=`https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/${code}/${filename}`;\n        const response=await fetch(url,{cache:'force-cache'}); if(!response.ok) throw new Error(`HTTP ${response.status} ${filename}`);\n        return response.json();\n      },";
const REPLACEMENT_FETCH_SHARD = "      async fetchShard(setCode, kind) {\n        const code=String(setCode||'').toLowerCase();\n        const filename=kind==='collection'?code+'.collection.min.json':code+'.gameplay.min.json';\n        const url='/api/card-data/'+encodeURIComponent(code)+'/'+encodeURIComponent(kind);\n        const fetchOnce=async cacheMode=>{\n          const response=await fetch(url,{cache:cacheMode,credentials:'same-origin'});\n          if(!response.ok){\n            let detail='';\n            try{const body=await response.json();detail=body?.error||'';}catch(_){}\n            const error=new Error('カードデータ取得失敗: '+code+'/'+kind+' HTTP '+response.status+(detail?' ('+detail+')':''));\n            error.status=response.status;\n            throw error;\n          }\n          return response;\n        };\n        let response;\n        try{\n          response=await fetchOnce('force-cache');\n        }catch(firstError){\n          if(Number(firstError?.status)>0&&Number(firstError.status)<500)throw firstError;\n          try{\n            response=await fetchOnce('no-store');\n          }catch(secondError){\n            throw new Error('カードデータ取得失敗: '+code+'/'+kind+'。再試行後も取得できませんでした。'+String(secondError?.message||secondError));\n          }\n        }\n        const data=await response.json();\n        if(!Array.isArray(data))throw new Error('カードデータ形式が不正です: '+filename);\n        return data;\n      },";
const ORIGINAL_OPEN_ERROR = "ui.toast('カードデータを読み込めず、開封できませんでした。通信を確認してください')";
const REPLACEMENT_OPEN_ERROR = "ui.toast('カードデータサーバーから取得できず、開封できませんでした。時間をおいて再度お試しください')";

function replaceExactlyOnce(source,needle,replacement,label){
  const count=source.split(needle).length-1;
  if(count!==1)throw new Error('Expected one '+label+' anchor; found '+count+'.');
  return source.replace(needle,replacement);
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
  return patched;
}
