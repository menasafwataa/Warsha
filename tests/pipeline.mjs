// فرص البيع: المسار، التاريخ، المتابعة، والتحويل لأمر شغل.
import { STAGES, STAGE_KEYS, OPEN_STAGES, stageName, newLead, moveStage, setFollowUp, linkOrder, canConvert, leadsByStage, pipelineTotals, needsFollowUp, shortDate } from '../pipeline.js';

let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };

ok('five stages', STAGE_KEYS.join() === 'lead,quoted,negotiation,won,lost');
ok('stage name', stageName('quoted') === 'عرض سعر');
ok('unknown stage name', stageName('x') === 'x');

// فرصة جديدة
const l1 = newLead({ name: ' وليد عادل ', phone: '0100', value: 12000, at: '2026-12-01T09:00:00Z' });
ok('created', l1 && l1.name === 'وليد عادل');
ok('starts at lead', l1.stage === 'lead');
ok('history one', l1.history.length === 1 && l1.history[0].to === 'lead');
ok('value number', l1.value === 12000);
ok('no name rejected', newLead({ phone: '1' }) === null);
const noVal = newLead({ name: 'سامي' });
ok('missing value is null not zero', noVal.value === null);

// النقل بين المراحل
const l2 = moveStage(l1, 'quoted', { at: '2026-12-02T09:00:00Z', by: 'مينا', note: 'عرض اتبعت' });
ok('moved', l2.stage === 'quoted');
ok('history appended', l2.history.length === 2 && l2.history[1].from === 'lead' && l2.history[1].to === 'quoted');
ok('original untouched', l1.stage === 'lead');
ok('same stage no-op', moveStage(l2, 'quoted') === l2);
ok('bad stage no-op', moveStage(l2, 'nope') === l2);

// المتابعة
const l3 = setFollowUp(l2, '2026-12-05');
ok('follow up set', l3.followUpAt === '2026-12-05');
ok('follow up cleared', setFollowUp(l3, '').followUpAt === null);

// الفوز والتحويل
const won = moveStage(l3, 'won', { at: '2026-12-06T09:00:00Z' });
ok('can convert', canConvert(won) === true);
ok('open cannot convert', canConvert(l2) === false);
const linked = linkOrder(won, 'o-9');
ok('linked', linked.orderId === 'o-9');
ok('cannot convert twice', canConvert(linked) === false);
ok('link logged', linked.history[linked.history.length - 1].note.includes('o-9'));

// التجميع والإجماليات
const lost = moveStage(newLead({ name: 'خالد', value: 5000 }), 'lost');
const leads = [l1, l2, won, linked, lost, noVal];
const by = leadsByStage(leads);
ok('grouped lead', by.lead.length === 2);
ok('grouped won', by.won.length === 2);
const tot = pipelineTotals(leads);
ok('open count', tot.openCount === 3);
ok('open value', tot.openValue === 12000 + 12000 + 0);
ok('missing values counted', tot.missingValues === 1);

// المتابعة
const today = new Date(2026, 11, 12);
ok('overdue follow up', needsFollowUp([l3], { today }).length === 1);
ok('fresh lead not flagged', needsFollowUp([newLead({ name: 'جديد', at: new Date(2026, 11, 11).toISOString() })], { today }).length === 0);
ok('old lead flagged', needsFollowUp([newLead({ name: 'قديم', at: new Date(2026, 10, 1).toISOString() })], { today }).length === 1);
ok('won not flagged', needsFollowUp([won], { today }).length === 0);

ok('short date', shortDate('2026-12-05T10:00:00Z') === '2026-12-05');
ok('open stages', OPEN_STAGES.join() === 'lead,quoted,negotiation');
ok('stages count', STAGES.length === 5);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
