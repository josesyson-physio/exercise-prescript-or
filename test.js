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

{ global.window = global.window || {}; require('./lang.js'); const L = window.EP_LANG, keys = ["10 minutes", "20 minutes", "30 minutes", "45 minutes or more", "A recent bad fall or accident", "All done for today. Well done.", "All done today", "Ankle or foot", "At home", "At the clinic", "Back", "Back or spine", "Balance", "Before your visit", "Calf swelling, warm and red", "Carrying shopping", "Chest pain or breathlessness on effort", "Climbing stairs", "Copied. Paste it into WhatsApp to your physiotherapist.", "Desk work", "Do any of these apply to you now?", "Do you think exercise will help?", "Done", "Easily, and it takes days to settle", "Elbow, wrist or hand", "Every day", "Exercise names and instructions are in English, as written by your physiotherapist.", "Fairly keen", "Family who can help", "Fever or feeling unwell", "Finish", "For example: walk to the temple without stopping", "Frustrated", "Goal", "Gym", "Hip or groin", "History of cancer", "Hold again", "Hold complete. Rest, then go again.", "How active are you now?", "How easily does it flare up?", "How have you been feeling about it?", "How keen are you to do exercises at home?", "How much pain do you have right now?", "How much time can you give each day?", "How quickly do you expect to get better?", "I doubt it will get better", "I enjoy exercising with others", "I live alone", "I train for sport", "I worry it may make it worse", "In a few weeks, step by step", "In a group class", "Knee", "Lift and carry", "Losing weight without trying", "Low", "Mostly sitting", "My answers", "My answers before my physiotherapy visit:", "Neck", "Next", "Next review", "No pain", "None of these", "Not sure", "Not very", "Numbness around the groin, or new problems with bladder or bowel", "Pain rule", "Please contact your physiotherapist before you start any exercise.", "Prescribed by", "Question", "Rarely, and it settles quickly", "Reach overhead", "Regularly active", "Reset today", "Rise from a chair", "Send answers on WhatsApp", "Send today\u2019s check-in", "Send your answers to your physiotherapist so they can plan your care.", "Set done", "Settled", "Severe pain at night that does not ease in any position", "Shoulder", "Sitting for an hour", "Sleep", "Sometimes active", "Sometimes, it settles within a day", "Sport", "Stairs", "Start hold", "Stop and contact your physiotherapist if pain is much worse, or if you feel unwell. Your ticks stay on this phone only.", "Thank you", "There are no right or wrong answers. Skip any question you prefer not to answer.", "Three activities you find hard because of this problem", "Today\u2019s exercises", "Very keen", "Very quickly", "Walk longer", "What do you want to get back to?", "Where is the main problem?", "Where would you like to exercise?", "Who is with you at home?", "Worried", "Worst pain", "Write each activity, then rate how well you can do it now: 0 = cannot do it, 10 = as well as before the problem.", "Yes", "Your answers go only to the person you send them to. Nothing is stored online.", "Your goal in your own words", "day streak"];
  for (const [lg, d] of Object.entries(L)) { const miss = keys.filter(k => !d[k]); if (miss.length) { console.error('FAIL lang ' + lg + ' missing: ' + miss.slice(0, 5).join(' | ')); process.exit(1); } } }


const seated = LIB.filter(e => e.manualOnly);
assert.strictEqual(seated.length, 6);
for (const e of seated) {
  const info = { ...base, region: e.r[0], condition: 'other' };
  assert(!buildPlan(info, LIB).eligibleIds.includes(e.id));
  assert(buildPlan(info, LIB, { pinned: [e.id] }).exercises.some(x => x.id === e.id));
}
const protectedKnee = buildPlan({ ...base, condition: 'acl', rtsPhase: 'early' }, LIB, { pinned: ['single-hop'] });
assert(protectedKnee.avoidIds.includes('single-hop'));
assert(!protectedKnee.exercises.some(x => x.id === 'single-hop'));
const homeKnee = buildPlan({ ...base, setting: 'home', equip: [] }, LIB);
assert(homeKnee.eligibleIds.every(id => {
  const e = LIB.find(x => x.id === id);
  return e.eq === 'none' && e.lvl <= homeKnee.level && !homeKnee.avoidIds.includes(id);
}));

const { angle } = require('./capture.js');
const points = (x,y)=>[{x:3,y:0},{x:0,y:0},{x,y}];
assert.strictEqual(angle(points(0,4)),90);
assert.strictEqual(angle(points(-5,0)),180);
assert.strictEqual(angle(points(-5,0),'straight'),0);
assert.strictEqual(angle(points(5,0)),0);
assert.strictEqual(angle(points(2,-2),'straight'),135);
assert.strictEqual(angle(points(0,0)),null);
assert.strictEqual(angle([]),null);
console.log('All checks passed');
