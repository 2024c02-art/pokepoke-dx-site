const ALLOWED_SETS = new Set([
  'a1','a1a','a2','a2a','a2b','a3','a3a','a3b','a4','a4a','a4b',
  'b1','b1a','b2','b2a','b2b','b3','b3a','b3b','b4','b4a','b4b',
  'c1','pa','pb','pc'
]);
const ALLOWED_KINDS = new Set(['gameplay','collection']);

function jsonResponse(body,status,headers={}) {
  return new Response(JSON.stringify(body),{
    status,
    headers:{
      'content-type':'application/json; charset=utf-8',
      'x-content-type-options':'nosniff',
      ...headers
    }
  });
}

export async function onRequest(context) {
  if(context.request.method!=='GET'&&context.request.method!=='HEAD'){
    return jsonResponse({error:'method_not_allowed'},405,{allow:'GET, HEAD'});
  }
  const code=String(context.params?.code||'').toLowerCase();
  const kind=String(context.params?.kind||'').toLowerCase();
  if(!ALLOWED_SETS.has(code)||!ALLOWED_KINDS.has(kind)){
    return jsonResponse({error:'invalid_card_data_path'},404,{'cache-control':'no-store'});
  }

  const filename=code+'.'+kind+'.min.json';
  const urls=[
    'https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/'+code+'/'+filename,
    'https://cdn.jsdelivr.net/gh/PocketDecks/pokemon-tcg-pocket-cards@main/data/v5/'+code+'/'+filename
  ];
  const failures=[];
  for(const url of urls){
    try{
      const upstream=await fetch(url,{
        headers:{accept:'application/json'},
        cf:{cacheTtl:3600,cacheEverything:true}
      });
      if(!upstream.ok){
        failures.push('HTTP '+upstream.status+' from '+new URL(url).hostname);
        continue;
      }
      const data=await upstream.json();
      if(!Array.isArray(data)||data.length===0){
        failures.push('empty or invalid JSON array from '+new URL(url).hostname);
        continue;
      }
      return jsonResponse(data,200,{
        'cache-control':'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
        'cdn-cache-control':'public, max-age=3600',
        'vary':'accept-encoding',
        'x-card-data-source':new URL(url).hostname
      });
    }catch(error){
      failures.push(String(error?.message||error));
    }
  }
  return jsonResponse({
    error:'card_data_upstream_unavailable',
    code,
    kind,
    details:failures
  },502,{'cache-control':'no-store','retry-after':'30'});
}
