import { priceFor } from '/workspace/Warsha/cost.js';
const settings = { systems: { sliding: {} }, pricing: { salePerM2: 1000 } };
const out = [];
for (const plain of [null, 25, 500]) {
  out.push({ plain, ...priceFor('sliding', settings, { item: { finishPricePerM2: plain } }) });
}
console.log(JSON.stringify(out));
