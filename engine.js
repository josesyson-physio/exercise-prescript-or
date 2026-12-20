/* Exercise Prescription Engine
   Turns the 23 clinical-reasoning factors (Cooper et al., JOSPT Open 2026;4(4):395-419)
   into a dosed, explainable exercise plan. Pure function: buildPlan(factors, library, opts). */
(function (root) {
  const TYPE_LABEL = { mob: 'Mobility', iso: 'Isometric', str: 'Strength', mc: 'Motor control', bal: 'Balance', func: 'Functional', aer: 'Aerobic' };

  const GUIDE = {
    oa: 'Osteoarthritis: progressive strengthening plus aerobic activity. In knee OA, about 24 sessions over 8–12 weeks was the dose most often linked to large effects; once a week showed no effect (JOSPT 2018 dosing review).',
    tendon: 'Tendinopathy: load the tendon, do not rest it. Isometrics to settle a reactive tendon, then slow heavy loading every other day, then energy-storage work for sport. Expect about 12 weeks.',
    nonspecific: 'Non-specific pain: stay active, graded activity and reassurance. Exercise type matters less than doing it consistently; pick what the patient will do.',
    sprain: 'Sprain or strain: protect early, restore range, then strength and balance (proprioception reduces re-injury after ankle sprain).',
    postop: 'Post-surgery: the surgeon protocol sets the limits. Range and activation first, loading only when tissue healing time and protocol allow.',
    fracture: 'Healed fracture: restore range and strength progressively; balance and falls risk matter in older adults.',
    ligament: 'Ligament injury: protect early, restore range and quadriceps or stabiliser strength, then balance and sport-specific loading before return to play.',
    strain: 'Muscle strain: early pain-free movement, then progressive loading of the muscle including lengthened positions; return to speed work last.',
    frozen: 'Stiff or frozen joint: gentle range work within comfort in the painful phase, then progressive stretching and strengthening as stiffness eases.',
    hamstring: 'Hamstring strain: early pain-free loading, then progressive eccentric and lengthened-position strength (such as Nordic lowers and long-lever bridges), then graded running and sprinting. Return to sport on criteria, not days.',
    groin: 'Groin (adductor) strain or groin pain: progressive adductor strengthening from isometric squeezes to Copenhagen planks, plus trunk and hip control, before kicking, sprinting and change of direction.',
    pfp: 'Patellofemoral (front of knee) pain: combined hip and knee strengthening with load modified to symptoms, plus education on load management. Avoid long rest.',
    mtss: 'Shin splints (medial tibial stress syndrome): reduce impact load, strengthen calf, soleus and foot, then return to running gradually. Rule out stress fracture if pain is focal or at rest.',
    sapain: 'Shoulder impingement or rotator cuff related pain: progressive rotator cuff and scapular loading, with overhead work reintroduced as symptoms allow.',
    instability: 'Shoulder instability or dislocation: rotator cuff and scapular strength and control, progressing into the at-risk position of the arm out and turned back, before contact or throwing.',
    itb: 'IT band (lateral knee) pain in runners: hip abductor and lateral chain strength, load management and gradual return to running volume and downhill running.',
    plantar: 'Plantar heel pain: calf and foot strengthening including high-load plantar fascia raises, stretching, footwear and load advice.',
    meniscus: 'Meniscus injury: exercise therapy first for most degenerative tears; restore range and quadriceps strength, avoid deep loaded twisting early.',
    fai: 'Hip impingement (FAI) or hip-related groin pain: hip and trunk strengthening and movement control, avoiding painful end-range flexion and rotation.',
    acl: 'ACL reconstruction rehabilitation: follow the surgeon protocol; restore full extension and quadriceps strength, then neuromuscular, running and change-of-direction training. Return to sport on criteria (strength and hop tests) and not before about 9 months in most guidance.',
    radicular: 'Disc or nerve root pain: stay active, find directions and positions that ease leg or arm symptoms, and progress loading as symptoms centralise. Refer if weakness or numbness worsens.',
  };

  const RED_FLAG_TEXT = 'Red flag reported. Do not start the plan: complete screening and refer to the doctor before exercise.';

  /* Exercises and movements to avoid or use with caution, by condition and region.
     avoid: removed from automatic selection. caution: flagged in the library and on the card. */
  const AVOID_RULES = [
    { when: f => f.condition === 'frozen' && f.irrit !== 'low', text: 'Painful phase of a stiff shoulder: avoid forceful end-range stretching; pain should settle within an hour.', caution: ['towel-ir', 'sleeper', 'cross-body'] },
    { when: f => f.condition === 'tendon' && f.region === 'knee', text: 'Patellar tendon: avoid jumping, deep loaded knee bending and tendon stretching while it is reactive; do not rest it completely.', avoid: f => f.irrit === 'low' ? [] : ['hop', 'jump-land', 'single-hop', 'decline-sq', 'lat-hop'], caution: ['goblet-sq', 'rev-lunge'] },
    { when: f => f.condition === 'tendon' && f.region === 'ankle', text: 'Achilles: if the pain is at the heel bone (insertional), keep calf raises on flat ground; avoid heel drops below step level and calf stretching.', caution: ['ecc-heel-drop', 'calf-1', 'calf-stretch', 'soleus-stretch'] },
    { when: f => f.condition === 'tendon' && f.region === 'elbowhand', text: 'Tennis elbow: avoid repeated gripping with the wrist bent back and strong wrist stretches early on.', caution: ['wext-stretch'], avoid: f => f.irrit === 'high' ? ['farmer', 'towel-wring'] : [] },
    { when: f => f.condition === 'tendon' && f.region === 'shoulder', text: 'Rotator cuff tendon: avoid repeated or loaded work above shoulder height and sleeping on the sore side while irritable.', avoid: f => f.irrit === 'low' ? [] : ['oh-press', 'band-er90', 'triceps-ext'], caution: ['sleeper', 'side-raise'] },
    { when: f => f.condition === 'radicular' && f.region === 'back', text: 'Nerve root pain: avoid any movement that sends pain further down the leg or increases numbness; use the direction that centralises it.', caution: ['knee-chest', 'child-pose', 'press-up', 'ham-stretch', 'sciatic-slider'] },
    { when: f => f.condition === 'radicular' && f.region === 'neck', text: 'Nerve root pain: avoid end-range neck extension combined with turning towards the painful arm.', caution: ['quad-neck-ext', 'prone-ext', 'median-slider', 'ulnar-slider'] },
    { when: f => f.condition === 'ligament' && f.region === 'knee', text: 'ACL injury or repair: limit open-chain knee extension to 90–45 degrees early, and avoid pivoting, cutting and landing until cleared.', caution: ['seated-kext', 'kext-weight', 'short-arc'], avoid: f => f.irrit === 'low' && f.stage === 'chronic' ? [] : ['jump-land', 'single-hop', 'lat-hop', 'hop'] },
    { when: f => f.condition === 'sprain' && f.region === 'ankle', text: 'Ankle sprain: avoid stretching into inversion and uneven ground early; tape or brace for return to sport.', avoid: f => f.irrit === 'high' ? ['lat-hop', 'hop', 'single-hop'] : [] },
    { when: f => f.condition === 'strain', text: 'Muscle strain: avoid fast or forceful stretching and sprinting until resisted testing is pain-free.', caution: ['ham-stretch', 'nordic'], avoid: f => f.irrit === 'low' ? [] : ['nordic', 'copenhagen'] },
    { when: f => f.condition === 'postop' && f.region === 'hip', text: 'Hip replacement: follow surgeon precautions; after a posterior approach, commonly avoid bending past 90 degrees, crossing the legs and turning the knee inward.', avoid: () => ['knee-chest', 'figure4', 'sl-add', 'copenhagen', 'goblet-sq', 'child-pose', 'rock-back'] },
    { when: f => f.condition === 'postop' && f.region === 'shoulder', text: 'Shoulder repair: no active lifting or resisted arm exercise until the surgeon allows; assisted range only early.', avoid: f => f.irrit === 'low' && f.stage === 'chronic' ? [] : ['oh-press', 'side-raise', 'scaption', 'knee-pushup', 'wall-pushup', 'band-er', 'band-ir', 'sl-er', 'prone-yt', 'lat-pull'] },
    { when: f => f.condition === 'postop' && f.region === 'knee', text: 'Knee replacement: avoid kneeling and twisting on the operated knee early; prioritise getting it fully straight.', avoid: () => ['rev-lunge', 'jump-land', 'single-hop', 'hop', 'lat-hop', 'nordic'] },
    { when: f => f.condition === 'hamstring', text: 'Hamstring strain: avoid fast or forceful stretching, sprinting and kicking until resisted testing is pain-free; add Nordic lowers only once walking and jogging are comfortable.', avoid: f => ['protect', 'restore'].includes(f.rtsPhase) || f.irrit === 'high' ? ['nordic', 'ham-slider', 'cutting', 'hop', 'single-hop'] : [], caution: ['ham-stretch'] },
    { when: f => f.condition === 'groin', text: 'Groin strain: avoid kicking, sprinting and sharp change of direction early; progress from adductor squeezes to short-lever then long-lever Copenhagen planks.', avoid: f => ['protect', 'restore'].includes(f.rtsPhase) || f.irrit === 'high' ? ['copenhagen', 'cutting', 'skater', 'lat-lunge'] : [] },
    { when: f => f.condition === 'pfp', text: 'Front of knee pain: limit deep loaded knee bending, long stair descents and jumping while sore; keep pain within the rule rather than resting completely.', avoid: f => f.irrit === 'high' ? ['decline-sq', 'jump-land', 'hop'] : [], caution: ['goblet-sq', 'rev-lunge', 'step-down', 'lat-lunge'] },
    { when: f => f.condition === 'mtss', text: 'Shin splints: avoid impact (running, hopping, jumping) while it hurts to walk; increase running volume gradually. Focal bone pain or pain at rest needs a stress fracture check.', avoid: f => ['protect', 'restore'].includes(f.rtsPhase) || f.irrit !== 'low' ? ['hop', 'lat-hop', 'jump-land', 'single-hop', 'skater', 'walk-run'] : [] },
    { when: f => f.condition === 'sapain', text: 'Shoulder impingement: avoid repeated painful overhead lifting and sleeping on the sore side while irritable; reintroduce overhead work gradually.', avoid: f => f.irrit === 'high' ? ['oh-press', 'band-er90', 'lat-pull'] : [], caution: ['oh-press', 'sleeper', 'triceps-ext'] },
    { when: f => f.condition === 'instability', text: 'Shoulder instability: avoid the arm out to the side and turned back (the apprehension position), contact and throwing until control and strength return.', avoid: f => f.irrit === 'low' && ['running', 'sport'].includes(f.rtsPhase) ? [] : ['band-er90', 'sleeper', 'oh-press', 'triceps-ext'], caution: ['cross-body', 'knee-pushup'] },
    { when: f => f.condition === 'itb', text: 'IT band pain: avoid downhill running and sudden mileage increases; aggressive foam rolling of the IT band is not needed.' },
    { when: f => f.condition === 'plantar', text: 'Plantar heel pain: avoid long periods barefoot on hard floors and sudden increases in walking or running early on.', avoid: f => f.irrit === 'high' ? ['hop', 'lat-hop', 'jump-land'] : [] },
    { when: f => f.condition === 'meniscus', text: 'Meniscus injury: avoid deep squatting, kneeling, and twisting or pivoting on a bent knee early. A locked knee needs urgent review.', avoid: () => ['goblet-sq', 'rev-lunge', 'jump-land', 'single-hop', 'lat-hop', 'cutting', 'skater', 'decline-sq'], caution: ['split-squat', 'prone-kflex'] },
    { when: f => f.condition === 'fai', text: 'Hip impingement: avoid deep hip bending combined with turning the knee inward, such as deep squats and pulling the knee to the chest, while it provokes pain.', avoid: () => ['knee-chest', 'figure4'], caution: ['goblet-sq', 'child-pose', 'rock-back', 'hip-march'] },
    { when: f => f.condition === 'acl', text: 'ACL reconstruction: follow the surgeon protocol; limit open-chain knee extension to 90–45 degrees early, and no running, jumping, pivoting or cutting until cleared on criteria.', caution: ['seated-kext', 'kext-weight', 'short-arc'], avoid: f => ['running', 'sport'].includes(f.rtsPhase) ? [] : ['jump-land', 'single-hop', 'lat-hop', 'hop', 'cutting', 'skater', 'walk-run'] },
    { when: f => f.condition === 'oa', text: 'Osteoarthritis: during flares avoid deep squatting and jumping; pain-monitored loading is safe and helpful.', avoid: f => f.irrit === 'high' ? ['hop', 'jump-land', 'decline-sq'] : [], caution: ['goblet-sq', 'rev-lunge'] },
    { when: f => f.condition === 'fracture', text: 'Healed fracture: do not load beyond what the treating doctor has cleared.' },
    { when: f => (f.comorb || []).includes('osteoporosis'), text: 'Osteoporosis: avoid loaded spinal bending and twisting such as sit-ups, toe touches and deep rotation stretches.', avoid: () => ['mcgill-curl'], caution: ['knee-chest', 'open-book', 'child-pose'] },
    { when: f => (f.comorb || []).includes('pregnancy'), text: 'Pregnancy: after 16 weeks avoid lying flat on the back for long, and avoid breath-holding.', caution: ['dead-bug', 'bridge', 'dnf-hold', 'short-arc', 'ham-stretch'] },
    { when: f => (f.comorb || []).some(c => c === 'bp' || c === 'cardiac'), text: 'Blood pressure or heart condition: avoid breath-holding and long heavy holds above the head.', caution: ['oh-press', 'wall-sit', 'plank'] },
    { when: f => f.irrit === 'high', text: 'High irritability: avoid anything that leaves pain worse the next morning.' },
  ];

  function avoidance(f, lvl) {
    const advice = [], avoid = new Set(), caution = new Set();
    AVOID_RULES.forEach(r => {
      if (!r.when(f, lvl)) return;
      advice.push(r.text);
      (typeof r.avoid === 'function' ? r.avoid(f) : []).forEach(id => avoid.add(id));
      (r.caution || []).forEach(id => caution.add(id));
    });
    return { advice, avoid, caution };
  }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function baseLevel(f, why) {
    let lvl = { high: 1, moderate: 2, low: 3 }[f.irrit] || 2;
    why.push(['Pain & symptoms', `Irritability ${f.irrit}, pain ${f.pain}/10 sets the starting level to ${lvl}.`]);
    if (f.stage === 'acute' && lvl > 1) { lvl = 1; why.push(['Health & injury profile', 'Acute stage, so the plan starts at level 1 (protect).']); }
    if (f.condition === 'postop' && f.stage !== 'chronic' && lvl > 1) { lvl = 1; why.push(['Health & injury profile', 'Recent surgery, so loading is held at level 1 until the protocol allows more.']); }
    if (f.pain >= 7 && lvl > 1) { lvl -= 1; why.push(['Pain & symptoms', 'Pain 7/10 or more, so one level lower.']); }
    const PHASE = { protect: 1, restore: 2, strength: 2, running: 3, sport: 3 };
    if (f.rtsPhase && PHASE[f.rtsPhase] && lvl !== PHASE[f.rtsPhase]) {
      const p = PHASE[f.rtsPhase];
      if (p < lvl) { lvl = p; why.push(['Return-to-sport stage', `Stage "${f.rtsPhase}" caps the level at ${p}.`]); }
      else if (f.irrit === 'low') { lvl = p; why.push(['Return-to-sport stage', `Stage "${f.rtsPhase}" with low irritability raises the level to ${p}.`]); }
    }
    if (f.response === 'better') { lvl += 1; why.push(['Response to last session', 'Better since last session, so progress one level.']); }
    if (f.response === 'worse') { lvl -= 1; why.push(['Response to last session', 'Worse since last session, so regress one level.']); }
    if (f.cognition === 'significant' && lvl > 2) { lvl = 2; why.push(['Cognitive factors', 'Significant cognitive difficulty, so the level is capped at 2 for safety.']); }
    if (f.age >= 75 && f.activity === 'sedentary' && lvl > 2) { lvl = 2; why.push(['Health & injury profile', 'Age 75+ and inactive, so the level is capped at 2 to start.']); }
    if (f.ptConf === 'low' && lvl > 2) { lvl = 2; why.push(['Physio confidence', 'Low confidence with this case, so the plan stays at level 2 until reviewed with a senior.']); }
    return clamp(lvl, 1, 3);
  }

  function exerciseCount(f, why) {
    const t = Number(f.timeMin) || 20;
    let n = t <= 10 ? 3 : t <= 20 ? 4 : t <= 30 ? 5 : 6;
    const reasons = [`${t} min available per day allows ${n} exercises`];
    if (f.motivation === 'low') { n -= 1; reasons.push('low motivation (−1)'); }
    if (f.adherence === 'low') { n -= 1; reasons.push('low expected adherence (−1)'); }
    if (f.relation === 'first' && n > 4) { n = 4; reasons.push('first visit (max 4)'); }
    if (f.cognition === 'mild' && n > 4) { n = 4; reasons.push('mild cognitive difficulty (max 4)'); }
    if (f.cognition === 'significant' && n > 3) { n = 3; reasons.push('significant cognitive difficulty (max 3)'); }
    n = clamp(n, 2, 6);
    why.push(['Time available', reasons.join(', ') + `: ${n} exercises.`]);
    return n;
  }

  function availableEquipment(f) {
    const map = { loop: 'band', kettlebell: 'weights', chair: 'none', mat: 'none', wall: 'none' };
    const eq = new Set(['none', ...(f.equip || []).map(x => map[x] || x)]);
    if (f.setting === 'gym') ['band', 'weights', 'step', 'gym'].forEach(e => eq.add(e));
    if (f.setting === 'clinic' && Number(f.visits) > 0) ['band', 'weights', 'step'].forEach(e => eq.add(e));
    return eq;
  }

  function wantedTypes(f, lvl) {
    const w = { mob: 1, iso: 0, str: 2, mc: 1, bal: 0, func: 1 };
    const imp = f.impair || [];
    if (imp.includes('mobility')) w.mob += 3;
    if (imp.includes('strength')) w.str += 3;
    if (imp.includes('balance')) w.bal += 4;
    if (imp.includes('control')) w.mc += 3;
    if (imp.includes('endurance')) w.func += 2;
    if (lvl === 1) { w.iso += 3; w.mob += 1; w.str -= 1; }
    if (lvl === 3) { w.str += 1; w.func += 1; }
    if (f.condition === 'tendon') w.iso += lvl === 1 ? 3 : 1;
    if (f.condition === 'oa') w.str += 2;
    if (f.condition === 'postop') { w.mob += 2; w.iso += 2; }
    if (f.condition === 'frozen') w.mob += 3;
    if (f.condition === 'radicular') { w.mc += 2; w.mob += 1; }
    if (f.condition === 'ligament') { w.str += 1; w.bal += 2; w.func += 1; }
    if (f.condition === 'strain' || f.condition === 'hamstring' || f.condition === 'groin') w.str += 2;
    if (f.condition === 'pfp' || f.condition === 'itb') { w.str += 2; w.mc += 1; }
    if (f.condition === 'mtss' || f.condition === 'plantar') { w.str += 2; w.mob += 1; }
    if (f.condition === 'sapain' || f.condition === 'instability') { w.str += 1; w.mc += 2; w.iso += 1; }
    if (f.condition === 'meniscus' || f.condition === 'acl') { w.str += 1; w.bal += 1; w.iso += 1; }
    if (f.condition === 'fai') { w.mc += 2; w.str += 1; }
    if (f.age >= 65 || (f.goals || []).includes('balance')) w.bal += 3;
    if (f.approach === 'load') w.str += 2;
    if (f.approach === 'control') w.mc += 2;
    if (f.approach === 'graded') w.func += 2;
    if (f.beliefs === 'fearful') { w.func += 1; w.mob += 1; }
    return w;
  }

  function avoidList(f) {
    const d = (f.dislikes || '').toLowerCase();
    const avoid = { pos: new Set(), words: [] };
    if (/floor|lying|lie down|get down/.test(d)) avoid.pos.add('lie');
    if (f.cognition === 'significant' || (f.age >= 80 && (f.impair || []).includes('balance'))) avoid.pos.add('lie');
    d.split(/[,;]+/).map(s => s.trim()).filter(s => s.length > 3).forEach(s => avoid.words.push(s));
    return avoid;
  }

  /* Sports injuries that span body-map regions: condition-tagged exercises may come from these neighbouring regions. */
  const NEAR = { hamstring: ['hip', 'knee', 'back'], groin: ['hip', 'knee'], itb: ['hip', 'knee'], fai: ['hip', 'back'], pfp: ['knee', 'hip'], mtss: ['ankle', 'knee'], acl: ['knee', 'hip', 'ankle'], meniscus: ['knee', 'hip'] };
  function scoreAll(f, lib, lvl, av) {
    const eq = availableEquipment(f);
    const w = wantedTypes(f, lvl);
    const avoid = avoidList(f);
    const goals = f.goals || [];
    return lib
      .filter(e => !e.manualOnly)
      .filter(e => (e.r.includes(f.region) || ((e.cond || []).includes(f.condition) && (NEAR[f.condition] || []).includes(f.region) && e.r.some(r => NEAR[f.condition].includes(r)))) && eq.has(e.eq) && e.lvl <= lvl && e.type !== 'aer')
      .filter(e => !(av && av.avoid.has(e.id)))
      .filter(e => !avoid.pos.has(e.pos))
      .filter(e => !e.sportOnly || (f.rtsPhase ? ['running', 'sport'].includes(f.rtsPhase) : (goals.includes('sport') || f.activity === 'athlete')))
      .filter(e => !avoid.words.some(wd => e.name.toLowerCase().includes(wd)))
      .filter(e => !(f.condition === 'postop' && lvl === 1 && (e.type === 'str' && e.lvl > 1)))
      .map(e => {
        let s = (w[e.type] || 0) + (e.lvl === lvl ? 3 : e.lvl === lvl - 1 ? 1 : -2);
        if (e.r[0] === f.region) s += 3;
        s += e.goals.filter(g => goals.includes(g)).length * 2;
        const cond = e.cond || ['*'];
        if (cond.includes(f.condition)) s += 6;
        else if (!cond.includes('*') && f.condition !== 'other') s -= 3;
        if (av && av.caution.has(e.id)) s -= 2;
        if (e.src === 'mine') s += 1;
        if ((f.age >= 75 || f.cognition !== 'normal') && e.pos === 'sit') s += 1;
        return { ex: e, score: s };
      })
      .sort((a, b) => b.score - a.score || a.ex.id.localeCompare(b.ex.id));
  }

  function pick(scored, n, opts) {
    const keep = new Set(opts.pinned || []);
    const drop = new Set(opts.removed || []);
    const chosen = scored.filter(s => keep.has(s.ex.id));
    const perType = {};
    chosen.forEach(s => perType[s.ex.type] = (perType[s.ex.type] || 0) + 1);
    for (const s of scored) {
      if (chosen.length >= n) break;
      if (drop.has(s.ex.id) || chosen.includes(s)) continue;
      const cap = s.ex.type === 'bal' && !((opts.balanceFocus)) ? 1 : 2;
      if ((perType[s.ex.type] || 0) >= cap) continue;
      chosen.push(s); perType[s.ex.type] = (perType[s.ex.type] || 0) + 1;
    }
    for (const s of scored) { if (chosen.length >= n) break; if (!chosen.includes(s) && !drop.has(s.ex.id)) chosen.push(s); }
    return chosen.map(s => s.ex);
  }

  function dose(e, lvl, f) {
    const cardiac = (f.comorb || []).some(c => c === 'cardiac' || c === 'bp');
    const breath = cardiac ? ' Breathe out on effort, no breath-holding.' : '';
    const tendon = f.condition === 'tendon';
    let d, freq;
    switch (e.type) {
      case 'mob': d = ['10 slow reps', '2 × 12 reps', '2 × 15 reps, 5 s at end range'][lvl - 1]; freq = 'Daily, 1–2 times'; break;
      case 'iso': d = tendon ? (lvl === 1 ? '5 × 45 s hold at about 70% effort, 2 min rest' : '4 × 45 s hold, heavier') : ['5 × 20–30 s hold, gentle effort', '4 × 45 s hold, moderate effort', '4 × 45 s hold, firm effort'][lvl - 1]; freq = tendon && lvl === 1 ? 'Daily, can repeat for pain relief' : 'Daily'; break;
      case 'mc': d = ['2 × 8 slow reps', '3 × 8 slow reps, 3 s hold', '3 × 10, add load or speed'][lvl - 1]; freq = 'Daily'; break;
      case 'bal': d = ['3 × 20–30 s each leg, near support', '3 × 30 s each leg', '3 × 30 s, eyes closed or on cushion, support nearby'][lvl - 1]; freq = 'Daily'; break;
      default:
        if (tendon && lvl >= 2 && e.type === 'str') { d = '4 × 8, 3 s up and 3 s down, heavy enough that 8 is hard'; freq = 'Every other day'; break; }
        d = ['2 × 10, easy (effort 4–5/10)', '3 × 10–12, last 2 reps hard (effort 6–7/10)', '3 × 6–10, heavy (effort 7–8/10), 3 s lowering'][lvl - 1];
        freq = lvl === 1 ? 'Daily' : '3 days a week, rest day between';
    }
    return { dose: d + (e.type === 'str' || e.type === 'func' || e.type === 'iso' ? breath : ''), freq };
  }

  function painRule(f) {
    const allow = { high: 2, moderate: 3, low: 5 }[f.irrit] || 3;
    return `Pain up to ${allow}/10 during exercise is acceptable if it settles within 24 hours and is not worse the next morning. If it is, drop one level or halve the reps for 2 days.`;
  }

  function activityPlan(f) {
    const cardiac = (f.comorb || []).some(c => c === 'cardiac' || c === 'bp');
    const lowImpact = ['knee', 'hip', 'ankle'].includes(f.region) && (f.pain >= 5 || f.condition === 'oa' || (f.comorb || []).includes('obesity'));
    const mode = lowImpact ? 'walking, cycling or pool exercise' : 'brisk walking';
    let p = {
      sedentary: `Start with 10 minutes of ${mode} on 5 days; add 5 minutes each week towards 150 minutes a week.`,
      occasional: `${mode[0].toUpperCase() + mode.slice(1)} for 20–30 minutes on 5 days (150 minutes a week).`,
      regular: 'Keep the current activity; reduce volume by about a third during a flare rather than stopping.',
      athlete: 'Continue modified training that stays within the pain rule; build back to full training through the plan.',
    }[f.activity] || '';
    p += cardiac ? ' Keep effort at "can talk, can\'t sing" (Borg 11–13).' : ' Moderate effort: breathing faster but able to talk.';
    if (f.social === 'group') p += ' Suggest a walking group or class.';
    if (f.social === 'family') p += ' Invite a family member to join the walk.';
    return p;
  }

  function precautions(f) {
    const out = [];
    const c = f.comorb || [];
    if (c.includes('diabetes')) out.push('Diabetes: check feet daily; if on insulin, check glucose before exercise and carry a quick snack.');
    if (c.includes('bp')) out.push('High blood pressure: avoid breath-holding and long heavy holds overhead; stop if dizzy or headache.');
    if (c.includes('cardiac')) out.push('Heart condition: keep to moderate effort (Borg 11–13); stop for chest pain, unusual breathlessness or palpitations.');
    if (c.includes('osteoporosis')) out.push('Osteoporosis: avoid loaded end-range spinal bending and twisting; include balance and progressive strength.');
    if (c.includes('obesity')) out.push('High body weight: favour low-impact options and supported positions at first.');
    if (c.includes('pregnancy')) out.push('Pregnancy: avoid lying flat on the back after 16 weeks; follow obstetric advice.');
    if (f.cognition !== 'normal') out.push('Cognition: give a picture handout, demonstrate each exercise and have the patient teach it back.');
    if (f.restrict) out.push('Referrer restrictions: ' + f.restrict);
    return out;
  }

  function adherenceTips(f, goalText) {
    const t = [];
    if (goalText) t.push(`Link each exercise to the goal: "${goalText}". Ask the patient to say why each one matters.`);
    if (f.motivation === 'low' || f.adherence === 'low') t.push('Short sessions attached to a daily habit (after brushing teeth, before tea). Send a WhatsApp check-in on day 3.');
    if (f.adherence !== 'high') t.push('Give a simple tick-box log and check it at review.');
    if (f.social === 'alone') t.push('Lives alone: agree a fixed time of day and set a phone reminder.');
    if (f.social === 'family' || f.cognition !== 'normal') t.push('Involve a family member or carer to supervise and encourage.');
    if (f.timeMin <= 10) t.push('Split into 2 mini-sessions of 5 minutes if that is easier.');
    return t;
  }

  function education(f) {
    const t = [];
    if (f.beliefs === 'fearful') t.push('Hurt does not mean harm: some discomfort is safe. Start with movements the patient fears least and build up (graded exposure).');
    if (f.beliefs === 'unsure') t.push('Explain what each exercise does and what a normal response feels like.');
    if (f.emotion === 'anxious') t.push('Anxious: give clear reassurance and a simple plan; avoid threatening words like "wear and tear" or "damage".');
    if (f.emotion === 'low') t.push('Low mood: set very small wins, praise effort; if low mood persists, suggest the GP or a counsellor.');
    if (f.emotion === 'frustrated') t.push('Frustrated: acknowledge the setback and show a clear route to the next milestone.');
    if (['running', 'sport'].includes(f.rtsPhase)) t.push('Return to sport on criteria, not time alone: full pain-free range, strength about 90% of the other side, hop and sport-specific tests without symptoms, and the athlete feeling confident.');
    if (f.expect === 'quick') t.push(`Set a realistic timeline: ${f.condition === 'tendon' ? 'tendons usually need about 12 weeks' : f.condition === 'oa' ? 'expect meaningful change after 8–12 weeks' : 'most improvement comes over 6–12 weeks'} of consistent exercise.`);
    if (f.expect === 'pessimistic') t.push('Pessimistic: share examples of expected progress and measure one simple test each visit to show change.');
    return t;
  }

  const GOAL_TEXT = { walk: 'walk longer', stairs: 'climb stairs', sit2stand: 'get up from a chair', lift: 'lift and carry', reach: 'reach overhead', desk: 'work at a desk comfortably', sport: 'return to sport', sleep: 'sleep without pain', balance: 'improve balance' };

  function buildPlan(f, lib, opts) {
    opts = opts || {};
    const why = [];
    const URGENT = { cauda: 'Possible cauda equina: send for same-day emergency assessment. Do not start exercise.', dvt: 'Possible DVT: urgent same-day medical review before any exercise.', chest: 'Chest pain or breathlessness on effort: stop and arrange urgent medical review.', fracture: 'Suspected fracture: immobilise and refer for imaging before exercise.' };
    const rf = f.redflags || [], urgent = rf.filter(k => URGENT[k]).map(k => URGENT[k]);
    const flags = rf.length ? [...urgent, RED_FLAG_TEXT] : [];
    if (Number(f.age) > 0 && Number(f.age) < 16) flags.push('Client is under 16. Exercise Prescriptor is designed for adults; use paediatric assessment and dosing instead.');
    const lvl = clamp(baseLevel(f, why) + (opts.levelShift || 0), 1, 3);
    if (opts.levelShift) why.push(['Your adjustment', `You moved the level ${opts.levelShift > 0 ? 'up' : 'down'} to ${lvl}.`]);
    const n = clamp(exerciseCount(f, why) + (opts.countShift || 0), 1, 8);
    const av = avoidance(f, lvl);
    const scored = scoreAll(f, lib, lvl, av);
    const balanceFocus = (f.impair || []).includes('balance') && (f.age >= 65 || (f.goals || []).includes('balance'));
    const inScored = new Set(scored.map(s => s.ex.id));
    const forced = (opts.pinned || []).filter(id => !inScored.has(id) && !av.avoid.has(id)).map(id => lib.find(x => x.id === id)).filter(Boolean);
    const picked = pick(scored, Math.max(0, n - forced.length), Object.assign({ balanceFocus }, opts)).concat(forced);
    const goalsList = (f.goals || []).map(g => GOAL_TEXT[g]).filter(Boolean);
    const goalText = f.goalCustom ? f.goalCustom : goalsList.slice(0, 2).join(' and ');

    const exercises = picked.map(e => Object.assign({}, e, dose(e, lvl, f), e.customDose ? { dose: e.customDose } : {}, e.customFreq ? { freq: e.customFreq } : {}, {
      typeLabel: TYPE_LABEL[e.type],
      forGoal: e.goals.filter(g => (f.goals || []).includes(g)).map(g => GOAL_TEXT[g]),
    }));

    // Factors not already explained above
    why.push(['Exam impairments', (f.impair || []).length ? `Prioritised: ${(f.impair || []).join(', ')}.` : 'No specific impairment selected; balanced plan.']);
    why.push(['Goals & functional demands', goalText ? `Exercises that train "${goalText}" are ranked higher.` : 'No goal chosen; add one so the plan is task-specific.']);
    why.push(['Access to resources', `Equipment used: ${[...availableEquipment(f)].join(', ')}.` + ((f.equipCustom || []).length ? ` Also at home: ${f.equipCustom.join(', ')} (not in the library yet; adapt by hand).` : '')]);
    if (f.approach !== 'mixed') why.push(['Preferred approach', `Weighted towards ${{ load: 'loading and strength', control: 'motor control', graded: 'graded functional activity' }[f.approach]}.`]);
    if (f.dislikes) why.push(['Patient preferences', `Avoided: ${f.dislikes}.`]);
    why.push(['Guideline basis', f.guideMode === 'guideline' ? 'Guideline-led dosing, no extra progression beyond the rules.' : 'Guideline dosing blended with your judgement; use Level ± to adjust.']);

    const review = (f.irrit === 'high' || f.relation === 'first' || f.adherence === 'low' || f.response === 'worse') ? '1 week' : '2 weeks';
    const DAY = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
    const days = (f.visitDays || []).map(d => DAY[d]).filter(Boolean);
    const visitsNote = days.length ? `Clinic on ${days.join(', ')}; home programme on the other days.`
      : Number(f.visits) === 0 ? 'Home programme only; review by call or video.'
      : `${f.visits} supervised session${f.visits > 1 ? 's' : ''} a week; home programme on other days.`;

    const progress = lvl < 3
      ? 'Progress one level when the current dose feels easy (effort under 5/10) for 2 sessions and pain stays within the rule.'
      : 'Progress load by about 5–10% when the top of the rep range is reached with good form.';
    const regress = 'Regress one level or halve the reps if pain stays above the rule the next morning, or form breaks down.';

    const checklist = (f.ptExp === 'junior' || f.ptConf === 'low' || f.ptKnow === 'basic') ? [
      'Red flags screened and documented',
      'Exercise demonstrated and patient performed it back correctly',
      'Pain rule explained in the patient\'s own words',
      'Discuss this case with a senior before progressing beyond level 2',
    ] : [];

    return {
      level: lvl, levelName: ['Protect', 'Build', 'Load'][lvl - 1], flags,
      eligibleIds: scored.map(x => x.ex.id),
      avoid: av.advice, avoidIds: [...av.avoid], cautionIds: [...av.caution],
      guideline: f.condition === 'other'
        ? `Other ${f.conditionCat || 'musculoskeletal'} condition${f.conditionOther ? ': ' + f.conditionOther : ''}. No condition-specific rule is built in, so general musculoskeletal dosing applies; check it against current guidance for this condition.`
        : (GUIDE[f.condition] || GUIDE.nonspecific),
      exercises, alternatives: scored.map(s => s.ex).filter(e => !picked.includes(e)).slice(0, 6),
      activity: activityPlan(f), painRule: painRule(f), progress, regress,
      precautions: precautions(f), adherence: adherenceTips(f, goalText), education: education(f),
      review, visitsNote, checklist, goalText, why,
    };
  }

  /* Library browsing helper: does this exercise suit the client? */
  function suitability(e, f, plan) {
    if ((plan.avoidIds || []).includes(e.id)) return 'avoid';
    if ((plan.cautionIds || []).includes(e.id)) return 'caution';
    if (!e.r.includes(f.region)) return 'other';
    if (e.lvl > plan.level) return 'harder';
    return 'fits';
  }
  function doseFor(e, lvl, f) { return dose(e, lvl, f); }

  const api = { buildPlan, suitability, doseFor, TYPE_LABEL, GOAL_TEXT, GUIDE, RULES: AVOID_RULES.map(r => r.text) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RxEngine = api;
})(this);

