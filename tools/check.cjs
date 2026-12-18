// Run from the project root with node tools/check.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = ['bank.js', 'model.js'].map((name) => fs.readFileSync(name, 'utf8')).join('\n');
let seed = 731;
const math = Object.create(Math);
math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const { questions, people, awards, newDraft, evaluateForm, complete, questionFor } = vm.runInNewContext(
  src + '\n({questions,people,awards,newDraft,evaluateForm,complete,questionFor})',
  { Math: math },
);
assert.equal(questions.length, 48);
assert.equal(new Set(questions.map((q) => q.text)).size, 48);
for (const q of questions) assert.equal(new Set(q.options.map((o) => o.text)).size, 4);
const seen = new Set(),
  types = new Set(),
  badges = new Set();
let short = 0;
const orders = questions.map(() => new Set());
for (let n = 0; n < 10000; n++) {
  const d = newDraft();
  d.ideal = n % 6;
  assert.equal(d.rows.length, 24);
  assert.equal(new Set(d.rows.map((r) => r.id)).size, 24);
  assert(!complete(d));
  for (const [position, r] of d.rows.entries()) {
    assert.equal(r.id % 24, position);
    assert.equal(new Set(r.order).size, 4);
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
    for (let j = 0; j < 3; j++) {
      d.rows.forEach((r) => {
        r.order.push(r.order.shift());
        orders[r.id].add(r.order.join(''));
      });
      assert.deepEqual(evaluateForm(d), result);
    }
    const copy = JSON.parse(JSON.stringify(d));
    const revised = d.rows[0];
    revised.answer = revised.order[2];
    evaluateForm(d);
    revised.answer = copy.rows[0].answer;
    assert.deepEqual(structuredClone(evaluateForm(d)), structuredClone(evaluateForm(copy)));
    d.rows.reverse().forEach((r) => r.order.reverse());
    assert.deepEqual(evaluateForm(d).dimensions, result.dimensions);
    copy.rows[5].answer = null;
    assert.throws(() => evaluateForm(copy));
  }
}
assert.equal(seen.size, 48);
assert(orders.every((s) => s.size >= 3));
const original = newDraft();
original.ideal = 0;
original.rows.forEach((r, i) => {
  r.id = i;
  r.answer = 0;
});
const baseline = evaluateForm(original);
original.rows[1].answer = 2;
assert.notDeepEqual(evaluateForm(original).metrics, baseline.metrics);
original.rows[1].answer = 0;
assert.deepEqual(evaluateForm(original), baseline);
assert.equal(questionFor(original, 1).options[0].text, '重新计算风险收益比，再决定要不要参与');
assert.equal(questionFor({}, 1).options[0].text, questions[1].options[0].text);
assert.equal(types.size, 16);
assert.equal(badges.size, awards.length);
const cats = vm.runInNewContext(fs.readFileSync('cats.js', 'utf8') + '\ncatCast');
assert.equal(cats.length, people.length);
assert.equal(new Set(cats.map(c => c[0])).size, people.length);
for (const p of people) {
  const key = String(p.id).padStart(3, '0');
  for (const view of ['', '-front', '-side', '-back'])
    assert(fs.existsSync(`art/cats/${p.id}${view}.webp`));
  for (const suffix of ['classic', 'cat']) {
    const html = fs.readFileSync(`cards/${key}-${suffix}.html`, 'utf8');
    assert(html.includes(`data-code="${p.code}"`));
    assert(html.includes(suffix === 'cat' ? `data-breed="${cats[p.id-1][0]}"` : '经典款'));
    assert(fs.existsSync(`cards/${key}${suffix === 'cat' ? '-cat' : ''}.svg`));
  }
}
for (const p of people)
  for (const suffix of ['front', 'side', 'back']) {
    assert(fs.existsSync(`art/views/${p.id}-${suffix}.webp`));
    assert(fs.existsSync(`art/${p.id}.webp`));
  }
console.log({ questions: seen.size, types: types.size, badges: badges.size, short, total: 10000 });
