// Run from the project root with node tools/check.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = ['bank.js', 'model.js'].map((name) => fs.readFileSync(name, 'utf8')).join('\n');
let seed = 731;
const math = Object.create(Math);
math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const { questions, people, awards, newDraft, evaluateForm, complete } = vm.runInNewContext(
  src + '\n({questions,people,awards,newDraft,evaluateForm,complete})',
  { Math: math },
);
assert.equal(questions.length, 48);
assert.equal(new Set(questions.map((q) => q.text)).size, 48);
for (const q of questions) assert.equal(new Set(q.options.map((o) => o.text)).size, 4);
const seen = new Set(),
  types = new Set(),
  badges = new Set();
let short = 0;
for (let n = 0; n < 10000; n++) {
  const d = newDraft();
  d.ideal = n % 6;
  assert.equal(d.rows.length, 24);
  assert.equal(new Set(d.rows.map((r) => r.id)).size, 24);
  assert(!complete(d));
  for (const r of d.rows) {
    seen.add(r.id);
    r.answer = r.order[0];
  }
  const result = evaluateForm(d);
  types.add(result.person.code);
  if (result.person.code.includes('S')) short++;
  result.medals.forEach((name) => badges.add(name));
  assert.equal(result.metrics.length, 9);
  result.metrics.forEach(([, v]) => assert(v >= 0 && v <= 100));
  if (n < 100) {
    const copy = JSON.parse(JSON.stringify(d));
    const revised = d.rows[0];
    revised.answer = revised.order[2];
    evaluateForm(d);
    revised.answer = revised.order[0];
    assert.deepEqual(structuredClone(evaluateForm(d)), structuredClone(evaluateForm(copy)));
    d.rows.reverse().forEach((r) => r.order.reverse());
    assert.deepEqual(evaluateForm(d).dimensions, result.dimensions);
    copy.rows[5].answer = null;
    assert.throws(() => evaluateForm(copy));
  }
}
assert.equal(seen.size, 48);
assert.equal(types.size, 16);
assert.equal(badges.size, awards.length);
for (const p of people)
  for (const suffix of ['front', 'side', 'back']) {
    assert(fs.existsSync(`art/views/${p.id}-${suffix}.webp`));
    assert(fs.existsSync(`art/${p.id}.webp`));
  }
console.log({ questions: seen.size, types: types.size, badges: badges.size, short, total: 10000 });
