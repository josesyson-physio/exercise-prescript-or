// Sanity checks: node test.js
const assert = require('assert');
const LIB = require('./library.js');
const { buildPlan } = require('./engine.js');

const base = { region: 'knee', condition: 'oa', stage: 'chronic', age: 64, comorb: [], redflags: [], cognition: 'normal', impair: ['strength'], pain: 4, irrit: 'moderate', motivation: 'medium', emotion: 'calm', beliefs: 'unsure', timeMin: 20, activity: 'occasional', social: 'family', setting: 'home', dislikes: '', goals: ['stairs'], goalCustom: '', expect: 'realistic', ptExp: 'mid', ptKnow: 'good', ptConf: 'medium', approach: 'mixed', adherence: 'medium', guideMode: 'blend', response: 'first', referral: 'self', restrict: '', relation: 'building', equip: ['band', 'weights', 'step'], visits: 1 };

for (const region of ['neck', 'shoulder', 'elbowhand', 'back', 'hip', 'knee', 'ankle'])
  for (const irrit of ['high', 'moderate', 'low']) {
    const p = buildPlan({ ...base, region, irrit }, LIB);
    assert(p.exercises.length >= 2, `${region}/${irrit}: too few exercises`);
    assert(p.exercises.every(e => e.r.includes(region)), `${region}: wrong region`);
    assert(p.exercises.every(e => e.lvl <= p.level), `${region}: exercise above level`);
  }

assert.strictEqual(buildPlan({ ...base, irrit: 'high' }, LIB).level, 1, 'high irritability starts at level 1');
assert(buildPlan({ ...base, redflags: ['night'] }, LIB).flags.length === 1, 'red flag stops plan');
assert(buildPlan({ ...base, redflags: ['cauda', 'dvt'] }, LIB).flags.length === 3, 'urgent red flags give specific actions');
assert(buildPlan({ ...base, equip: [] }, LIB).exercises.every(e => e.eq === 'none'), 'no equipment respected');
assert(!buildPlan({ ...base, irrit: 'low', region: 'ankle' }, LIB).exercises.some(e => e.id === 'hop'), 'no hops unless sport goal');
assert(buildPlan({ ...base, cognition: 'significant', timeMin: 45 }, LIB).exercises.length <= 3, 'cognition caps count');
assert(buildPlan({ ...base, irrit: 'low', response: 'worse' }, LIB).level === 2, 'worse response regresses');
const thr = buildPlan({ ...base, region: 'hip', condition: 'postop', irrit: 'moderate' }, LIB);
assert(thr.avoid.length && !thr.exercises.some(e => thr.avoidIds.includes(e.id)), 'hip replacement avoid list respected');
const pt = buildPlan({ ...base, condition: 'tendon', goals: ['sport'], activity: 'athlete', irrit: 'moderate' }, LIB);
assert(!pt.exercises.some(e => ['hop', 'jump-land', 'decline-sq'].includes(e.id)), 'reactive patellar tendon avoids jumping');
const custom = { id: 'my-test', name: 'Custom press', r: ['knee'], type: 'iso', lvl: 1, eq: 'none', pos: 'sit', goals: [], cond: ['*'], cue: '', customDose: '5 × 10 s', src: 'mine' };
const withMine = buildPlan(base, LIB.concat(custom), { pinned: ['my-test'] });
assert(withMine.exercises.find(e => e.id === 'my-test').dose === '5 × 10 s', 'custom exercise and dose used');
const far = buildPlan(base, LIB, { pinned: ['oh-press'] });
assert(far.exercises.some(e => e.id === 'oh-press'), 'exercise added from another region stays in plan');
assert(LIB.length >= 175 && new Set(LIB.map(e => e.id)).size === LIB.length, 'library size and unique ids');
assert(buildPlan({ ...base, age: 12 }, LIB).flags.some(x => x.includes('under 16')), 'under-16 flagged as out of scope');
// Sports injuries
const ham = buildPlan({ ...base, region: 'hip', condition: 'hamstring', rtsPhase: 'restore', activity: 'athlete', goals: ['sport'] }, LIB);
assert(ham.avoid.some(a => a.includes('Hamstring')) && !ham.exercises.some(e => ['nordic', 'cutting', 'ham-slider'].includes(e.id)), 'hamstring early stage holds back Nordics and sprint drills');
const hamLate = buildPlan({ ...base, region: 'hip', condition: 'hamstring', rtsPhase: 'sport', irrit: 'low', activity: 'athlete', goals: ['sport'] }, LIB);
assert(hamLate.level === 3 && hamLate.exercises.some(e => (e.cond || []).includes('hamstring')), 'late-stage hamstring plan loads and targets hamstring');
const acl = buildPlan({ ...base, condition: 'acl', rtsPhase: 'strength', activity: 'athlete', goals: ['sport'] }, LIB);
assert(!acl.exercises.some(e => ['jump-land', 'cutting', 'hop', 'walk-run'].includes(e.id)), 'ACL strength stage avoids jumping, cutting and running');
const men = buildPlan({ ...base, condition: 'meniscus' }, LIB);
assert(!men.exercises.some(e => men.avoidIds.includes(e.id)), 'meniscus avoid list respected');
for (const c of ['hamstring', 'groin', 'pfp', 'itb', 'mtss', 'plantar', 'sapain', 'instability', 'meniscus', 'fai', 'acl']) {
  const region = { sapain: 'shoulder', instability: 'shoulder', mtss: 'ankle', plantar: 'ankle', hamstring: 'hip', groin: 'hip', fai: 'hip' }[c] || 'knee';
  const p = buildPlan({ ...base, region, condition: c, rtsPhase: 'strength' }, LIB);
  assert(p.exercises.length >= 2 && p.guideline.length > 40, c + ' produces a plan with guidance');
}

{ global.window = global.window || {}; require('./specialtests.js'); const T = window.SPECIAL_TESTS, conds = ['', 'nonspecific', 'tendon', 'oa', 'sprain', 'ligament', 'strain', 'frozen', 'radicular', 'fracture', 'hamstring', 'groin', 'acl', 'meniscus', 'pfp', 'itb', 'mtss', 'plantar', 'sapain', 'instability', 'fai'], regs = ['shoulder', 'elbowhand', 'neck', 'back', 'hip', 'knee', 'ankle'];
  if (T.length < 50 || new Set(T.map(x => x[0])).size !== T.length || !T.every(x => x.length === 11 && conds.includes(x[9]) && regs.includes(x[2]) && x[6].length >= 1)) { console.error('FAIL special tests data'); process.exit(1); } }
console.log('All checks passed');
