'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-japanese-card-detail-coverage');

(async () => {
const html = fs.readFileSync('index.html', 'utf8');
const { japaneseCardDetailFieldPatches, applyJapaneseCardDetailFieldPatches } =
  await import('../functions/japanese-card-detail-field-patches.mjs');
const report = audit(html, japaneseCardDetailFieldPatches);
const { summary, missingJapaneseDetails, duplicateNormalizedDetailIds } = report;

assert.equal(summary.packCatalogDefinitions, 30);
assert.equal(summary.catalogPrints, 3882);
assert.equal(summary.embeddedJapaneseDetailRecords, 3886);
assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3882);
assert.equal(summary.missingJapaneseDetails, 0);
assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails + summary.missingJapaneseDetails, summary.catalogPrints);
assert.equal(summary.missingJapaneseDetails, missingJapaneseDetails.length);
assert.equal(summary.trainerPrintRecords,324);
assert.equal(summary.trainerEffectTextCompleteRecords,144);
assert.equal(summary.trainerEffectTextGapRecords,180);
const incompletePokemonById = new Map(report.incompletePokemonDetails.map(record => [record.id, record]));
assert.equal(incompletePokemonById.has('A1A-001'), false,
  'Exeggcute has a non-damaging Energy-acceleration attack; missing damage is intentional');
assert.equal(incompletePokemonById.has('A1A-017'), false,
  'Mythical Island Magikarp only switches itself to the Bench; missing damage is intentional');
