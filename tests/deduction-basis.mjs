import assert from 'node:assert/strict';
import {quickCut,toRules,deductionFor} from '../deductions.js';
import {DEFAULT_SETTINGS} from '../settings.js';
import {settingsForMaterial} from '../materials.js';
import {buildItem} from '../geometry.js';
import {equationFor} from '../equations.js';
const row=(id,n=2,H1)=>{const r=quickCut(id,n,1200,1200,H1);return [r.sashW,r.sashH,r.glassW,r.glassH,r.basis];};
assert.deepEqual(row('jumbo100'),[596.5,1116,452.5,972,'frame']);
assert.deepEqual(row('tango60'),[595,1126,490,null,'frame']);
assert.equal(row('tango60',2,1190)[3],1011);
assert.deepEqual(row('aluminco_sl200'),[614.5,1148,null,null,'frame']);
assert.deepEqual(row('aluminco_sl2700',4),[281,1128.5,null,null,'frame']);
assert.equal(quickCut('aluminco_sl2700',2,1200,1200),null);
assert.deepEqual(row('katrapro'),[607,1128,null,null,'opening']);
assert.deepEqual(row('katra_c70'),[570,1148,null,null,'opening']);
assert.deepEqual(row('sonata45'),[577,1158,478,1059,'frame']);
assert.deepEqual(row('sonata45_pivot_h',1).slice(2,4),[942,942]);
assert.deepEqual(row('sonata45_pivot_v',1).slice(2,4),[995,995]);
assert(!deductionFor(DEFAULT_SETTINGS.profileSystems.mac_sonata45,'sliding'));
assert.match(equationFor('sashW',toRules('jumbo100',2).sashW).text,/\(العرض − 7 مم\) ÷ 2/);
const S=structuredClone(DEFAULT_SETTINGS);
const K=settingsForMaterial(S,'pvc'), input={system:'sliding',widthCm:120,heightCm:120,leaves:2,profileSystem:'katra_s120'};
assert.throws(()=>buildItem(input,K),/بدل لحام/);
assert.throws(()=>buildItem({...input,weldAllowanceMm:0},K),/ناقص مقاس/);
const k=K.profileSystems.katra_s120.rules.sliding[2];k.glassW={base:'sashW',offset:-11};k.glassH={base:'sashH',offset:-11};
const b=buildItem({...input,weldAllowanceMm:0},K);
assert.equal(b.leaves[0].wCm*10,607);assert.equal(b.leaves[0].hCm*10,1128);
assert(b.pieces.filter(p=>p.role==='frame').every(p=>p.lengthMm===1316));
const door={system:'door',widthCm:120,heightCm:120,leaves:1,profileSystem:'mac_sonata45'};
assert.throws(()=>buildItem(door,S),/ناقص مقاس الزجاج/);
// المطبخ مالوش جدول منشور: المقاسات التقديرية بتتحسب وبتطلع بوسم «تقديري»، مش صفر
{
  const kb = buildItem({ ...door, system: 'kitchen', profileSystem: 'ps_kitchen18' }, S);
  assert(kb && kb.leaves && kb.leaves.length, 'المطبخ بيتحسب بالمقاسات التقديرية');
  assert(kb.leaves[0].wCm > 0 && kb.leaves[0].hCm > 0, 'الدرفة ليها عرض وارتفاع');
}
assert.throws(()=>buildItem({...input,system:"sliding_door",profileSystem:"mena_custom"},S),/ناقص مقاس/);
assert.throws(()=>buildItem({...input,profileSystem:"ps_large"},S),/ناقص مقاس/);
console.log('Catalogue rows, formula positions, distinct frame/opening bases, no unknown production cuts')

// Fresh workspaces do not inherit a guessed default; restored historical records keep explicit profiles.
const {computeOrder, defaultUnit}=await import('../model.js');
// قرار 3:17 ص: ورشة جديدة بتاخد سلسلة بداية بمصدر منشور (مش تخمين)، والوسم «تقديري» لاصق
// بالرقم لحد ما الورشة تأكد سلاسلها. الوحدة اللي من غير سلسلة خالص لسه بتوقف الحساب وتقول السبب.
const {profileEstimateTag}=await import('../steps.js');
const fresh=structuredClone(DEFAULT_SETTINGS);
assert.equal(defaultUnit(settingsForMaterial(fresh,'aluminium')).profileSystem,'mac_jumbo100');
assert.equal(defaultUnit(settingsForMaterial(fresh,'pvc')).profileSystem,'katra_s120');
assert.match(profileEstimateTag(fresh)||'',/تقديري/);
assert.equal(profileEstimateTag({...fresh,profileChoicesConfirmed:true}),null);
const unfinished={...defaultUnit(fresh),widthCm:120,heightCm:120,profileSystem:''};
const completed={...unfinished,id:'explicit',profileSystem:'mac_jumbo100'};
const noCut=computeOrder({units:[completed,unfinished]},fresh);
assert.match(noCut.error,/مفيش قطاع محفوظ للنوع ده/);assert(!noCut.cut);assert.equal(noCut.lines.length,0);
assert(!computeOrder({units:[completed]},fresh).error);
const configured={...fresh,profileChoicesConfirmed:true,defaultProfileSystemByType:{sliding:'mac_jumbo100'}};
assert.equal(defaultUnit(settingsForMaterial(configured,'aluminium')).profileSystem,'mac_jumbo100');
// مؤكدة: الورشة هي اللي بتحدد سلسلتها بنفسها
assert.equal(defaultUnit(settingsForMaterial({...fresh,profileChoicesConfirmed:true,defaultProfileSystemByType:{}},'aluminium')).profileSystem,'');
