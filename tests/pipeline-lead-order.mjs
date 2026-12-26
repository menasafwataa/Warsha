// فرصة فايزة مربوطة بمسودة أمر ما اتحفظتش تفضل قابلة للتحويل
import assert from 'node:assert/strict';
import { newLead, moveStage, linkOrder, canConvert } from '../pipeline.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const won = () => {
  let l = newLead({ name: 'م. سامي', phone: '0100', value: 5000 });
  l = moveStage(l, 'quote'); l = moveStage(l, 'negotiation'); l = moveStage(l, 'won');
  return l;
};

t('فرصة فايزة من غير أمر قابلة للتحويل', () => {
  assert.equal(canConvert(won(), []), true);
});

t('مربوطة بأمر محفوظ: مش قابلة للتحويل', () => {
  const l = linkOrder(won(), 'o1');
  assert.equal(canConvert(l, [{ id: 'o1' }]), false);
});

t('مربوطة بمسودة ما اتحفظتش: تفضل قابلة للتحويل', () => {
  const l = linkOrder(won(), 'draft-abc');
  assert.equal(canConvert(l, [{ id: 'o1' }]), true);
  assert.equal(canConvert(l, []), true);
});

t('فرصة لسه في التفاوض مش قابلة للتحويل', () => {
  let l = newLead({ name: 'x' });
  l = moveStage(l, 'quote');
  assert.equal(canConvert(l, []), false);
});

console.log(`\n✓ ${pass} اختبار ناجح (تحويل الفرصة)`);