for (const id of ['A1-183','A1-184','A1-185','A1-244','A1A-032','A1A-056','A1A-061','A1A-062','A1A-077','A1A-083','A1A-086','A2-109','A2-110','A2-121','A2-122','A2-123','A2-175','A2-187','A2-202','A2A-061','A3-001','A3-002','A3-003','A3-004','A3-005','A3-006','A3-007','A3-008','A3-009','A3-010','A3-011','A3-012','A3-013','A3-014','A3-015','A3-016','A3-017','A3-018','A3-019','A3-020','A3-021','A3-022','A3-023','A3-024','A3-025','A3-026','A3-027','A3-028','A3-029','A3-030','A3-031','A3-032','A3-033','A3-034','A3-035','A3-036','A3-037','A3-038','A3-039','A3-040','A3-041','A3-042','A3-043','A3-044','A3-045','A3-046','A3-047','A3-048','A3-049','A3-050','A3-051','A3-052','A3-053','A3-054','A3-055','A3-056','A3-057','A3-058','A3-059','A3-060','A3-061','A3-062','A3-063','A3-064','A3-065','A3-066','A3-067','A3-068','A3-069','A3-070','A3-071','A3-072','A3-073','A3-074','A3-075','A3-076','A3-077','A3-078','A3-079','A3-080','A3-081','A3-082','A3-083','A3-084','A3-085','A3-086','A3-087','A3-088','A3-089','A3-090','A3-091','A3-092','A3-093','A3-094','A3-095','A3-096','A3-097','A3-098','A3-099','A3-100','A3-101','A3-102','A3-103','A3-104','A3-105','A3-106','A3-107','A3-108','A3-109','A3-110','A3-111','A3-112','A3-113','A3-114','A3-115','A3-116','A3-117','A3-118','A3-119','A3-120','A3-121','A3-122','A3-123','A3-124','A3-125','A3-126','A3-127','A3-128','A3-129','A3-130','A3-131','A3-132','A3-133','A3-134','A3-135','A3-136','A3-137','A3-138','A3-139','A3-140','A3-141','A3-156','A3-162','A3-163','A3-164','A3-170','A3-171','A3-174','A3-177','A3-178','A3-157','A3-158','A3-160','A3-161','A3-159','A3-165','A3-166','A3-167','A3-168','A3-169','A3-172','A3-173','A3-175','A3-176','A3-179','A3-180','A3-181','A3-182','A3-183','A3-184','A3-185','A3-186','A3-187','A3-188','A3-189','A3-198','A3-199','A3-200','A3-201','A3-202','A3-203','A3-204','A3-205','A3-206','A3-207','A3-210','A3-211','A3-212','A3-213','A3-214','A3-215','A3-216','A3-217','A3-218','A3-219','A3-220','A3-221','A3-222','A3-223','A3-224','A3-225','A3-226','A3-227','A3-228','A3-229','A3-230','A3-231','A3-232','A3-233','A3-234','A3-235','A3-236','A3-237','A3-238','A3-239','A3B-051','A3B-052','A3B-053','A3B-054','A3B-082','A3B-090','A4-001','A4-002','A4-003','A4-004','A4-005','A4-006','A4-007','A4-008','A4-009','A4-010','A4-011','A4-012','A4-013','A4-014','A4-015','A4-016','A4-017','A4-018','A4-019','A4-020','A4-021','A4-022','A4-023','A4-024','A4-025','A4-026','A4-027','A4-028','A4-029','A4-030','A4-031','A4-032','A4-033','A4-034','A4-035','A4-036','A4-037','A4-038','A4-039','A4-040','A4-041','A4-042','A4-043','A4-044','A4-045','A4-046','A4-047','A4-048','A4-049','A4-050','A4-051','A4-052','A4-053','A4-054','A4-055','A4-056','A4-057','A4-058','A4-059','A4-060','A4-061','A4-062','A4-063','A4-064','A4-065','A4-066','A4-067','A4-069','A4-070','A4-071','A4-072','A4-073','A4-074','A4-075','A4-076','A4-077','A4-078','A4-079','A4-080','A4-081','A4-082','A4-083','A4-084','A4-085','A4-086','A4-087','A4-088','A4-089','A4-090','A4-091','A4-092','A4-093','A4-094','A4-095','A4-096','A4-097','A4-098','A4-099','A4-100','A4-101','A4-102','A4-103','A4-104','A4-105','A4-106','A4-107','A4-108','A4-109','A4-110','A4-111','A4-112','A4-113','A4-114','A4-115','A4-116','A4-117','A4-118','A4-119','A4-120','A4-121','A4-122','A4-123','A4-124','A4-125','A4-126','A4-127','A4-128','A4-129','A4-130','A4-131','A4-132','A4-133','A4-134','A4-135','A4-136','A4-137','A4-138','A4-139','A4-140','A4-141','A4-142','A4-143','A4-144','A4-145','A4-146','A4-147','A4-148','B1-002','B1-085','B1-102','B1-151','B1-251','B1-254','B1-255','B1-258','B1-259','B1-262','B1-272','B1-277','B1-280','B1-284','B1-285','B1-286','B1a-076','B1a-077','B1a-078','B1a-079','B1a-080','B1a-083','B1a-084','B1a-085','B1a-086','B1a-087','B1a-004','B1a-020','B1a-042','B1a-052']) {
  assert.equal(incompletePokemonById.has(id), false,
    id + ' has a verified print-scoped field patch applied by the Pages middleware');
}
assert.equal(summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(duplicateNormalizedDetailIds, []);
assert.equal(summary.detailRecordsOutsideCurrentPackCatalogue, 4);
assert.equal(new Set(missingJapaneseDetails.map(record => record.id)).size, missingJapaneseDetails.length);
assert.ok(missingJapaneseDetails.every(record =>
  /^[A-Z0-9]+-\d{3}$/.test(record.id) &&
  record.setCode &&
  record.collectorNumber &&
  record.catalogNames.length > 0 &&
  record.packCatalogKeys.length > 0 &&
  record.japaneseReferenceUrl === 'https://www.pokemontcgpocket.app/ja/card/' + encodeURIComponent(record.id)
), 'every missing print must include its ID, set, collector number, catalogue name, and pack source');
assert.ok(summary.embeddedDetailCoveragePercent >= 81.9,
  'embedded Japanese card detail coverage must not regress below the audited baseline');


const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const detailEnd = html.indexOf(';' + String.fromCharCode(10) + '    const japaneseCardDetail', detailStart);
assert.ok(detailStart >= 0 && detailEnd > detailStart, 'embedded Japanese detail JSON must exist');
const japaneseDetails = JSON.parse(html.slice(html.indexOf('{', detailStart), detailEnd));
const patchedTrainerDetails = JSON.parse(JSON.stringify(japaneseDetails));
applyJapaneseCardDetailFieldPatches(patchedTrainerDetails);
for (const [id,name,subtype,effect] of [
  ['A3-142','おおきいマラサダ','グッズ','自分のバトルポケモンのHPを10回復し、特殊状態もランダムに1つ回復。'],
  ['A3-143','おさかなネット','グッズ','自分のトラッシュから水タイプのたねポケモンをランダムに1枚、手札に加える。'],
  ['A3-144','ふしぎなアメ','グッズ','自分の手札から2進化ポケモンを1枚選び、そのポケモンへと進化する自分の場のたねポケモンにのせ、1進化をとばして進化させる。(最初の自分の番や、出したばかりのポケモンには使えない。)'],
  ['A3-145','ロトム図鑑','グッズ','自分の山札を上から1枚見て、もとにもどす。のぞむなら、自分の山札を切る。'],
  ['A3-146','どくバリ','ポケモンのどうぐ','このカードをつけているポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンをどくにする。'],
  ['A3-147','リーフマント','ポケモンのどうぐ','このカードをつけている草ポケモンの最大HPを+30する。'],
  ['A3-148','アセロラ','サポート','ダメージを受けている自分の「シロデスナ」または「ミミッキュ」を1匹選び、選んだポケモンが受けているダメージを40、相手のバトルポケモンに移し替える。'],
  ['A3-149','イリマ','サポート','ダメージを受けている自分の無色ポケモンを1匹選び、手札にもどす。'],
  ['A3-150','カキ','サポート','このカードを使ったら、自分の番は終わる。自分の「アローラガラガラ」または「バクガメス」を1匹選ぶ。自分のエネルギーゾーンから炎エネルギーを2個出し、そのポケモンにつける。'],
  ['A3-151','グズマ','サポート','相手のポケモン全員から「ポケモンのどうぐ」をすべてトラッシュ。'],
  ['A3-152','スイレン','サポート','このカードは、自分の場に「オニシズクモ」がいるときにしか使えない。相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。'],
  ['A3-153','マーマネ','サポート','この番、自分の「アローラゴローニャ」「クワガノン」「トゲデマル」が使うワザの、相手のバトルポケモンへのダメージを+30する。'],
  ['A3-154','マオ','サポート','自分の「マシェード」または「アマージョ」1匹のHPをすべて回復。その後、そのポケモンからエネルギーをすべてトラッシュ。'],
  ['A3-155','リーリエ','サポート','自分の2進化ポケモン1匹のHPを60回復。'],
  ['A4-151','エレメンタルつけかえ','グッズ','自分のベンチポケモンから炎または水または雷エネルギーを1個選び、バトルポケモンにつけ替える。'],
  ['A4-152','ゼニガメじょうろ','グッズ','相手のバトルポケモンから炎エネルギーを1個トラッシュ。'],
  ['A4-153','鋼鉄のまえかけ','ポケモンのどうぐ','このカードをつけている鋼ポケモンが、相手のポケモンから受けるワザのダメージを-10し、特殊状態にならず、受けている特殊状態は、すべて回復。'],
  ['A4-154','ダークペンダント','ポケモンのどうぐ','このカードをつけている悪ポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。'],
  ['A4-155','レスキュースカーフ','ポケモンのどうぐ','このカードをつけているポケモンが、相手のポケモンからワザのダメージを受けてきぜつしたとき、トラッシュせず、手札にもどす。'],
  ['A4-156','イツキ','サポート','この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。'],
  ['A4-157','コトネ','サポート','ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。'],
  ['A4-158','シルバー','サポート','相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。'],
  ['A4-159','釣り人','サポート','コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。'],
  ['A4-160','ミカン','サポート','次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。'],
  ['A4-161','やまおとこ','サポート','自分の場の闘ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。'],
  ['A4-196','イツキ','サポート','この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。'],
  ['A4-197','コトネ','サポート','ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。'],
  ['A4-198','シルバー','サポート','相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。'],
  ['A4-199','釣り人','サポート','コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。'],
  ['A4-200','ミカン','サポート','次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。'],
  ['A4-201','やまおとこ','サポート','自分の場の闘ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。']
]) {
  assert.equal(patchedTrainerDetails[id].nameJa,name,id+' Trainer print name');
  assert.equal(patchedTrainerDetails[id].trainerTypeJa,subtype,id+' Trainer subtype');
  assert.equal(patchedTrainerDetails[id].cardEffectText,effect,id+' printed effect text');
  assert.equal(patchedTrainerDetails[id].cardEffectAvailable,true,id+' Trainer effect availability');
}

const normalizedDetailIds = Object.keys(japaneseDetails).map(id => id.toUpperCase());
assert.equal(new Set(normalizedDetailIds).size, normalizedDetailIds.length, 'embedded card-detail IDs must be unique after normalization');
const firstA1aBatch = [
  ['A1A-001', 'タマタマ', 50, '草', 'たね', 'ちょっとせいちょう'],
  ['A1A-002', 'ナッシー', 130, '草', '1進化', 'サイコキネシス'],
  ['A1A-003', 'セレビィex', 130, '草', 'たね', 'パワフルブルーム'],
  ['A1A-004', 'ツタージャ', 70, '草', 'たね', 'つるのムチ'],
  ['A1A-005', 'ジャノビー', 80, '草', '1進化', 'つるのムチ'],
  ['A1A-006', 'ジャローダ', 110, '草', '2進化', 'ソーラービーム'],
  ['A1A-007', 'ネマシュ', 60, '草', 'たね', 'ぶつかる'],
  ['A1A-008', 'マシェード', 90, '草', '1進化', 'ゆれるほうし'],
  ['A1A-009', 'ダダリン', 100, '草', 'たね', 'エナジーウィップ'],
  ['A1A-010', 'ポニータ', 60, '炎', 'たね', 'ふみつけ'],
  ['A1A-011', 'ギャロップ', 100, '炎', '1進化', 'つきあげる']
];
for (const [id, name, hp, type, stage, attackName] of firstA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://pocketdb.net/ja/cards/10/'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-006'].abilities[0].name, 'みつりんのぬし');


const additionalA1aBatch = [
  ['A1A-015', 'ヤトウモリ', 60, '炎', 'たね', 'ベノムショック'],
  ['A1A-016', 'エンニュート', 80, '炎', '1進化', 'どくのツメ'],
  ['A1A-020', 'ケイコウオ', 60, '水', 'たね', 'みずでっぽう'],
  ['A1A-027', 'エレブー', 70, '雷', 'たね', 'サンダーアロー']
];
for (const [id, name, hp, type, stage, attackName] of additionalA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://pocketdb.net/ja/cards/10/'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-027'].attacks[0].effect, '相手のポケモン1匹に40ダメージ。');


const thirdA1aBatch = [
  ['A1A-012', 'ブーバー', 80, '炎', 'たね', 'だいもんじ'],
  ['A1A-013', 'メラルバ', 80, '炎', 'たね', 'かえん'],
  ['A1A-014', 'ウルガモス', 120, '炎', '1進化', 'かさいりゅう'],
  ['A1A-018', 'ギャラドスex', 180, '水', '1進化', 'あばれうずしお']
];
for (const [id, name, hp, type, stage, attackName] of thirdA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-014'].attacks[0].effect, 'このポケモンから炎エネルギーを2個トラッシュし、相手のポケモン1匹に80ダメージ。');
assert.equal(japaneseDetails['A1A-018'].attacks[0].effect, 'おたがいのポケモン全員についているエネルギーからランダムに1個トラッシュ。');


const fourthA1aBatch = [
  ['A1A-022', 'カムカメ', 80, '水', 'たね', 'かみつく'],
  ['A1A-023', 'カジリガメ', 130, '水', '1進化', 'かみくだく'],
  ['A1A-024', 'ウッウ', 80, '水', 'たね', 'ダイビング'],
  ['A1A-025', 'ピカチュウ', 60, '雷', 'たね', 'エレキサークル']
];
for (const [id, name, hp, type, stage, attackName] of fourthA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-023'].attacks[0].effect, 'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。');
assert.equal(japaneseDetails['A1A-024'].attacks[0].effect, 'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。');
assert.equal(japaneseDetails['A1A-025'].attacks[0].effect, '自分のベンチの雷ポケモンの数×10ダメージ。');


const fifthA1aBatch = [
  ['A1A-017', 'コイキング', 30, '水', 'たね', 'はねにげ'],
  ['A1A-019', 'シャワーズ', 120, '水', '1進化', 'スプラッシュ'],
  ['A1A-021', 'ネオラント', 80, '水', '1進化', 'アクアライナー'],
  ['A1A-026', 'ライチュウ', 120, '雷', '1進化', 'ギガスパーク']
];
for (const [id, name, hp, type, stage, attackName] of fifthA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-017'].attacks[0].effect, 'このポケモンをベンチポケモンと入れ替える。');
assert.equal(japaneseDetails['A1A-019'].abilities[0].name, 'おしながす');
assert.equal(japaneseDetails['A1A-019'].abilities[0].effect, '自分の番に何回でも使える。自分のベンチの水ポケモンから水エネルギーを1個、バトル場の水ポケモンにつけ替える。');
assert.equal(japaneseDetails['A1A-021'].attacks[0].effect, '相手のベンチポケモン1匹に50ダメージ。');
assert.equal(japaneseDetails['A1A-026'].attacks[0].effect, '相手のベンチポケモン全員にも20ダメージ。');


const sixthA1aBatch = [
  ['A1A-028', 'バチュル', 40, '雷', 'たね', 'むしくい'],
  ['A1A-029', 'デンチュラ', 80, '雷', '1進化', 'エレキネット'],
  ['A1A-030', 'デデンネ', 60, '雷', 'たね', 'でんきショック'],
  ['A1A-031', 'ミュウ', 60, '超', 'たね', 'サイコリポート']
];
for (const [id, name, hp, type, stage, attackName] of sixthA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-029'].attacks[0].effect, '次の相手の番、このワザを受けたポケモンはにげるができない。');
assert.equal(japaneseDetails['A1A-030'].attacks[0].effect, 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。');
assert.equal(japaneseDetails['A1A-031'].attacks[0].effect, '相手の手札のオモテをすべて見る。');


const seventhA1aBatch = [
  ['A1A-033', 'シンボラー', 80, '超', 'たね', 'スパイクドロー'],
  ['A1A-034', 'リグレー', 60, '超', 'たね', 'ずつき'],
  ['A1A-035', 'オーベム', 90, '超', '1進化', 'マインドジャック'],
  ['A1A-036', 'フラベベ', 40, '超', 'たね', 'みつめる']
];
for (const [id, name, hp, type, stage, attackName] of seventhA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-033'].attacks[0].effect, '自分の山札を1枚引く。');
assert.equal(japaneseDetails['A1A-035'].attacks[0].effect, '相手のベンチポケモンの数×20ダメージ追加。');
assert.equal(japaneseDetails['A1A-036'].attacks[0].effect, '相手のバトルポケモンをねむりにする。');


const eighthA1aBatch = [
  ['A1A-037', 'フラエッテ', 70, '超', '1進化', 'リーフドレイン'],
  ['A1A-038', 'フラージェス', 120, '超', '2進化', 'ブルームシャイン'],
  ['A1A-039', 'ペロッパフ', 60, '超', 'たね', 'ようせいのかぜ'],
  ['A1A-040', 'ペロリーム', 100, '超', '1進化', 'マジカルショット']
];
for (const [id, name, hp, type, stage, attackName] of eighthA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-037'].attacks[0].effect, 'このポケモンのHPを10回復。');
assert.equal(japaneseDetails['A1A-038'].attacks[0].effect, '自分のポケモン全員のHPを20回復。');


const ninthA1aBatch = [
  ['A1A-041', 'マンキー', 50, '闘', 'たね', 'きあいづき'],
  ['A1A-042', 'オコリザル', 80, '闘', '1進化', 'パンチ'],
  ['A1A-043', 'イシツブテ', 70, '闘', 'たね', 'なぐる'],
  ['A1A-044', 'ゴローン', 100, '闘', '1進化', 'つきたおし']
];
for (const [id, name, hp, type, stage, attackName] of ninthA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-041'].attacks[0].effect, 'コインを1回投げウラなら、このワザは失敗。');


const tenthA1aBatch = [
  ['A1A-045', 'ゴローニャ', 160, '闘', '2進化', 'ガードプレス'],
  ['A1A-046', 'プテラex', 140, '闘', '1進化', 'ランドクラッシュ'],
  ['A1A-047', 'マーシャドー', 80, '闘', 'たね', 'リベンジ'],
  ['A1A-048', 'イシヘンジン', 120, '闘', 'たね', 'メガトンキック']
];
for (const [id, name, hp, type, stage, attackName] of tenthA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-045'].attacks[0].effect, '次の相手の番、このポケモンが受けるワザのダメージを-30する。');
assert.equal(japaneseDetails['A1A-046'].abilities[0].name, 'げんしのさだめ');
assert.equal(japaneseDetails['A1A-046'].abilities[0].effect, 'このポケモンがいるかぎり、相手は手札からポケモンを出して、バトルポケモンを進化させられない。');
assert.equal(japaneseDetails['A1A-047'].attacks[0].effect, '前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、60ダメージ追加。');


const eleventhA1aBatch = [
  ['A1A-049', 'ドガース', 70, '悪', 'たね', 'ぶんれつ'],
  ['A1A-050', 'マタドガス', 110, '悪', '1進化', 'えんまく'],
  ['A1A-051', 'チョロネコ', 60, '悪', 'たね', 'ひっかく'],
  ['A1A-052', 'レパルダス', 90, '悪', '1進化', 'きりさく']
];
for (const [id, name, hp, type, stage, attackName] of eleventhA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-049'].attacks[0].effect, '自分の山札から「ドガース」をランダムに1枚、ベンチに出す。');
assert.equal(japaneseDetails['A1A-050'].attacks[0].effect, '次の相手の番、このワザを受けたポケモンがワザを使うとき、相手はコインを1回投げる。ウラならそのワザは失敗。');


const twelfthA1aBatch = [
  ['A1A-053', 'フシデ', 60, '悪', 'たね', 'ぶつかる'],
  ['A1A-054', 'ホイーガ', 90, '悪', '1進化', 'どくばり'],
  ['A1A-055', 'ペンドラー', 140, '悪', '2進化', 'ベノムショック'],
  ['A1a-056', 'クリムガン', 100, 'ドラゴン', 'たね', 'ドラゴンクロー'],
  ['A1A-057', 'ポッポ', 50, '無色', 'たね', 'はばたく'],
  ['A1A-058', 'ピジョン', 90, '無色', '1進化', 'つばさでうつ'],
  ['A1A-059', 'ピジョットex', 170, '無色', '2進化', 'けちらしサイクロン'],
  ['A1A-060', 'ケンタロス', 100, '無色', 'たね', 'とうしのタックル']
];
for (const [id, name, hp, type, stage, attackName] of twelfthA1aBatch) {
  const detail = japaneseDetails[id];
  assert.ok(detail, id + ' must have embedded Japanese details');
  assert.equal(detail.nameJa, name, id + ' Japanese name');
  assert.equal(detail.hp, hp, id + ' HP');
  assert.equal(detail.typeJa, type, id + ' type');
  assert.equal(detail.stageJa, stage, id + ' evolution stage');
  assert.equal(detail.detailAvailable, true, id + ' detail completeness');
  assert.equal(detail.identityVerified, true, id + ' print identity');
  assert.equal(detail.attacks?.length, 1, id + ' attack count');
  assert.equal(detail.attacks[0].name, attackName, id + ' Japanese attack name');
  assert.ok(detail.attacks[0].cost && Object.keys(detail.attacks[0].cost).length > 0, id + ' Japanese attack cost');
  assert.ok(detail.sourceUrl.startsWith('https://gamevika.com/ja/ptcgp/card/a1a-'), id + ' source URL');
}
assert.equal(japaneseDetails['A1A-054'].attacks[0].effect, '相手のバトルポケモンをどくにする。');
assert.equal(japaneseDetails['A1A-055'].attacks[0].effect, '相手のバトルポケモンがどくなら、50ダメージ追加。');
assert.equal(japaneseDetails['A1a-056'].abilities[0].name, 'さめはだ');
assert.equal(japaneseDetails['A1a-056'].abilities[0].effect, 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。');
assert.equal(japaneseDetails['A1A-059'].attacks[0].effect, '相手のベンチポケモンの数×20ダメージ追加。');
assert.equal(japaneseDetails['A1A-060'].attacks[0].effect, '相手のバトルポケモンが「ポケモンex」なら、80ダメージ追加。');

console.log('All embedded Japanese card detail coverage regression checks passed.');

})().catch(error => { console.error(error); process.exitCode = 1; });
