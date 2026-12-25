import { setPlainPrice, finishPrice, plainPrice } from '/workspace/Warsha/finishes.js';
const mk = (plain) => {
  const settings = { profileSystems: { p1: { name: 'p', plainPricePerM2: 0, finishes: [{ key: 'white', name: 'white', kind: 'plain', pricePerM2: 0 }] } } };
  setPlainPrice(settings, 'p1', plain);
  return settings;
};
const out = [];
for (const plain of [0, 25, 500]) {
  const s = mk(plain);
  out.push({ plainSet: plain, plainPrice: plainPrice(s, 'p1'), finishPrice: finishPrice(s, 'p1', 'white') });
}
console.log(JSON.stringify(out));
