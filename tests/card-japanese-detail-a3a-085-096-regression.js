'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const variants=[
['A3A-085','A3A-033','ルガルガンex'],
['A3A-086','A3A-043','アクジキングex'],
['A3A-087','A3A-047','アローラダグトリオex'],
['A3A-088','A3A-006','マッシブーンex']
];
const fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];
for(const [id,baseId,name] of variants){
 const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');
 assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(base.nameJa,name);
 for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' matches base');
 assert.deepEqual(c.abilities,base.abilities,id+' abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');
 assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat symbols match base');
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(c.source,base.source,id+' source description matches base');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
const pokemon=[
['A3A-089','ガーディ',58,70,'炎','たね','水',1,false,[],[{name:'かみつく',damage:20,effect:'',cost:{無:2}}]],
['A3A-090','ウインディ',59,130,'炎','1進化','水',2,false,[],[{name:'ヒートタックル',damage:100,effect:'このポケモンにも20ダメージ。',cost:{炎:2,無:1}}]],
['A3A-091','ケロマツ',656,60,'水','たね','雷',1,false,[],[{name:'はねまわる',damage:10,effect:'',cost:{無:1}}]],
['A3A-092','ゲコガシラ',657,80,'水','1進化','雷',1,false,[],[{name:'みずきり',damage:30,effect:'',cost:{無:1}}]],
['A3A-093','ゲッコウガ',658,120,'水','2進化','雷',1,false,[{name:'みずしゅりけん',effect:'自分の番に1回使える。相手のポケモン1匹に20ダメージ。'}],[{name:'かすみぎり',damage:60,effect:'',cost:{水:1,無:1}}]],
['A3A-094','ルージュラ',124,80,'超','たね','悪',1,false,[],[{name:'サイコキネシス',damage:'30+',effect:'相手のバトルポケモンのエネルギーの数×20ダメージ追加。',cost:{超:1,無:1}}]],
['A3A-095','ポッポ',16,60,'無色','たね','雷',1,false,[],[{name:'かぜおこし',damage:10,effect:'',cost:{無:1}}]],
['A3A-096','ピジョン',17,80,'無色','1進化','雷',1,false,[],[{name:'かぜおこし',damage:30,effect:'',cost:{無:1}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of pokemon){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));
 assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);
 assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);
 assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);
 assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);
 assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
console.log('A3a-085 through A3a-096 Japanese card-detail and alternate-art identity regressions passed.');
