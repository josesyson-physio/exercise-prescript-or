{
/* Student mode is paused for now: everyone uses the physiotherapist app. Set STUDENTS_ON to true to bring it back. */
const STUDENTS_ON = false;
const LIB = window.EX_LIBRARY, Rx = window.RxEngine;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const buzz = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

/* Questions. n = factor number from Cooper et al., JOSPT Open 2026 (23 factors, 4 categories). */
const Q = {
  condition:{ n:1, label:'Condition', t:'one', groups:[['Orthopaedic: joints, spine and soft tissue', [['nonspecific','Non-specific pain'],['tendon','Tendinopathy'],['oa','Osteoarthritis'],['sprain','Ligament sprain'],['ligament','Ligament tear (ACL, MCL)'],['strain','Muscle strain'],['frozen','Frozen or stiff joint'],['radicular','Disc or nerve root pain'],['postop','Post-surgery'],['fracture','Healed fracture']]], ['Sports injuries', [['hamstring','Hamstring strain'],['groin','Groin or adductor strain'],['acl','ACL reconstruction rehab'],['meniscus','Meniscus injury'],['pfp','Runner’s knee (patellofemoral pain)'],['itb','IT band pain'],['mtss','Shin splints'],['plantar','Plantar heel pain'],['sapain','Shoulder impingement or cuff pain'],['instability','Shoulder instability or dislocation'],['fai','Hip impingement (FAI)']]], ['Something else', [['other','Other']]]] },
  rtsPhase:{ n:1, label:'Return-to-sport stage', hint:'Where the athlete is now; it sets how hard the plan can be', t:'one', o:[['protect','1 Protect'],['restore','2 Restore movement'],['strength','3 Strength and control'],['running','4 Running and drills'],['sport','5 Back to sport']] },
  conditionCat:{ n:1, label:'Type of condition', hint:'Exercise Prescriptor covers orthopaedic and sports conditions only', t:'one', o:[['orthopaedic','Orthopaedic (joints, spine, soft tissue)'],['sports','Sports injury']] },
  conditionOther:{ n:1, label:'Name the condition', t:'text', ph:'Plantar fasciitis' },
  stage:{ n:1, label:'Stage', t:'one', o:[['acute','Acute, under 2 wk'],['subacute','Subacute, 2–12 wk'],['chronic','Chronic, 12 wk+']] },
  age:{ n:1, label:'Age', t:'num' },
  comorb:{ n:1, label:'Other health conditions', t:'many', o:[['diabetes','Diabetes'],['bp','High BP'],['cardiac','Heart condition'],['osteoporosis','Osteoporosis'],['obesity','High body weight'],['pregnancy','Pregnancy']] },
  redflags:{ n:1, label:'Red flags', t:'many', stop:true, o:[['night','Unrelenting night pain'],['weight','Unexplained weight loss'],['cauda','Bladder, bowel or saddle numbness'],['fever','Fever or unwell'],['neuro','Worsening weakness or numbness'],['fracture','Suspected fracture'],['cancer','History of cancer with new pain'],['dvt','Calf swelling, warmth or redness'],['chest','Chest pain or breathlessness on effort'],['trauma','Recent major trauma or fall'],['steroid','Long-term steroid use']] },
  cognition:{ n:2, label:'Understanding and memory', t:'one', o:[['normal','No concerns'],['mild','Some difficulty'],['significant','Needs carer support']] },
  impair:{ n:3, label:'Found on examination', t:'many', o:[['mobility','Reduced mobility'],['strength','Weakness'],['balance','Poor balance'],['control','Poor movement control'],['endurance','Low endurance']] },
  pain:{ n:4, label:'Pain today', t:'slider' },
  irrit:{ n:4, label:'Irritability', hint:'How easily it flares and how long it takes to settle', t:'one', o:[['low','Low'],['moderate','Moderate'],['high','High']] },
  motivation:{ n:5, label:'Motivation', t:'one', o:[['low','Low'],['medium','Medium'],['high','High']] },
  emotion:{ n:6, label:'How they are feeling', t:'one', o:[['calm','Settled'],['anxious','Anxious'],['low','Low mood'],['frustrated','Frustrated']] },
  beliefs:{ n:7, label:'Beliefs about exercise', t:'one', o:[['confident','Sure it helps'],['unsure','Unsure'],['fearful','Afraid of harm']] },
  timeMin:{ n:8, label:'Time they can give each day', t:'one', o:[['10','10 min'],['20','20 min'],['30','30 min'],['45','45 min+']] },
  activity:{ n:9, label:'Current activity', t:'one', o:[['sedentary','Mostly sitting'],['occasional','Sometimes active'],['regular','Regularly active'],['athlete','Trains for sport']] },
  social:{ n:10, label:'Support at home', t:'one', o:[['alone','Lives alone'],['family','Family support'],['group','Enjoys a group']] },
  expect:{ n:13, label:'Expectations of recovery', t:'one', o:[['realistic','Realistic'],['quick','Wants a quick fix'],['pessimistic','Pessimistic']] },
  goals:{ n:12, label:'What they want to get back to', t:'many', o:[['walk','Walk longer'],['stairs','Stairs'],['sit2stand','Rise from a chair'],['lift','Lift and carry'],['reach','Reach overhead'],['desk','Desk work'],['sport','Sport'],['sleep','Sleep'],['balance','Balance']] },
  goalCustom:{ n:12, label:'Their goal in their words', hint:'Optional; it appears on their plan', t:'text', ph:'Walk to the temple without stopping' },
  setting:{ n:11, label:'Where they like to exercise', t:'one', o:[['home','Home'],['gym','Gym'],['clinic','Clinic, supervised'],['group','Group class']] },
  dislikes:{ n:11, label:'Anything they dislike', hint:'For example floor exercises, bands, squats', t:'text', ph:'Floor exercises' },
  equip:{ n:23, label:'Equipment at home', hint:'Tap all they have; add anything missing below', t:'many', o:[['band','Resistance band'],['loop','Loop band'],['weights','Dumbbells or water bottles'],['kettlebell','Kettlebell'],['step','Step or stair'],['ball','Swiss ball'],['roller','Foam roller'],['cushion','Balance cushion'],['mat','Exercise mat'],['chair','Sturdy chair'],['wall','Clear wall space'],['gym','Gym access']] },
  visitDays:{ n:23, label:'Clinic visit days', hint:'Tap the days they will come in; leave all off for a home-only plan', t:'many', o:[['mon','Mon'],['tue','Tue'],['wed','Wed'],['thu','Thu'],['fri','Fri'],['sat','Sat'],['sun','Sun']] },
  ptExp:{ n:14, label:'Your experience', t:'one', o:[['junior','Under 2 yr'],['mid','2–5 yr'],['senior','5 yr+']] },
  ptKnow:{ n:15, label:'Your knowledge of this condition', t:'one', o:[['basic','Basic'],['good','Good'],['specialist','Specialist']] },
  ptConf:{ n:16, label:'Your confidence with this case', t:'one', o:[['low','Low'],['medium','Medium'],['high','High']] },
  approach:{ n:17, label:'Your preferred approach', t:'one', o:[['mixed','Mixed'],['load','Loading'],['control','Motor control'],['graded','Graded activity']] },
  adherence:{ n:18, label:'Will they stick to it?', t:'one', o:[['low','Unlikely'],['medium','Partly'],['high','Very likely']] },
  guideMode:{ n:19, label:'Guidelines', t:'one', o:[['guideline','Follow guideline dosing'],['blend','Blend with my judgement']] },
  response:{ n:20, label:'Since the last session', t:'one', o:[['first','First session'],['better','Better'],['same','Same'],['worse','Worse']] },
  referral:{ n:21, label:'Referral', t:'one', o:[['self','Self-referred'],['doctor','Doctor'],['surgeon','Surgeon protocol']] },
  restrict:{ n:21, label:'Restrictions from the referrer', t:'text', ph:'No weight-bearing until week 6' },
  relation:{ n:22, label:'Your relationship', t:'one', o:[['first','First visit'],['building','A few visits'],['established','Well established']] },
};

Q.condition.o = Q.condition.groups.flatMap(g => g[1]);
const SPORT_CONDS = Q.condition.groups[1][1].map(o => o[0]);
const STEPS = [
  { key:'start', label:'Client', title:'Who are we treating?', lead:'Tap the area on the body, or start from a typical case and change only what differs.' },
  { key:'body', label:'Body', title:'Condition and symptoms', lead:'What you found today. Red flags are checked first.', qs:['condition','conditionCat','conditionOther','rtsPhase','stage','age','irrit','pain','impair','comorb','cognition'] },
  { key:'mind', label:'Mind & life', title:'Mind and daily life', lead:'These decide how much they will actually do at home.', qs:['motivation','emotion','beliefs','expect','timeMin','activity','social'] },
  { key:'goals', label:'Goals', title:'Goals and preferences', lead:'Exercises that train these goals are ranked first.', qs:['goals','goalCustom','setting','dislikes','equip','visitDays'] },
  { key:'you', label:'You & care', title:'You and the care context', lead:'Your experience and setting shape how bold the plan is.', qs:['ptExp','ptKnow','ptConf','approach','adherence','guideMode','response','referral','restrict','relation'] },
];

const REGIONS = [['neck','Neck'],['shoulder','Shoulder'],['elbowhand','Elbow & hand'],['back','Low back'],['hip','Hip'],['knee','Knee'],['ankle','Ankle & foot']];

const DEFAULTS = { name:'', region:'', condition:'nonspecific', assess:null, tests:null, painType:[], stage:'subacute', age:45, comorb:[], redflags:[], spots:[], circles:[], cognition:'normal', impair:[], pain:4, irrit:'moderate', motivation:'medium', emotion:'calm', beliefs:'unsure', timeMin:'20', activity:'occasional', social:'family', setting:'home', dislikes:'', goals:[], goalCustom:'', expect:'realistic', ptExp:'mid', ptKnow:'good', ptConf:'medium', approach:'mixed', adherence:'medium', guideMode:'blend', response:'first', referral:'self', restrict:'', relation:'first', equip:[], equipCustom:[], visitDays:['mon'], conditionCat:'', conditionOther:'', rtsPhase:'', consent:false };

const CASES = [
  ['hamstring','Hamstring strain','Footballer, week 2', { region:'hip', condition:'hamstring', stage:'subacute', age:22, impair:['strength'], pain:3, irrit:'moderate', activity:'athlete', motivation:'high', goals:['sport'], rtsPhase:'strength', setting:'gym', timeMin:'30', equip:['band','weights','step'] }],
  ['acl','ACL reconstruction','Month 4, wants to play', { region:'knee', condition:'acl', stage:'subacute', age:24, impair:['strength','balance','control'], pain:2, irrit:'low', activity:'athlete', motivation:'high', goals:['sport','stairs'], rtsPhase:'strength', referral:'surgeon', restrict:'Follow surgeon protocol; no pivoting before clearance.', expect:'quick', setting:'gym', timeMin:'45', equip:['band','weights','step','gym'], visitDays:['mon','wed','fri'] }],
  ['pfp','Runner’s knee','10K runner', { region:'knee', condition:'pfp', stage:'chronic', age:30, impair:['strength','control'], pain:4, irrit:'moderate', activity:'regular', goals:['sport','stairs'], rtsPhase:'strength', equip:['band','step'] }],
  ['shins','Shin splints','Army aspirant runner', { region:'ankle', condition:'mtss', stage:'subacute', age:20, impair:['strength'], pain:4, irrit:'moderate', activity:'athlete', goals:['sport','walk'], rtsPhase:'restore', equip:['step'] }],
  ['instab','Shoulder dislocation','Fast bowler, week 6', { region:'shoulder', condition:'instability', stage:'subacute', age:21, impair:['strength','control'], pain:2, irrit:'low', activity:'athlete', motivation:'high', goals:['sport','reach'], rtsPhase:'strength', equip:['band','weights','ball'] }],
  ['groin','Groin strain','Kabaddi player', { region:'hip', condition:'groin', stage:'subacute', age:23, impair:['strength'], pain:3, irrit:'moderate', activity:'athlete', goals:['sport'], rtsPhase:'restore', timeMin:'30' }],
  ['knee-oa','Knee osteoarthritis','Older adult, stairs', { region:'knee', condition:'oa', stage:'chronic', age:66, comorb:['diabetes'], impair:['strength','balance'], pain:5, activity:'sedentary', goals:['stairs','walk','sit2stand'], expect:'quick', equip:['band'] }],
  ['lbp','Low back pain','Desk worker, fearful', { region:'back', stage:'chronic', age:34, impair:['control','endurance'], irrit:'low', activity:'sedentary', beliefs:'fearful', emotion:'anxious', goals:['desk','lift','sleep'], timeMin:'10' }],
  ['shoulder','Shoulder tendinopathy','Overhead athlete', { region:'shoulder', condition:'tendon', age:27, impair:['strength','control'], pain:3, activity:'athlete', motivation:'high', goals:['sport','reach'], setting:'gym', timeMin:'45', equip:['band','weights','gym'] }],
  ['ankle','Ankle sprain','Recreational runner', { region:'ankle', condition:'sprain', age:29, impair:['balance','mobility','strength'], pain:3, irrit:'low', activity:'regular', goals:['sport','walk'], equip:['band','step'] }],
  ['elbow','Tennis elbow','Office worker', { region:'elbowhand', condition:'tendon', stage:'chronic', age:42, impair:['strength'], pain:5, goals:['desk','lift'], equip:['weights','band'] }],
  ['neck','Neck pain','IT professional', { region:'neck', stage:'chronic', age:31, impair:['mobility','control'], irrit:'low', activity:'sedentary', goals:['desk','sleep'], timeMin:'10', equip:['band'] }],
  ['tkr','Knee replacement','Week 3 after surgery', { region:'knee', condition:'postop', age:68, impair:['mobility','strength','balance'], pain:5, activity:'sedentary', goals:['walk','stairs','sit2stand'], referral:'surgeon', restrict:'Follow surgeon protocol; walker until cleared.', visitDays:['mon','wed','fri'] }],
];

let f = { ...DEFAULTS }, touched = new Set(), step = 0, opts = { pinned:[], removed:[], levelShift:0, countShift:0 }, plan = null, caseKey = '';
/* ---------- Secure storage. Health data never leaves this device.
   Without a passcode: browser storage. With a passcode: one AES-GCM 256 encrypted blob,
   key derived with PBKDF2-SHA-256 (310,000 iterations, random salt); the key is never stored. ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const LS = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch {} } };
const Vault = {
  db: { clients: {}, mylib: [], favs: [] }, key: null, locked: false, autoMin: 5,
  enabled() { return !!LS.get('rx-vault'); },
  readPlain() {
    const p = (k, d) => { try { return JSON.parse(LS.get(k) || d); } catch { return JSON.parse(d); } };
    this.db = { clients: p('rx-clients', '{}'), mylib: p('rx-mylib', '[]'), favs: p('rx-favs', '[]'), templates: p('rx-templates', '[]') };
  },
  async derive(pin, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  },
  async writeVault(salt) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, enc.encode(JSON.stringify(this.db)));
    if (this.wraps) return LS.set('rx-vault', JSON.stringify({ v: 2, ...this.wraps, iv: b64(iv), ct: b64(ct), auto: this.autoMin }));
    return LS.set('rx-vault', JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), ct: b64(ct), auto: this.autoMin }));
  },
  /* v2: a random data key, wrapped once with the passcode and once with the backup key */
  async wrap(raw, secret) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), kek = await this.derive(secret, salt); return { salt: b64(salt), iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kek, raw)) }; },
  async unwrap(w, secret) { const kek = await this.derive(secret, unb64(w.salt)); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(w.iv) }, kek, unb64(w.ct))); },
  async useRaw(raw) { this.raw = raw; this.key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); },
  newBackupKey() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(24)); return Array.from(r, x => A[x % 32]).join('').match(/.{4}/g).join('-'); },
  normKey: k => String(k).toUpperCase().replace(/[^A-Z0-9]/g, ''),
  async create(pin) {
    const raw = crypto.getRandomValues(new Uint8Array(32)), bk = this.newBackupKey();
    this.wraps = { p: await this.wrap(raw, pin), b: await this.wrap(raw, this.normKey(bk)) };
    await this.useRaw(raw); this.locked = false;
    if (!(await this.writeVault())) throw new Error('This browser blocks storage.');
    ['rx-clients', 'rx-mylib', 'rx-favs', 'rx-templates'].forEach(k => LS.del(k));
    return bk;
  },
  async upgradeV1(pin) { if (!this.key || this.wraps) return null; const raw = crypto.getRandomValues(new Uint8Array(32)), bk = this.newBackupKey(); this.wraps = { p: await this.wrap(raw, pin), b: await this.wrap(raw, this.normKey(bk)) }; await this.useRaw(raw); await this.writeVault(); return bk; },
  async rekeyBackup() { if (!this.raw) throw new Error('Unlock first.'); const bk = this.newBackupKey(); this.wraps.b = await this.wrap(this.raw, this.normKey(bk)); await this.writeVault(); return bk; },
  async changePin(pin) { if (!this.raw) throw new Error('Unlock first.'); this.wraps.p = await this.wrap(this.raw, pin); await this.writeVault(); },
  async openV2(v, secret, which) {
    const raw = await this.unwrap(which === 'b' ? v.b : v.p, which === 'b' ? this.normKey(secret) : secret);
    await this.useRaw(raw); this.wraps = { p: v.p, b: v.b };
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, this.key, unb64(v.ct));
    return JSON.parse(dec.decode(pt));
  },
  save() {
    if (this.enabled()) { if (!this.key) return false; const v = JSON.parse(LS.get('rx-vault')); this.writeVault(v.salt ? unb64(v.salt) : null); return true; }
    return LS.set('rx-clients', JSON.stringify(this.db.clients)) && LS.set('rx-mylib', JSON.stringify(this.db.mylib)) && LS.set('rx-favs', JSON.stringify(this.db.favs)) && LS.set('rx-templates', JSON.stringify(this.db.templates || []));
  },
  async unlock(pin, which = 'p') {
    const wait = Number(LS.get('rx-vault-wait') || 0);
    if (Date.now() < wait) throw new Error(`Too many attempts. Try again in ${Math.ceil((wait - Date.now()) / 1000)} s.`);
    const v = JSON.parse(LS.get('rx-vault'));
    try {
      if (v.v === 2) this.db = await this.openV2(v, pin, which);
      else { if (which === 'b') throw new Error(); const key = await this.derive(pin, unb64(v.salt)); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, key, unb64(v.ct)); this.db = JSON.parse(dec.decode(pt)); this.key = key; this.wraps = null; }
      this.locked = false; this.autoMin = v.auto || 5;
      LS.del('rx-vault-fails'); LS.del('rx-vault-wait'); return true;
    } catch {
      const fails = Number(LS.get('rx-vault-fails') || 0) + 1; LS.set('rx-vault-fails', String(fails));
      if (fails >= 5) LS.set('rx-vault-wait', String(Date.now() + Math.min(300, 30 * 2 ** (fails - 5)) * 1000));
      throw new Error(which === 'b' ? 'That backup key does not match.' : 'Wrong passcode.');
    }
  },
  async enable(pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    this.key = await this.derive(pin, salt);
    if (!(await this.writeVault(salt))) throw new Error('This browser blocks storage.');
    ['rx-clients', 'rx-mylib', 'rx-favs', 'rx-templates'].forEach(k => LS.del(k));
  },
  async disable(pin) { await this.unlock(pin); LS.del('rx-vault'); this.key = null; this.raw = null; this.wraps = null; LS.del('rx-account'); this.save(); },
  lock() { if (!this.enabled()) return; this.db = { clients: {}, mylib: [], favs: [], templates: [] }; this.key = null; this.raw = null; this.locked = true; },
  wipe() { ['rx-account', 'rx-vault', 'rx-vault-fails', 'rx-vault-wait', 'rx-clients', 'rx-mylib', 'rx-favs', 'rx-templates'].forEach(k => LS.del(k)); this.db = { clients: {}, mylib: [], favs: [], templates: [] }; this.key = null; this.locked = false; },
};
if (Vault.enabled()) Vault.locked = true; else Vault.readPlain();
const store = { get() { return Vault.db.clients; }, set(v) { Vault.db.clients = v; return Vault.save(); } };

const ICON = {
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16"/></svg>',
  alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2zM12 10v4M12 17.5v.5"/></svg>',
  star:'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/></svg>',
  keep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M5 9l7-7 7 7-3 1-2 6H10L8 10z"/></svg>',
  swap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',
  remove:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

function qHTML(id) {
  const q = Q[id], v = f[id];
  const lab = `<span class="ql" id="l-${id}">${esc(q.label)}${q.hint ? `<small>${esc(q.hint)}</small>` : ''}</span>`;
  if (q.groups) return `<div class="q full" role="group" aria-labelledby="l-${id}">${lab}${q.groups.map(([g, o]) => `<p class="optgroup">${esc(g)}</p><div class="opts">${o.map(([k, t]) => `<button type="button" data-q="${id}" data-v="${k}" aria-pressed="${String(v) === k}">${esc(t)}</button>`).join('')}</div>`).join('')}</div>`;
  if (q.t === 'one' || q.t === 'many') return `<div class="q" role="group" aria-labelledby="l-${id}">${lab}<div class="opts${q.stop ? ' stop' : ''}">${q.o.map(([k, t]) => `<button type="button" data-q="${id}" data-v="${k}" ${q.t === 'many' ? 'data-multi' : ''} aria-pressed="${Array.isArray(v) ? v.includes(k) : String(v) === k}">${esc(t)}</button>`).join('')}</div></div>`;
  if (q.t === 'slider') return `<div class="q"><label class="ql" for="q-${id}">${esc(q.label)}</label><div class="slider"><input id="q-${id}" data-q="${id}" type="range" min="0" max="10" value="${v}"><output id="o-${id}">${v}/10</output></div></div>`;
  if (q.t === 'num') return `<div class="q"><label class="ql" for="q-${id}">${esc(q.label)}</label><input class="field" id="q-${id}" data-q="${id}" type="number" min="5" max="105" inputmode="numeric" value="${v}" style="max-width:140px"></div>`;
  return `<div class="q"><label class="ql" for="q-${id}">${esc(q.label)}${q.hint ? `<small>${esc(q.hint)}</small>` : ''}</label><textarea class="field" id="q-${id}" data-q="${id}" rows="1" placeholder="${esc(q.ph || '')}">${esc(v)}</textarea></div>`;
}

function equipExtra() {
  return `<div class="q"><label class="ql" for="q-equipAdd">Add other equipment</label><div class="addrow"><input class="field" id="q-equipAdd" type="text" placeholder="Pull-up bar" autocomplete="off"><button class="btn" type="button" id="equipAddBtn">Add</button></div>
  ${f.equipCustom.length ? `<div class="opts" style="margin-top:10px">${f.equipCustom.map(x => `<button type="button" data-unequip="${esc(x)}" aria-pressed="true" aria-label="Remove ${esc(x)}">${esc(x)} ✕</button>`).join('')}</div>` : ''}</div>`;
}
function addEquip() {
  const i = $('#q-equipAdd'); const v = i && i.value.trim(); if (!v) return;
  if (!f.equipCustom.includes(v)) f.equipCustom = [...f.equipCustom, v];
  touched.add(23); buzz(); render(false); setTimeout(() => $('#q-equipAdd')?.focus(), 0);
}


let mapView = 'front', circleMode = false;
/* Pain points: [id, label, region, x, y, sided]. x is on the viewer's left; sided points are mirrored.
   Front view: viewer's left is the client's right. Back view: viewer's left is the client's left. */
const PTS = {
  front: [['jaw','Jaw joint (TMJ)','neck',90.5,41,1],['neck-front','Front of neck','neck',100,57,0],['fingers','Fingers','elbowhand',42.5,243,1],['shoulder-top','Top of shoulder (AC joint)','shoulder',64,71,1],['shoulder-front','Front of shoulder','shoulder',70,86,1],['upper-arm','Upper arm','shoulder',57,116,1],
    ['elbow-outer','Outer elbow','elbowhand',46,150,1],['elbow-inner','Inner elbow','elbowhand',59,152,1],['forearm','Forearm','elbowhand',49,184,1],['wrist','Wrist','elbowhand',45,213,1],['hand','Hand and thumb','elbowhand',43,233,1],
    ['hip-outer','Outer hip','hip',68,203,1],['hip-front','Front of hip','hip',79,193,1],['groin','Groin','hip',92,209,1],['thigh-front','Front of thigh','knee',83,248,1],
    ['knee-outer','Outer knee','knee',72,300,1],['kneecap','Kneecap','knee',83,293,1],['knee-inner','Inner knee','knee',94,301,1],['below-kneecap','Patellar tendon (below kneecap)','knee',83,314,1],
    ['shin','Shin','ankle',84,350,1],['ankle-front','Front of ankle','ankle',85,385,1],['ankle-outer','Outer ankle','ankle',75,395,1],['ankle-inner','Inner ankle','ankle',95,395,1],['foot','Top of foot and toes','ankle',85,410,1]],
  back: [['neck-back','Back of neck','neck',100,55,0],['upper-trap','Top of shoulder muscle (upper trapezius)','neck',83,69,1],['between-blades','Between shoulder blades','neck',100,104,0],['ribs','Ribs (side of mid back)','back',84,138,1],['mid-back','Mid back','back',100,136,0],
    ['shoulder-back','Back of shoulder','shoulder',66,86,1],['shoulder-blade','Shoulder blade','shoulder',81,103,1],['elbow-back','Back of elbow','elbowhand',52,151,1],['wrist-back','Back of wrist','elbowhand',45,213,1],
    ['low-back','Low back (centre)','back',100,170,0],['low-back-side','Low back (side)','back',86,168,1],['si','Sacroiliac joint','back',91,190,1],['buttock','Buttock','hip',79,206,1],
    ['hamstring','Back of thigh (hamstring)','hip',84,250,1],['knee-back','Back of knee','knee',83,302,1],['calf','Calf','ankle',84,336,1],['achilles','Achilles tendon','ankle',85,378,1],['heel','Heel','ankle',85,404,1]],
};
let SPOT = {};
for (const v of ['front', 'back']) PTS[v].forEach(([id, lab, reg, x, y, sided]) => {
  if (!sided) { SPOT[v[0] + '-' + id] = { v, lab, reg, x, y }; return; }
  const left = v === 'front' ? 'Right' : 'Left', right = v === 'front' ? 'Left' : 'Right';
  SPOT[v[0] + '-' + id + '-' + left[0]] = { v, lab: `${left} ${lab.charAt(0).toLowerCase() + lab.slice(1)}`, reg, x, y };
  SPOT[v[0] + '-' + id + '-' + right[0]] = { v, lab: `${right} ${lab.charAt(0).toLowerCase() + lab.slice(1)}`, reg, x: 200 - x, y };
});
// Keep the original coordinate system when reopening older freehand annotations.
const outlinePoints=SPOT;
const atlasXY={ 'mid-back':[100,134],
  jaw:[87,42],'neck-front':[100,62],fingers:[44,239],'shoulder-top':[66,79],
  'shoulder-front':[64,95],'upper-arm':[52,119],'elbow-outer':[44,147],
  'elbow-inner':[56,148],forearm:[42,168],wrist:[40,203],hand:[43,219],
  'hip-outer':[63,206],'hip-front':[76,190],groin:[92,212],'thigh-front':[79,254],
  'knee-outer':[69,295],kneecap:[78,290],'knee-inner':[88,295],
  'below-kneecap':[78,305],shin:[77,344],'ankle-front':[78,385],
  'ankle-outer':[70,395],'ankle-inner':[85,395],foot:[76,407],
  'neck-back':[100,59],'upper-trap':[83,73],'between-blades':[100,103],
  ribs:[79,134],'shoulder-back':[62,96],'shoulder-blade':[81,107],
  'elbow-back':[52,148],'wrist-back':[40,203],'low-back':[100,163],
  'low-back-side':[84,163],si:[91,184],buttock:[81,206],hamstring:[79,255],
  'knee-back':[78,292],calf:[77,326],achilles:[78,376],heel:[77,405]
};
const atlasPoints=Object.fromEntries(Object.entries(outlinePoints).map(([key,s])=>{
  const [x,y]=atlasXY[key.slice(2).replace(/-[LR]$/,'')];
  return [key,{...s,x:s.x>100?200-x:x,y}];
}));
let atlasZoom='full';
const atlasViews={full:'0 0 200 432',upper:'14 0 172 225',lower:'14 177 172 255'};
function atlasArt(v){
  return `<svg x="26.7" y="6" width="146.6" height="440" overflow="hidden" aria-hidden="true" style="pointer-events:none;mix-blend-mode:screen" viewBox="${v==='front'?0:512} 0 512 1536"><image href="anatomy.png" width="1024" height="1536"/></svg>`;
}
const spotLabel = id => (SPOT[id] || {}).lab || '';
const BODY_PATH = "M100 12 C97 12 93.3 12.8 91 14.5 C88.7 16.2 87 19.2 86 22 C85 24.8 85.2 28 85.3 31 C85.4 34 85.8 37.3 86.5 40 C87.2 42.7 88.4 45.1 89.5 47 C90.6 48.9 92.3 49.8 93 51.5 C93.7 53.2 93.8 55.3 93.8 57 C93.8 58.7 94.3 60.2 93.2 61.5 C92.1 62.8 89.5 63.5 87 64.5 C84.5 65.5 80.8 66.5 78 67.5 C75.2 68.5 72.2 69.3 70 70.5 C67.8 71.7 66 72.9 64.5 74.5 C63 76.1 61.9 77.8 61 80 C60.1 82.2 59.5 85.2 59 88 C58.5 90.8 58.5 94 58.2 97 C57.9 100 57.6 102.5 57.2 106 C56.8 109.5 56.4 113.8 56 118 C55.6 122.2 55.1 126.8 54.6 131 C54.1 135.2 53.3 139.8 52.8 143 C52.3 146.2 52 146.8 51.5 150 C51 153.2 50.2 157.3 49.6 162 C49 166.7 48.3 172.7 47.6 178 C46.9 183.3 46.2 189.3 45.6 194 C45 198.7 44.5 203 43.8 206 C43.1 209 42.3 209.7 41.5 212 C40.7 214.3 39.7 217.2 39.2 220 C38.7 222.8 38.4 226 38.4 229 C38.4 232 38.6 235.5 39 238 C39.4 240.5 40 242.6 40.8 244 C41.6 245.4 42.9 246.4 44 246.5 C45.1 246.6 46.6 245.9 47.4 244.5 C48.2 243.1 48.5 240.4 48.8 238 C49.1 235.6 48.9 232.7 49.3 230 C49.7 227.3 51 224.7 51.2 222 C51.4 219.3 50.5 217 50.6 214 C50.7 211 51.4 208.3 52 204 C52.6 199.7 53.5 193.3 54.2 188 C54.9 182.7 55.8 176.8 56.4 172 C57 167.2 57.5 162.7 58 159 C58.5 155.3 58.7 153.5 59.2 150 C59.7 146.5 60.4 142.2 61 138 C61.6 133.8 62.1 129.3 62.6 125 C63.1 120.7 63.5 116 63.8 112 C64.1 108 64 101.3 64.4 101 C64.8 100.7 65.7 106.5 66.2 110 C66.7 113.5 67.2 118 67.6 122 C68 126 68.2 130 68.6 134 C69 138 69.6 142 69.8 146 C70 150 69.9 154 69.6 158 C69.3 162 68.7 166 68.2 170 C67.7 174 67 178 66.6 182 C66.2 186 66 190 66 194 C66 198 66.1 202 66.4 206 C66.7 210 67.1 213.3 67.6 218 C68.1 222.7 68.7 228.7 69.2 234 C69.7 239.3 70.3 244.7 70.8 250 C71.3 255.3 71.8 261 72.2 266 C72.6 271 72.9 275.7 73.2 280 C73.5 284.3 73.7 288.3 73.8 292 C73.9 295.7 73.7 298.3 73.9 302 C74.1 305.7 74.5 310 74.8 314 C75.1 318 75.7 322 76 326 C76.3 330 76.4 333.7 76.6 338 C76.8 342.3 76.8 347.3 77 352 C77.2 356.7 77.5 361.3 77.8 366 C78.1 370.7 78.7 376 78.8 380 C78.9 384 78.6 387 78.4 390 C78.2 393 77.5 395.3 77.4 398 C77.3 400.7 77.2 403.8 77.6 406 C78 408.2 78.6 410.3 80 411.5 C81.4 412.7 83.9 413.3 86 413.4 C88.1 413.5 91.1 413.2 92.4 412 C93.7 410.8 93.8 408.2 94 406 C94.2 403.8 94 401.5 93.8 399 C93.6 396.5 93.1 394.5 93 391 C92.9 387.5 93.2 382.8 93.4 378 C93.6 373.2 93.9 367.3 94.2 362 C94.5 356.7 94.8 351.3 95 346 C95.2 340.7 95.4 335 95.6 330 C95.8 325 95.9 320.3 96 316 C96.1 311.7 96.1 307.7 96 304 C95.9 300.3 95.6 298 95.6 294 C95.6 290 96 285.3 96.2 280 C96.4 274.7 96.7 268 97 262 C97.3 256 97.7 249.7 98 244 C98.3 238.3 98.7 232 99 228 C99.3 224 99.7 220 100 220 C100.3 220 100.7 224 101 228 C101.3 232 101.7 238.3 102 244 C102.3 249.7 102.7 256 103 262 C103.3 268 103.6 274.7 103.8 280 C104 285.3 104.4 290 104.4 294 C104.4 298 104.1 300.3 104 304 C103.9 307.7 103.9 311.7 104 316 C104.1 320.3 104.2 325 104.4 330 C104.6 335 104.8 340.7 105 346 C105.2 351.3 105.5 356.7 105.8 362 C106.1 367.3 106.4 373.2 106.6 378 C106.8 382.8 107.1 387.5 107 391 C106.9 394.5 106.4 396.5 106.2 399 C106 401.5 105.8 403.8 106 406 C106.2 408.2 106.3 410.8 107.6 412 C108.9 413.2 111.9 413.5 114 413.4 C116.1 413.3 118.6 412.7 120 411.5 C121.4 410.3 122 408.2 122.4 406 C122.8 403.8 122.7 400.7 122.6 398 C122.5 395.3 121.8 393 121.6 390 C121.4 387 121.1 384 121.2 380 C121.3 376 121.9 370.7 122.2 366 C122.5 361.3 122.8 356.7 123 352 C123.2 347.3 123.2 342.3 123.4 338 C123.6 333.7 123.7 330 124 326 C124.3 322 124.9 318 125.2 314 C125.5 310 125.9 305.7 126.1 302 C126.3 298.3 126.1 295.7 126.2 292 C126.3 288.3 126.5 284.3 126.8 280 C127.1 275.7 127.4 271 127.8 266 C128.2 261 128.7 255.3 129.2 250 C129.7 244.7 130.3 239.3 130.8 234 C131.3 228.7 131.9 222.7 132.4 218 C132.9 213.3 133.3 210 133.6 206 C133.9 202 134 198 134 194 C134 190 133.8 186 133.4 182 C133 178 132.3 174 131.8 170 C131.3 166 130.7 162 130.4 158 C130.1 154 130 150 130.2 146 C130.4 142 131 138 131.4 134 C131.8 130 132 126 132.4 122 C132.8 118 133.3 113.5 133.8 110 C134.3 106.5 135.2 100.7 135.6 101 C136 101.3 135.9 108 136.2 112 C136.5 116 136.9 120.7 137.4 125 C137.9 129.3 138.4 133.8 139 138 C139.6 142.2 140.3 146.5 140.8 150 C141.3 153.5 141.5 155.3 142 159 C142.5 162.7 143 167.2 143.6 172 C144.2 176.8 145.1 182.7 145.8 188 C146.5 193.3 147.4 199.7 148 204 C148.6 208.3 149.3 211 149.4 214 C149.5 217 148.6 219.3 148.8 222 C149 224.7 150.3 227.3 150.7 230 C151.1 232.7 150.9 235.6 151.2 238 C151.5 240.4 151.8 243.1 152.6 244.5 C153.4 245.9 154.9 246.6 156 246.5 C157.1 246.4 158.4 245.4 159.2 244 C160 242.6 160.6 240.5 161 238 C161.4 235.5 161.6 232 161.6 229 C161.6 226 161.3 222.8 160.8 220 C160.3 217.2 159.3 214.3 158.5 212 C157.7 209.7 156.9 209 156.2 206 C155.5 203 155 198.7 154.4 194 C153.8 189.3 153.1 183.3 152.4 178 C151.7 172.7 151.1 166.7 150.4 162 C149.8 157.3 149 153.2 148.5 150 C148 146.8 147.7 146.2 147.2 143 C146.7 139.8 145.9 135.2 145.4 131 C144.9 126.8 144.4 122.2 144 118 C143.6 113.8 143.2 109.5 142.8 106 C142.4 102.5 142.1 100 141.8 97 C141.5 94 141.5 90.8 141 88 C140.5 85.2 139.9 82.2 139 80 C138.1 77.8 137 76.1 135.5 74.5 C134 72.9 132.2 71.7 130 70.5 C127.8 69.3 124.8 68.5 122 67.5 C119.2 66.5 115.5 65.5 113 64.5 C110.5 63.5 107.9 62.8 106.8 61.5 C105.7 60.2 106.2 58.7 106.2 57 C106.2 55.3 106.3 53.2 107 51.5 C107.7 49.8 109.4 48.9 110.5 47 C111.6 45.1 112.8 42.7 113.5 40 C114.2 37.3 114.6 34 114.7 31 C114.8 28 115 24.8 114 22 C113 19.2 111.3 16.2 109 14.5 C106.7 12.8 103 12 100 12Z";
function figureSVG(v) {
  /* anatomical contour lines: muscles and landmarks, drawn faintly over a softly lit body */
  const M = (d, o = 1) => `<path d="${d}" opacity="${o}"/>`, mirror = d => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => `${(200 - Number(x)).toFixed(1)} ${y}`);
  const both = (d, o) => M(d, o) + M(mirror(d), o);
  const front = [both('M86 66 Q92 69 98.5 70', .9), both('M71 74 Q78 92 98 98', .55), both('M66 80 Q63 92 64 104', .5), M('M100 76 V196', .28), both('M89 116 Q94 117 98.5 116 M88.5 130 Q94 131 98.5 130 M88 145 Q94 146 98.5 145', .35), both('M70 150 Q80 172 92 196', .32), both('M58 118 Q56 130 55 140', .35), both('M74 228 Q80 262 82 286', .3), both('M92 270 Q94 282 91 289', .45), both('M78.5 291 Q83 285 88 291 Q83 299 78.5 291', .6), both('M85 318 Q86 350 86.5 378', .32), both('M80 386 Q83.5 389 87 386', .5)].join('');
  const back = [M('M100 58 V200', .5), both('M93 62 Q84 66 72 71 Q82 84 98 96', .45), both('M84 86 Q76 102 84 120 Q92 116 96 104', .55), both('M70 128 Q82 150 97 156', .3), both('M66 80 Q63 92 64 104', .45), both('M98 194 Q84 190 72 204 Q78 222 98 222', .5), both('M84 232 Q84 262 85 290', .35), both('M76 300 L92 300', .55), both('M78 318 Q74 332 80 348 M90 318 Q94 332 88 348', .5), both('M84 356 Q85 372 85.5 392', .45)].join('');
  return `<defs><linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="b1"/><stop offset=".5" class="b2"/><stop offset="1" class="b1"/></linearGradient>
      <linearGradient id="bodyL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <ellipse class="floor" cx="100" cy="420" rx="40" ry="5"/>
    <path class="figure" d="${BODY_PATH}"/><path class="figlight" d="${BODY_PATH}"/><g class="hints">${v === 'front' ? front : back}</g>`;
}
function bodyMap() {
  const v = mapView, sp = f.spots || [];
  const legacy=(f.circles||[]).some(c=>c.atlas!==1);
  SPOT=legacy?outlinePoints:atlasPoints;
  const crop=legacy?'full':atlasZoom;
  const pts = Object.entries(SPOT).filter(([, s]) => s.v === v && (crop==='full'||(crop==='upper'?s.y<225:s.y>=177))).map(([id, s]) => {
    const on = sp.includes(id), main = sp[0] === id;
    return `<g class="spot${on ? ' on' : ''}${main ? ' main' : ''}" data-spot="${id}" role="button" tabindex="0" aria-label="${esc(s.lab)}" aria-pressed="${on}"><title>${esc(s.lab)}</title>${main ? `<g transform="translate(${s.x} ${s.y})"><path class="sight" d="M-12 -6v-6h6M6 -12h6v6M12 6v6H6M-6 12h-6V6"/></g>` : ''}<circle class="hit" cx="${s.x}" cy="${s.y}" r="9"/>${on ? `<circle class="ring" cx="${s.x}" cy="${s.y}" r="8"/>` : ''}<circle class="dot" cx="${s.x}" cy="${s.y}" r="${on ? 4.6 : 3.4}"/></g>`;
  }).join('');
  const other = v === 'front' ? sp.filter(id => SPOT[id] && SPOT[id].v === 'back').length : sp.filter(id => SPOT[id] && SPOT[id].v === 'front').length;
  const chips = sp.filter(id => SPOT[id]).map((id, i) => `<span class="pt${i === 0 ? ' main' : ''}">${i === 0 ? '<em>Main</em>' : `<button type="button" class="ptmain" data-mainspot="${id}" title="Make this the main complaint">Make main</button>`}<b>${esc(spotLabel(id))}</b><button type="button" class="ptx" data-unspot="${id}" aria-label="Remove ${esc(spotLabel(id))}">×</button></span>`).join('');
  const regionOnly = !sp.length && f.region ? `<p class="mapnote">Area from the example case: <b>${esc(REGION_NAME[f.region] || f.region)}</b>. Tap the exact points to be precise.</p>` : '';
  return `<div class="bodymap"><div class="views opts" role="group" aria-label="Body view"><button type="button" data-view="front" aria-pressed="${v === 'front'}">Front</button><button type="button" data-view="back" aria-pressed="${v === 'back'}">Back${other && v === 'front' ? ` <span class="cnt">${other}</span>` : ''}</button><button type="button" class="circlebtn" data-circlemode aria-pressed="${circleMode}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M5 13c-1-5 4-9 9-8s6 6 3 10-9 4-11 0"/></svg>${circleMode ? 'Drawing' : 'Circle an area'}</button></div>
  <p class="sidecue" aria-hidden="true"><span>${v === 'front' ? 'Right' : 'Left'}</span><span>${v === 'front' ? 'Left' : 'Right'}</span></p>
  ${legacy?'<p class="mapnote">Original map for saved markings</p>':`<div class="atlasNav" role="group" aria-label="Anatomy zoom">${[['full','Full body'],['upper','Upper'],['lower','Lower']].map(([k,n])=>`<button type="button" data-zoom="${k}" aria-pressed="${crop===k}">${n}</button>`).join('')}</div>`}
  <svg viewBox="${atlasViews[crop]}" data-crop="${crop}" id="bodySvg" class="${circleMode ? 'drawing' : ''}" role="group" aria-label="Tap each painful point">${legacy?figureSVG(v):atlasArt(v)}<g class="circles">${(f.circles || []).filter(c => c.v === v).map(c => `<path d="${c.d}"/>`).join('')}</g>${pts}<g id="spotTip" class="tip" aria-hidden="true"></g><path id="drawPath" class="drawpath" d=""/></svg>
  ${circleMode ? '<p class="mapnote drawnote">Draw a loop around the painful area with your finger. Every point inside it is marked.</p>' : ''}${(f.circles || []).length ? `<button type="button" class="linkbtn" data-clearcircles>Clear ${f.circles.length} circled area${f.circles.length > 1 ? 's' : ''}</button>` : ''}
  ${sp.length ? `<div class="pts">${chips}</div><p class="mapnote">Main area: <b>${esc(REGION_NAME[f.region] || '')}</b>. The plan is built for the main complaint.</p>
    <div class="ptype"><span class="mini">What does the main pain feel like?</span><div class="opts">${PAIN_TYPES.map(([k, l]) => `<button type="button" data-ptype="${k}" aria-pressed="${(f.painType || []).includes(k)}">${l}</button>`).join('')}</div>
    ${(f.painType || []).some(k => k === 'tingling' || k === 'spreading') && f.condition !== 'radicular' ? '<p class="mapnote nervehint">Tingling or spreading pain can be nerve-related. Screen with the straight leg raise, slump or ULTT in <b>Handbook &amp; tests</b>.</p>' : ''}</div>` : `<p class="picked">Tap each painful point</p><p class="mapnote">${v === 'front' ? 'Low back, hamstring and heel are on the back view.' : 'Kneecap, groin and shin are on the front view.'}</p>`}${regionOnly}</div>`;
}
/* Name label for a point: shown on touch, hover or keyboard focus */
let tipT;
function showTip(id, note) {
  const g = $('#spotTip'), s = SPOT[id]; if (!g || !s) return;
  const text = (note ? note + ': ' : '') + s.lab, w = Math.min(190, 12 + text.length * 4.1), x = Math.max(4, Math.min(196 - w, s.x - w / 2)), y = s.y < 40 ? s.y + 11 : s.y - 25;
  g.innerHTML = `<rect x="${x}" y="${y}" width="${w}" height="15" rx="7.5"/><text x="${x + w / 2}" y="${y + 10.3}" text-anchor="middle">${esc(text)}</text>`;
  g.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => g.classList.remove('on'), 1800);
}
document.addEventListener('pointerover', e => { const s = e.target.closest && e.target.closest('.spot'); if (s && e.pointerType === 'mouse' && !circleMode) showTip(s.dataset.spot); });
document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('spot')) showTip(e.target.dataset.spot); });
/* Touch-and-hold or slide a finger over the body to read point names before choosing */
document.addEventListener('pointerdown', e => { const s = e.target.closest && e.target.closest('.spot'); if (s && e.pointerType !== 'mouse' && !circleMode) showTip(s.dataset.spot); });

/* Circle an area: draw a loop, every point inside is marked */
let drawing = null;
const svgPt = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10]; };
const inside = ([x, y], poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
document.addEventListener('pointerdown', e => {
  const svg = e.target.closest && e.target.closest('#bodySvg'); if (!svg || !circleMode) return;
  e.preventDefault(); svg.setPointerCapture?.(e.pointerId); drawing = { svg, pts: [svgPt(svg, e)] };
});
document.addEventListener('pointermove', e => {
  if (!drawing) return; const p = svgPt(drawing.svg, e), l = drawing.pts[drawing.pts.length - 1];
  if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 2) return; drawing.pts.push(p);
  $('#drawPath').setAttribute('d', 'M' + drawing.pts.map(q => q.join(' ')).join(' L'));
});
document.addEventListener('pointerup', () => {
  if (!drawing) return; const pts = drawing.pts; drawing = null;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  if (pts.length < 6 || Math.max(...xs) - Math.min(...xs) < 6 || Math.max(...ys) - Math.min(...ys) < 6) { $('#drawPath').setAttribute('d', ''); toast('Draw a loop around the painful area.'); return; }
  const hits = Object.entries(SPOT).filter(([, s]) => s.v === mapView && inside([s.x, s.y], pts)).map(([id]) => id);
  f.circles = [...(f.circles || []), { v: mapView, atlas: SPOT===atlasPoints?1:0, d: 'M' + pts.map(q => q.join(' ')).join(' L') + ' Z' }].slice(-8);
  const sp = [...(f.spots || [])]; hits.forEach(id => { if (!sp.includes(id)) sp.push(id); }); setSpots(sp);
  buzz([12, 40, 24]); circleMode = false; render(false);
  toast(hits.length ? `${hits.length} point${hits.length > 1 ? 's' : ''} marked: ${hits.slice(0, 3).map(spotLabel).join(', ')}${hits.length > 3 ? '…' : ''}` : 'Area circled. Tap the nearest point too, so the plan knows the region.');
});
document.addEventListener('pointercancel', () => { if (drawing) { drawing = null; const d = $('#drawPath'); if (d) d.setAttribute('d', ''); } });

/* precise pointing: a tap near a point selects the nearest one */
document.addEventListener('click', e => {
  const svg = e.target.closest && e.target.closest('#bodySvg'); if (!svg || circleMode || e.target.closest('.spot')) return;
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse());
  let best = null, bd = 16; Object.entries(SPOT).forEach(([id, s]) => { if (s.v !== mapView) return; const d = Math.hypot(s.x - q.x, s.y - q.y); if (d < bd) { bd = d; best = id; } });
  if (!best) { toast('Tap closer to a point, or use Circle an area.'); return; }
  const sp = [...(f.spots || [])]; setSpots(sp.includes(best) ? sp.filter(x => x !== best) : [...sp, best]); buzz(sp.includes(best) ? 6 : 12); render(false); showTip(best, sp.includes(best) ? 'Removed' : '');
});
const PAIN_TYPES = [['sharp', 'Sharp'], ['ache', 'Dull ache'], ['burning', 'Burning'], ['tingling', 'Tingling or numb'], ['spreading', 'Spreads down the limb'], ['stiff', 'Stiff']];
function setSpots(sp) {
  const before = f.region; f.spots = sp;
  f.region = sp.length && SPOT[sp[0]] ? SPOT[sp[0]].reg : '';
  touched.add(1); if (f.region !== before) opts = { pinned: [], removed: [], levelShift: 0, countShift: 0 };
}

function stepStart() {
  const saved = Object.keys(store.get()).sort();
  return `<div class="start"><div>
    <div class="q"><label class="ql" for="q-name">Client’s phone number or reference<small>Use their WhatsApp number to send plans and session notes straight to their chat. It stays encrypted on this device only. Avoid full names.</small></label><input class="field" id="q-name" data-q="name" type="text" inputmode="text" autocomplete="off" maxlength="40" placeholder="98765 43210 or LR-0412" value="${esc(f.name)}"></div>
    <a class="labLaunch" href="#assess" data-lab><span class="labGlyph">${labIcon('rom')}</span><span><small>MEASUREMENT LAB</small><b>Measure joint range</b></span><span class="labGo">→</span></a>
    <a class="assessentry glass photoEntry" href="#assess" data-cameraangle><span class="aeicon">${ICON_CAM}</span><span><b>Photo &amp; video angles</b><small>Mark three points or compare two video positions.</small></span></a>
    <a class="assessentry glass intakeentry" href="#intake" data-startintake><span class="aeicon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg></span><span><b>Quick intake with your client</b><small>15 short questions, in the client’s language. Read them out or hand over your phone; the answers fill this plan.</small></span></a>
    <a class="assessentry glass" href="#assess"><span class="aeicon" aria-hidden="true">${ICON_CAM}</span><span><b>Assess with your client</b><small>Posture photo, phone goniometer, timed tests and a pain scale they choose themselves</small></span></a>
    <label class="tick consent"><input type="checkbox" id="q-consent" ${f.consent ? 'checked' : ''}> The client has agreed to their assessment being stored on this device for their care</label>
    <div class="q"><span class="ql">Start from a typical case${caseKey ? '<small>Example case loaded. Change anything that differs, or start blank.</small>' : ''}</span><div class="cases"><button type="button" class="case" data-blank><b>Start blank</b><span>New client, no example</span></button>${CASES.map(([k, t, s]) => `<button type="button" class="case" data-case="${k}" aria-pressed="${caseKey === k}"><b>${esc(t)}</b><span>${esc(s)}</span></button>`).join('')}</div></div>
    ${tplRow()}
    ${saved.length ? `<div class="q"><span class="ql">Saved clients</span><div class="saved opts">${saved.map(n => `<button type="button" data-open="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>` : ''}
    <details class="safety glass" ${f.redflags.length ? 'open' : ''}><summary>Red flag screen <span class="${f.redflags.length ? 'bad' : 'ok'}">${f.redflags.length ? f.redflags.length + ' found' : 'None ticked'}</span></summary>${qHTML('redflags')}</details>
  </div>${bodyMap()}</div>`;
}

function render(animate = true) {
  const st = $('#stage');
  $('#rail').innerHTML = STEPS.map((s, i) => `<button type="button" data-step="${i}" class="${i < step || (i === 0 && f.region) ? 'done' : ''}" ${i === step ? 'aria-current="step"' : ''}><i>${i < step ? '✓' : i + 1}</i><span>${esc(s.label)}</span></button>`).join('') + `<button type="button" data-step="5" ${step === 5 ? 'aria-current="step"' : ''} ${f.region ? '' : 'disabled'}><i>Rx</i><span>Plan</span></button>`;
  st.classList.toggle('plain', step === 5);
  if (step === 5) { st.classList.remove('focus'); renderPlan(true); renderDock(); updateRing(); return; }
  const s = STEPS[step];
  const qs = visibleQs(step);
  st.classList.toggle('focus', focusMode && step > 0);
  if (step > 0 && focusMode) { st.innerHTML = interlude ? interludeHTML() : focusHTML(qs); }
  else {
    const body = step === 0 ? stepStart() : `<div class="grid2">${qs.map(id => id === 'equip' ? qHTML(id) + equipExtra() : qHTML(id)).join('')}</div>`;
    st.innerHTML = `<h2>${esc(s.title)}</h2><p class="lead">${esc(s.lead)}</p>${step > 0 ? `<button type="button" class="linkbtn modebtn" data-mode="focus">Back to one question at a time</button>` : ''}${body}`;
  }
  if (animate) { st.classList.remove('enter', 'reveal', 'qenter'); void st.offsetWidth; st.classList.add(step > 0 && focusMode ? 'qenter' : 'enter'); }
  renderDock(); updateRing();
}

/* ---------- Focus flow: one calm question at a time, a pause between chapters ---------- */
let focusMode = LS.get('rx-flow') !== 'all', qi = 0, interlude = false;
function visibleQs(i) {
  const s = STEPS[i]; if (!s || !s.qs) return [];
  return s.qs.filter(id => (f.condition === 'other' || (id !== 'conditionCat' && id !== 'conditionOther')) && (id !== 'rtsPhase' || SPORT_CONDS.includes(f.condition) || f.conditionCat === 'sports' || f.goals.includes('sport')));
}
function answerText(id) {
  const q = Q[id], v = f[id];
  if (q.t === 'slider') return v + '/10';
  if (q.t === 'num') return String(v);
  if (q.t === 'text') return v ? String(v) : '';
  const o = q.o || [];
  if (Array.isArray(v)) return v.map(k => (o.find(x => x[0] === k) || [, k])[1]).join(', ');
  return (o.find(x => x[0] === String(v)) || [, ''])[1];
}
function focusHTML(qs) {
  const s = STEPS[step]; if (qi >= qs.length) qi = Math.max(0, qs.length - 1);
  const id = qs[qi], q = Q[id];
  const dots = qs.map((x, i) => `<i class="${i < qi ? 'done' : i === qi ? 'now' : ''}"></i>`).join('');
  const auto = q.t === 'one';
  return `<div class="fhead"><span class="chapter">${esc(s.label)}</span><span class="mini">Question ${qi + 1} of ${qs.length}</span></div>${step === 1 ? `<a class="assesschip" href="#assess">${ICON_CAM}Measure with client${hasAssess() ? ' ✓' : ''}</a>` : ''}
    <div class="fdots" aria-hidden="true">${dots}</div>
    <div class="fq">${id === 'equip' ? qHTML(id) + equipExtra() : qHTML(id)}</div>
    <div class="fnav"><button type="button" class="btn" data-qnav="-1">Back</button>
      <span class="mini fhint">${auto ? 'Tap an answer to move on.' : 'Choose all that apply, then continue.'}</span>
      <button type="button" class="btn go" data-qnav="1">${qi === qs.length - 1 ? 'Finish ' + esc(s.label.toLowerCase()) : (answerText(id) ? 'Continue' : 'Skip')}</button></div>
    <button type="button" class="linkbtn modebtn" data-mode="all">See all ${qs.length} questions on one page</button>`;
}
function interludeHTML() {
  const s = STEPS[step], next = STEPS[step + 1];
  const chips = visibleQs(step).map(id => [Q[id].label, answerText(id)]).filter(x => x[1]);
  return `<div class="interlude"><div class="breath" aria-hidden="true"></div>
    <p class="chapter">${esc(s.label)} complete</p>
    <h2>${next ? 'Take a breath. Next: ' + esc(next.label.toLowerCase()) + '.' : 'Everything is in. Ready to prescribe.'}</h2>
    <p class="lead">${next ? esc(next.lead) : 'Your suggestions are built from all 23 factors. Review them, then decide.'}</p>
    <ul class="summary">${chips.map(([l, v]) => `<li><span>${esc(l)}</span><b>${esc(v)}</b></li>`).join('')}</ul>
    <div class="fnav"><button type="button" class="btn" data-qnav="-1">Change an answer</button><button type="button" class="btn ${next ? 'go' : 'rx'}" data-step="${step + 1}">${next ? 'Continue to ' + esc(next.label.toLowerCase()) : 'Prescribe'}</button></div></div>`;
}
function qMove(d) {
  const qs = visibleQs(step);
  if (d > 0) { if (interlude) { go(step + 1); return; } if (qi < qs.length - 1) qi++; else interlude = true; }
  else { if (interlude) { interlude = false; qi = qs.length - 1; } else if (qi > 0) qi--; else { if (step <= 1) { go(0); return; } step--; qi = Math.max(0, visibleQs(step).length - 1); interlude = false; } }
  buzz(6); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderDock() {
  const d = $('#dock');
  if (step === 5) { const ok = reviewed(); d.innerHTML = `<button class="btn" type="button" data-step="4">Edit</button><span class="hint">${ok ? `Confirmed by ${esc(review.by)}.` : 'Review and confirm the plan to share it.'}</span><button class="btn" type="button" id="save">${ok ? 'Save' : 'Save draft'}</button><button class="btn" type="button" id="copyNotes" ${ok ? '' : 'disabled'}>Notes</button><button class="btn rx" type="button" id="copyWa" ${ok ? '' : 'disabled'}><span class="wide">Send on </span>WhatsApp</button>`; return; }
  const last = step === 4, need = !f.region;
  if (focusMode && step > 0) { d.innerHTML = `<span class="hint">${23 - touched.size} factors on typical defaults. Prescribe whenever you are ready.</span><button class="btn" type="button" data-step="5">Prescribe<span class="wide"> now</span></button>`; return; }
  d.innerHTML = `${step > 0 ? `<button class="btn" type="button" data-step="${step - 1}">Back</button>` : ''}<span class="hint">${need ? 'Tap the painful points on the body to begin.' : `${23 - touched.size} factors on typical defaults. You can prescribe any time.`}</span>${f.region && !last ? `<button class="btn" type="button" data-step="5">Prescribe<span class="wide"> now</span></button>` : ''}<button class="btn ${last ? 'rx' : 'go'}" type="button" data-step="${step + 1}" ${need ? 'disabled' : ''}>${last ? 'Prescribe' : 'Next'}</button>`;
}

function updateRing() {
  const n = touched.size, c = 131.9;
  $('#ring').style.strokeDashoffset = c - c * n / 23;
  $('#ringNum').textContent = `${n}/23`;
}

/* ---------- Libraries: built-in, my library, favourites ---------- */
const libStore = {
  mine() { return Vault.db.mylib; }, setMine(v) { Vault.db.mylib = v; return Vault.save(); },
  favs() { return Vault.db.favs; }, setFavs(v) { Vault.db.favs = v; Vault.save(); },
};
let myLib = libStore.mine(), favs = libStore.favs();
const approvedMine = () => myLib.filter(e => e.status === 'approved');
const allLib = () => LIB.concat(approvedMine());
const REGION_NAME = Object.fromEntries(REGIONS);
const TYPE_NAME = { mob:'Mobility', iso:'Isometric', str:'Strength', mc:'Motor control', bal:'Balance', func:'Functional', aer:'Aerobic' };
const EQ_NAME = { none:'No equipment', band:'Band', weights:'Weights', step:'Step', ball:'Swiss ball', roller:'Foam roller', cushion:'Balance cushion', gym:'Gym' };
const COND_NAME = Object.fromEntries(Q.condition.o);
let lib = { open:false, tab:'all', q:'', region:'', type:'', eq:'', fit:true, form:null };

function compute() {
  plan = Rx.buildPlan({ ...f, timeMin: Number(f.timeMin), visits: f.visitDays.length }, allLib(), opts);
  const ed = opts.edits || {};
  plan.exercises = plan.exercises.map(e => ed[e.id] ? { ...e, ...ed[e.id] } : e);
  const ord = opts.order || [];
  plan.exercises.sort((a, b) => { const i = ord.indexOf(a.id), j = ord.indexOf(b.id); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); });
}

const FEEL = [['easy', 'Too easy'], ['right', 'About right'], ['hard', 'Too hard']];
function trialHTML(e) {
  const t = (opts.trials || {})[e.id], open = opts.trialOpen === e.id;
  if (open) return `<div class="trial"><p class="mini">Try it with the client now. Pain during the exercise:</p><div class="tpain">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(v => `<button type="button" data-tpain="${e.id}:${v}" aria-pressed="${t && t.pain === v}">${v}</button>`).join('')}</div>
    <p class="mini">How did it feel?</p><div class="opts tfeel">${FEEL.map(([k, l]) => `<button type="button" data-tfeel="${e.id}:${k}" aria-pressed="${t && t.feel === k}">${l}</button>`).join('')}</div>
    <div class="row"><button class="btn small go" type="button" data-tdone>Done</button></div></div>`;
  if (t) { const warn = t.pain > 5 || t.feel === 'hard', easy = t.feel === 'easy'; return `<button type="button" class="trialbadge ${warn ? 'warn' : easy ? 'easy' : 'ok'}" data-trial="${e.id}">Tried in clinic: pain ${t.pain ?? '–'}/10, ${t.feel ? FEEL.find(x => x[0] === t.feel)[1].toLowerCase() : 'not rated'}${warn ? '. Consider an easier option (swap) or a lower dose.' : easy ? '. Consider progressing the dose.' : '.'}</button>`; }
  return `<button type="button" class="trialbtn" data-trial="${e.id}">Try it with the client</button>`;
}
// Side-view movement diagrams. Each pose uses the same chair and joint landmarks.
function movementGuide(e) {
  const poses = {
    'seated-kext':[104,66,123,66,'Straighten the knee'],
    'knee-flex-slide':[50,94,69,94,'Slide the heel back'],
    'desk-heelout':[89,89,105,79,'Reach the heel forward'],
    'desk-toes':[65,94,81,84,'Raise the forefoot'],
    'desk-heel':[68,84,84,94,'Raise the heel'],
    'hip-march':[64,78,83,78,'Lift one knee']
  };
  if (!Object.hasOwn(poses,e.id) || e.src === 'mine') return '';
  const [x,y,u,v,title] = poses[e.id];
  const pose = (a,b,c,d,k) => `<svg viewBox="0 0 132 104" aria-hidden="true">
    <path d="M10 98H126M20 96V25M20 69H55V96" fill="none" stroke="#91a7be" stroke-width="3"/>
    <circle cx="33" cy="13" r="9" fill="currentColor"/>
    <g stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path stroke="currentColor" d="M33 28V62L65 ${k}"/><path stroke="#8195ad" stroke-width="5" d="M34 31L39 48L55 50"/>
    <path stroke="#11988d" d="M65 ${k}L${a} ${b}L${c} ${d}"/></g>
    <circle cx="65" cy="${k}" r="3" fill="white"/></svg>`;
  const name = esc(title);
  return `<details class="match"><summary>Movement guide</summary><div class="poses"><div>${pose(65,94,84,94,62)}Start</div><div>${pose(x,y,u,v,e.id==='hip-march'?46:62)}${name}</div></div>Return slowly to start. Follow the range agreed with your physio.</details>`;
}

function exCard(e, i, reveal) {
  const p = plan, editing = opts.editing === e.id, caution = p.cautionIds.includes(e.id);
  const head = `<div class="top"><span class="pill">${esc(e.typeLabel || TYPE_NAME[e.type])}</span>${e.src === 'mine' ? '<span class="pill mine">My library</span>' : ''}<div class="icons">
      <button type="button" data-move="${e.id}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(e.name)} up">${ICON.up}</button>
      <button type="button" data-move="${e.id}" data-dir="1" ${i === p.exercises.length - 1 ? 'disabled' : ''} aria-label="Move ${esc(e.name)} down">${ICON.down}</button>
      <button type="button" data-pin="${e.id}" aria-pressed="${opts.pinned.includes(e.id)}" title="Keep" aria-label="Keep ${esc(e.name)}">${ICON.keep}</button>
      <button type="button" data-swap="${e.id}" title="Swap" aria-label="Swap ${esc(e.name)}">${ICON.swap}</button>
      <button type="button" data-remove="${e.id}" title="Remove" aria-label="Remove ${esc(e.name)}">${ICON.remove}</button></div></div>`;
  const body = editing
    ? `<h3>${esc(e.name)}</h3>
       <details class="match"><summary>Build a dose</summary><div class="rxfields">
       <label>Sets<input class="field" id="dsets" type="number" min="1" max="99" required></label>
       <label>Per set<input class="field" id="dcount" type="number" min="1" max="999" required></label>
       <label>Unit<select class="field" id="dunit"><option>reps</option><option>s hold</option></select></label>
       <label>Rest (s)<input class="field" id="drest" type="number" min="0" max="3600"></label></div>
       <button type="button" class="btn" data-dosebuild>Replace dose text</button><p class="mini">Review effort, tempo and precautions before saving.</p></details>
       <label class="mini" for="ed-dose">Dose</label><input class="field" id="ed-dose" value="${esc(e.dose)}">
       <label class="mini" for="ed-freq">How often</label><input class="field" id="ed-freq" value="${esc(e.freq)}">
       <label class="mini" for="ed-note">Note for the patient</label><input class="field" id="ed-note" value="${esc(e.note || '')}" placeholder="Use the kitchen counter for support">
       <div class="row"><button class="btn go" type="button" data-saveedit="${e.id}">Save</button><button class="btn" type="button" data-canceledit>Cancel</button>${(opts.edits || {})[e.id] ? `<button class="btn" type="button" data-resetedit="${e.id}">Reset</button>` : ''}</div>`
    : `<h3>${esc(e.name)}</h3>
       <button type="button" class="dose" data-edit="${e.id}" title="Tap to edit dose">${esc(e.dose)} ${ICON.edit}</button>
       <div class="freq">${esc(e.freq)}</div><div class="cue">${esc(e.cue)}</div>${movementGuide(e)}
       <details class="match"><summary>Why this exercise?</summary>${esc([opts.pinned.includes(e.id) ? "Kept by clinician" : "Engine selection", e.cond?.includes(f.condition) ? COND_NAME[f.condition] : "", ...(e.forGoal || []), EQ_NAME[e.eq], "Level " + e.lvl].filter(Boolean).join(" · "))}</details>
       ${e.note ? `<div class="note">${esc(e.note)}</div>` : ''}
       ${caution ? '<div class="caution">Use with caution for this client; see Avoid.</div>' : ''}
       ${(e.forGoal || []).length ? `<div class="for">Helps them ${esc(e.forGoal.join(', '))}</div>` : ''}
       ${trialHTML(e)}`;
  return `<article class="ex glass" style="animation-delay:${reveal ? 0.25 + i * 0.08 : 0}s">${head}${body}</article>`;
}

function renderPlan(reveal) {
  compute();
  const p = plan, st = $('#stage');
  const mins = Math.max(5, Math.round(p.exercises.reduce((a, e) => a + (e.type === 'iso' || e.type === 'bal' ? 4 : 3), 0)));
  const C = 2 * Math.PI * 62, arc = C * 0.75, val = arc * (p.level / 3);
  const list = a => `<ul>${a.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  st.innerHTML = `
  ${p.flags.map(t => `<div class="flag" role="alert">${esc(t)}</div>`).join('')}
  <div class="planhead">
  <section class="hero glass">
    <div class="dial"><svg viewBox="0 0 150 150" aria-hidden="true"><defs><linearGradient id="dialGrad" x1="0" x2="1"><stop offset="0" stop-color="var(--aqua)"/><stop offset="1" stop-color="var(--peach)"/></linearGradient></defs>
      <circle class="arc bg" cx="75" cy="75" r="62" stroke-dasharray="${arc} ${C}"/>
      <circle class="arc val" id="dialVal" cx="75" cy="75" r="62" stroke-dasharray="${arc} ${C}" stroke-dashoffset="${reveal ? arc : arc - val}"/></svg>
      <div class="c"><div><b>${p.level}</b><span>${esc(p.levelName)}</span></div></div></div>
    <div><h2>Suggested plan for ${esc(f.name || 'your client')}</h2>
      <p class="lead" style="margin:6px 0 0">${(f.spots || []).length ? `Main complaint: ${esc(spotLabel(f.spots[0]))}${f.spots.length > 1 ? ` (+${f.spots.length - 1} more)` : ''}. ` : ''}${p.goalText ? `Built around: ${esc(p.goalText)}. ` : ''}Suggestions for your review; you make every decision.</p>
      <div class="facts"><div><b>${p.exercises.length}</b>exercises</div><div><b>about ${mins} min</b>a day</div><div><b>${esc(p.review)}</b>to review</div></div>
      <div class="lvl"><button class="btn" type="button" id="lvlDown" ${p.level === 1 ? 'disabled' : ''}>Easier</button><button class="btn" type="button" id="lvlUp" ${p.level === 3 ? 'disabled' : ''}>Harder</button><button class="btn go" type="button" id="openLib">${ICON.book} Library</button></div>
    </div>
  </section>
  <aside class="avoid glass" aria-label="Exercises to avoid">
    <h4>${ICON.alert} Avoid</h4>
    ${p.avoid.length ? `<ul>${p.avoid.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>No condition-specific restrictions. Stay within the pain rule.</p>'}
    ${p.avoidIds.length ? `<p class="mini">${p.avoidIds.length} exercise${p.avoidIds.length > 1 ? 's' : ''} held back from this plan.</p>` : ''}
  </aside>
  </div>
  <div class="cards">${p.exercises.map((e, i) => exCard(e, i, reveal)).join('') || '<p>No exercise fits this equipment and level. Open the library or make it harder.</p>'}</div>
  ${p.alternatives.length ? `<div class="add"><span class="mini">Quick add</span>${p.alternatives.map(e => `<button type="button" data-add="${e.id}">+ ${esc(e.name)}</button>`).join('')}<button type="button" data-openlib>Browse all ${allLib().length}</button></div>` : ''}
  <div class="info">
    ${p.precautions.length ? `<section class="glass warn"><h4>Precautions</h4>${list(p.precautions)}</section>` : ''}
    <section class="glass"><h4>Daily activity</h4><p>${esc(p.activity)}</p></section>
    <section class="glass"><h4>Pain rule</h4><p>${esc(p.painRule)}</p></section>
    <section class="glass"><h4>Progress or ease off</h4><p>${esc(p.progress)}</p><p>${esc(p.regress)}</p></section>
    ${p.education.length ? `<section class="glass"><h4>What to tell them</h4>${list(p.education)}</section>` : ''}
    ${p.adherence.length ? `<section class="glass"><h4>Help them stick to it</h4>${list(p.adherence)}</section>` : ''}
    <section class="glass"><h4>Sessions</h4><p>${esc(p.visitsNote)} Review in ${esc(p.review)}.</p></section>
    ${p.checklist.length ? `<section class="glass warn"><h4>Before they leave</h4>${list(p.checklist)}</section>` : ''}
    <section class="glass"><h4>Evidence basis</h4><p>${esc(p.guideline)}</p>${hbTopic(f.condition, f.region) ? `<p><a class="hblink" href="#handbook" data-hbopen="${esc(hbTopic(f.condition, f.region))}">Cross-check in the handbook: ${esc(HB_T[hbTopic(f.condition, f.region)])}</a></p>` : ''}</section>
  </div>
  ${sinceLast()}
  ${assessCardHTML()}
  ${Object.keys(f.tests || {}).length ? `<section class="glass since"><h4>Special tests</h4><ul class="summary">${Object.entries(f.tests).map(([id, r]) => `<li><span>${esc(stName(id))}</span><b class="${r}">${r === 'pos' ? 'Positive' : 'Negative'}</b></li>`).join('')}</ul></section>` : ''}
  ${protocolHTML(p)}
  ${confirmCard()}
  ${planTools()}
  <details class="why glass"><summary>Why these suggestions</summary><dl>${p.why.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>
  <p class="foot">Decision support only; your clinical judgement makes the final prescription. Factors from Cooper et al., JOSPT Open 2026;4(4):395-419. Exercise descriptions are Exercise Prescriptor’s own.</p>`;
  if (reveal) {
    st.classList.remove('enter', 'reveal'); void st.offsetWidth; st.classList.add('reveal');
    requestAnimationFrame(() => setTimeout(() => { const d = $('#dialVal'); if (d) d.style.strokeDashoffset = arc - val; }, 120));
  }
  if (lib.open) renderLib();
  if (step === 5) renderDock();
}

/* ---------- Library drawer ---------- */
function libItems() {
  const src = lib.tab === 'mine' ? myLib : lib.tab === 'favs' ? allLib().filter(e => favs.includes(e.id)) : lib.tab === 'ours' ? LIB : allLib();
  const q = lib.q.trim().toLowerCase();
  return src.filter(e => {
    if (q && !(e.name.toLowerCase().includes(q) || (e.cue || '').toLowerCase().includes(q))) return false;
    if (lib.region && !e.r.includes(lib.region)) return false;
    if (lib.type && e.type !== lib.type) return false;
    if (lib.eq && e.eq !== lib.eq) return false;
    if (lib.fit && !(plan.eligibleIds || []).includes(e.id)) return false;
    if (lib.fit) { const s = Rx.suitability(e, f, plan); if (s === 'avoid' || s === 'other') return false; const c = e.cond || ['*']; if (!c.includes('*') && !c.includes(f.condition) && f.condition !== 'other') return false; }
    return true;
  }).sort((a, b) => Number(b.cond?.includes(f.condition)) - Number(a.cond?.includes(f.condition)) || a.lvl - b.lvl || a.name.localeCompare(b.name));
}
const sel = (id, label, cur, opts2) => `<label class="mini" for="${id}">${label}</label><select class="field" id="${id}">${opts2.map(([k, t]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;

function renderLib() {
  const d = $('#libDrawer'), pageMode = route === 'library';
  d.hidden = pageMode || !lib.open; document.body.classList.toggle('locked', !pageMode && lib.open);
  if (!lib.open && !pageMode) return;
  compute();
  const host = pageMode ? $('#libPage') : d.querySelector('.panel');
  const inPlan = new Set(plan.exercises.map(e => e.id));
  if (lib.form) { host.innerHTML = libForm(); return; }
  const items = libItems();
  const related = e => {
    const matches = allLib().filter(x => x.id !== e.id && x.type === e.type &&
      x.r.some(r => e.r.includes(r)) && plan.eligibleIds.includes(x.id) &&
      !plan.cautionIds.includes(x.id) && !inPlan.has(x.id))
      .sort((a,b) => plan.eligibleIds.indexOf(a.id) - plan.eligibleIds.indexOf(b.id)).slice(0,2);
    if (!matches.length) return '';
    return `<details class="match"><summary>Compare alternatives</summary>${matches.map(x => `<p><b>${esc(x.name)}</b> · Level ${x.lvl} · ${esc(EQ_NAME[x.eq] || x.eq)}<br>${esc(x.cue)}</p>`).join('')}</details>`;
  };
  const badge = e => { if (e.manualOnly) return '<span class="tagb">Manual selection · review first</span>'; const s = Rx.suitability(e, f, plan); return s === 'avoid' ? '<span class="tagb bad">Avoid</span>' : s === 'caution' ? '<span class="tagb warnb">Caution</span>' : s === 'harder' ? '<span class="tagb">Harder level</span>' : s === 'fits' && (e.cond || []).includes(f.condition) ? '<span class="tagb good">For this condition</span>' : ''; };
  host.innerHTML = `
   <div class="libhead"><h2>Exercise library</h2><button class="btn" type="button" data-closelib aria-label="Close library">${ICON.remove}</button></div>
   <div class="tabs2 opts" role="tablist">${[['all', `All (${allLib().length})`], ['ours', 'Prescriptor'], ['mine', `My library (${myLib.length})`], ['favs', `Favourites (${favs.length})`]].map(([k, t]) => `<button type="button" role="tab" data-libtab="${k}" aria-pressed="${lib.tab === k}">${esc(t)}</button>`).join('')}</div>
   <div class="libfilters">
     <div class="grow"><label class="mini" for="libQ">Search</label><input class="field" id="libQ" type="search" value="${esc(lib.q)}" placeholder="Bridge, calf, nerve slider"></div>
     <div>${sel('libRegion', 'Region', lib.region, [['', 'All regions'], ...REGIONS])}</div>
     <div>${sel('libType', 'Type', lib.type, [['', 'All types'], ...Object.entries(TYPE_NAME)])}</div>
     <div>${sel('libEq', 'Equipment', lib.eq, [['', 'Any'], ...Object.entries(EQ_NAME)])}</div>
   </div>
   <div class="row"><button type="button" class="toggle" data-libfit aria-pressed="${lib.fit}"><i></i>Ranked matches for ${esc(f.name || 'this client')} (${esc(COND_NAME[f.condition] || '')}, ${esc(REGION_NAME[f.region] || '')})</button></div>
   <p class="mini">${items.length} exercise${items.length === 1 ? '' : 's'}</p>
   <ul class="liblist">${items.map(e => `<li class="glass">
      <div class="li-main"><b>${esc(e.name)}</b>${badge(e)}${e.src === 'mine' ? `<span class="tagb good">Evidence-approved, ${esc((EVIDENCE.find(v => v[0] === e.evidence) || [, 'reference'])[1].toLowerCase())}</span>` : ''}
        <span class="meta">${esc(e.r.map(r => REGION_NAME[r]).join(', '))}; ${esc(TYPE_NAME[e.type])}; level ${e.lvl}; ${esc(EQ_NAME[e.eq] || e.eq)}</span>
        <span class="cue">${esc(e.cue)}</span>${movementGuide(e)}${related(e)}</div>
      <div class="li-act">
        <button type="button" class="star" data-fav="${esc(e.id)}" aria-pressed="${favs.includes(e.id)}" aria-label="Favourite ${esc(e.name)}">${ICON.star}</button>
        ${e.src === 'mine' ? `<button type="button" class="btn small" data-editmine="${esc(e.id)}">Edit</button>` : ''}
        ${`<button type="button" class="btn small ${inPlan.has(e.id) ? '' : 'go'}" data-libadd="${esc(e.id)}" ${inPlan.has(e.id) || plan.avoidIds.includes(e.id) ? 'disabled' : ''}>${plan.avoidIds.includes(e.id) ? 'Blocked' : inPlan.has(e.id) ? 'In plan' : 'Add'}</button>`}</div></li>`).join('') || '<li class="empty">Nothing matches. Clear a filter or turn off “Only exercises that suit”.</li>'}</ul>
   <div class="libfoot glass">
     <button class="btn go" type="button" data-newmine>Add a proven exercise</button>
     <button class="btn" type="button" data-exportmine ${myLib.length ? '' : 'disabled'}>Copy my library</button>
     <button class="btn" type="button" data-importmine>Import</button>
   </div>`;
}

/* ---------- Strict entry for custom exercises: evidence check + second-physio approval ---------- */
const REF_HOSTS = ['pubmed.ncbi.nlm.nih.gov','ncbi.nlm.nih.gov','doi.org','jospt.org','bjsm.bmj.com','bmj.com','cochranelibrary.com','nice.org.uk','pedro.org.au','academic.oup.com','journals.lww.com','sciencedirect.com','link.springer.com','tandfonline.com','thelancet.com','nejm.org','journals.sagepub.com','onlinelibrary.wiley.com','orthopt.org','apta.org','jamanetwork.com','mdpi.com','frontiersin.org','journals.plos.org'];
const LAYMAN = /\b(detox|miracle|cure[sd]?|fat ?burn\w*|toning|tone up|magic|secret|guaranteed|instant|crack\w*|realign\w*|hack\w*|quick fix|spot reduc\w*|viral|trending|melt|slim)\b/i;
const EVIDENCE = [['sr', 'Systematic review or meta-analysis'], ['rct', 'Randomised controlled trial'], ['cpg', 'Clinical practice guideline']];
const blankForm = () => ({ name:'', r:[f.region], type:'str', lvl:2, eq:'none', pos:'stand', cond:[], goals:[], target:'', purpose:'', steps:'', sets:'', reps:'', hold:'', rest:'', perWeek:'', progression:'', regression:'', contra:'', evidence:'', ref:'', author:'' });

function refOk(ref) {
  if (/\b10\.\d{4,9}\/\S+/.test(ref) || /\bPMID:?\s*\d{6,9}\b/i.test(ref)) return true;
  const m = ref.match(/https?:\/\/([^\/\s]+)/i);
  return !!m && REF_HOSTS.some(h => m[1].toLowerCase() === h || m[1].toLowerCase().endsWith('.' + h));
}
function validateEx(x) {
  const n = v => Number(v), lines = String(x.steps || '').split('\n').map(s => s.trim()).filter(Boolean);
  const dupe = LIB.find(e => e.name.toLowerCase() === String(x.name).trim().toLowerCase());
  const words = [x.name, x.purpose, x.steps].join(' ');
  return [
    ['Clear name (4–60 characters)', String(x.name).trim().length >= 4 && String(x.name).trim().length <= 60],
    ['Not already in the Prescriptor library', !dupe],
    ['No non-clinical claims (detox, toning, cure, fat burn…)', !LAYMAN.test(words)],
    ['Body region chosen', (x.r || []).length > 0],
    ['At least one condition it is proven for', (x.cond || []).length > 0],
    ['Target muscle or structure named', String(x.target).trim().length >= 3],
    ['Clinical purpose explained (40+ characters)', String(x.purpose).trim().length >= 40],
    ['At least 2 technique steps', lines.length >= 2 && lines.every(l => l.length >= 8)],
    ['Sets 1–6', n(x.sets) >= 1 && n(x.sets) <= 6],
    ['Reps 1–30 or hold 5–120 s', (n(x.reps) >= 1 && n(x.reps) <= 30) || (n(x.hold) >= 5 && n(x.hold) <= 120)],
    ['Rest 0–300 s', x.rest !== '' && n(x.rest) >= 0 && n(x.rest) <= 300],
    ['Days a week 1–7', n(x.perWeek) >= 1 && n(x.perWeek) <= 7],
    ['Progression described', String(x.progression).trim().length >= 15],
    ['Regression described', String(x.regression).trim().length >= 15],
    ['Contraindications or precautions listed', String(x.contra).trim().length >= 10],
    ['Evidence level: review, trial or guideline', EVIDENCE.some(e => e[0] === x.evidence)],
    ['Reference with DOI, PMID or journal link', refOk(String(x.ref))],
    ['Your name as the submitting physio', String(x.author).trim().length >= 3],
  ];
}
function checksHTML(x) {
  const v = validateEx(x), ok = v.filter(c => c[1]).length;
  return `<div class="checkhead"><b>${ok}/${v.length}</b> evidence checks passed<div class="bar"><i style="width:${ok / v.length * 100}%"></i></div></div>
   <ul class="checks">${v.map(([t, pass]) => `<li class="${pass ? 'pass' : ''}">${pass ? '✓' : '○'} ${esc(t)}</li>`).join('')}</ul>`;
}

function libForm() {
  const x = lib.form;
  const chips = (id, o, vals) => `<div class="opts" data-formmulti="${id}">${o.map(([k, t]) => `<button type="button" data-fv="${k}" aria-pressed="${vals.includes(k)}">${esc(t)}</button>`).join('')}</div>`;
  const one = (id, o, v) => `<div class="opts" data-formone="${id}">${o.map(([k, t]) => `<button type="button" data-fv="${k}" aria-pressed="${String(v) === String(k)}">${esc(t)}</button>`).join('')}</div>`;
  const inp = (id, label, ph, type = 'text', hint = '') => `<div class="q"><label class="ql" for="mf-${id}">${label}${hint ? `<small>${hint}</small>` : ''}</label><input class="field" id="mf-${id}" data-mf="${id}" type="${type}" maxlength="300" ${type === 'number' ? 'inputmode="numeric"' : ''} value="${esc(x[id])}" placeholder="${esc(ph)}"></div>`;
  const area = (id, label, ph, hint = '') => `<div class="q"><label class="ql" for="mf-${id}">${label}${hint ? `<small>${hint}</small>` : ''}</label><textarea class="field" id="mf-${id}" data-mf="${id}" rows="3" maxlength="1200" placeholder="${esc(ph)}">${esc(x[id])}</textarea></div>`;

  if (x.import) return `<div class="libhead"><h2>Import exercises</h2><button class="btn" type="button" data-cancelform aria-label="Close">${ICON.remove}</button></div>
    <p class="lead">Paste a library copied from another Exercise Prescriptor. Each exercise that passes every evidence check is approved straight away; the rest are rejected with the reasons.</p>
    <textarea class="field" id="importText" rows="8" placeholder='[{"name":"..."}]'></textarea>
    <div class="row"><button class="btn go" type="button" data-doimport>Check and import</button><button class="btn" type="button" data-cancelform>Cancel</button></div>
    <div id="importReport"></div>`;

  return `<div class="libhead"><h2>${x.id ? 'Edit exercise' : 'New proven exercise'}</h2><button class="btn" type="button" data-cancelform aria-label="Close">${ICON.remove}</button></div>
   <p class="lead">Fill in the template and attach the article. When every evidence check passes, the exercise is approved straight away and can be prescribed.</p>
   <div class="formwrap"><div>
    <h4 class="fsec">The exercise</h4>
    <div class="grid2">${inp('name', 'Name', 'Copenhagen adduction, long lever')}${inp('target', 'Target muscle or structure', 'Hip adductors')}</div>
    <div class="q"><span class="ql">Body regions</span>${chips('r', REGIONS, x.r)}</div>
    <div class="grid2"><div class="q"><span class="ql">Type</span>${one('type', Object.entries(TYPE_NAME), x.type)}</div><div class="q"><span class="ql">Level</span>${one('lvl', [[1, '1 Protect'], [2, '2 Build'], [3, '3 Load']], x.lvl)}</div>
    <div class="q"><span class="ql">Equipment</span>${one('eq', Object.entries(EQ_NAME), x.eq)}</div><div class="q"><span class="ql">Position</span>${one('pos', [['lie', 'Lying'], ['sit', 'Sitting'], ['stand', 'Standing']], x.pos)}</div></div>
    <div class="q"><span class="ql">Proven for these conditions</span>${chips('cond', Q.condition.o.filter(o => o[0] !== 'other'), x.cond)}</div>
    <div class="q"><span class="ql">Goals it trains</span>${chips('goals', Q.goals.o, x.goals)}</div>
    ${area('purpose', 'Clinical purpose', 'Why this exercise, for which impairment, and what change it produces', '40 characters or more')}
    ${area('steps', 'Technique, one step per line', 'Lie on your side with the top leg supported on a bench\nLift the body into a side plank and hold', 'At least 2 steps')}
    <h4 class="fsec">Dose</h4>
    <div class="dosegrid">${inp('sets', 'Sets', '3', 'number')}${inp('reps', 'Reps', '10', 'number')}${inp('hold', 'or hold, s', '30', 'number')}${inp('rest', 'Rest, s', '60', 'number')}${inp('perWeek', 'Days a week', '3', 'number')}</div>
    <div class="grid2">${area('progression', 'Progression', 'Lengthen the lever to the ankle; add 10 s hold')}${area('regression', 'Regression', 'Short lever with the knee on the bench')}</div>
    ${area('contra', 'Contraindications and precautions', 'Acute adductor tear in the first week; pubic symphysis pain')}
    <h4 class="fsec">Evidence</h4>
    <div class="q"><span class="ql">Evidence level</span>${one('evidence', EVIDENCE, x.evidence)}</div>
    ${inp('ref', 'Reference', 'doi:10.xxxx/… or PMID 12345678 or a journal link', 'text', 'DOI, PMID, or a link to PubMed, a journal or a guideline body')}
    ${inp('author', 'Your name', 'Dr Syson Jose')}
   </div>
   <aside class="checkbox glass" id="mfChecks">${checksHTML(x)}</aside></div>
   <div class="row"><button class="btn go" type="button" data-saveform id="mfSave" ${validateEx(x).every(c => c[1]) ? '' : 'disabled'}>Submit article and approve</button>${x.id ? '<button class="btn" type="button" data-deletemine>Delete</button>' : ''}<button class="btn" type="button" data-cancelform>Cancel</button></div>`;
}
function readForm() {
  const x = lib.form; if (!x || x.import || x.review) return;
  document.querySelectorAll('[data-mf]').forEach(el => { x[el.dataset.mf] = el.value; });
}
function refreshChecks() {
  readForm(); const c = $('#mfChecks'); if (c) c.innerHTML = checksHTML(lib.form);
  const s = $('#mfSave'); if (s) s.disabled = !validateEx(lib.form).every(c => c[1]);
}
function toRecord(x, id) {
  const reps = Number(x.reps), hold = Number(x.hold);
  return { id, name: String(x.name).trim(), r: x.r, type: x.type, lvl: Number(x.lvl), eq: x.eq, pos: x.pos, goals: x.goals || [], cond: x.cond,
    target: String(x.target).trim(), purpose: String(x.purpose).trim(), steps: String(x.steps).trim(),
    sets: Number(x.sets), reps: reps || '', hold: hold || '', rest: Number(x.rest), perWeek: Number(x.perWeek),
    progression: String(x.progression).trim(), regression: String(x.regression).trim(), contra: String(x.contra).trim(),
    evidence: x.evidence, ref: String(x.ref).trim(), author: String(x.author).trim(),
    cue: String(x.steps).split('\n').map(s => s.trim()).filter(Boolean).join(' '),
    customDose: `${x.sets} × ${reps ? reps + ' reps' : hold + ' s hold'}, rest ${x.rest} s`, customFreq: `${x.perWeek} day${Number(x.perWeek) > 1 ? 's' : ''} a week`,
    src: 'mine', status: 'approved', approvedOn: new Date().toISOString().slice(0, 10), sportOnly: false };
}
function saveMine() {
  if (Vault.locked) { showLock(); return; }
  readForm(); const x = lib.form;
  if (!validateEx(x).every(c => c[1])) { toast('Every evidence check must pass first.'); return; }
  const rec = toRecord(x, x.id || 'my-' + Date.now().toString(36));
  myLib = x.id ? myLib.map(e => e.id === x.id ? rec : e) : [...myLib, rec];
  opts.pinned = opts.pinned.filter(id => id !== rec.id);
  toast(libStore.setMine(myLib) ? 'Evidence checks passed. Approved and ready to prescribe.' : 'Approved for this session only; this browser blocks storage.');
  lib.form = null; lib.tab = 'mine'; buzz([12, 40, 24]); renderPlan(false);
}
function doImport() {
  let arr; try { arr = JSON.parse($('#importText').value); } catch { arr = null; }
  if (!Array.isArray(arr)) { toast('That text is not a valid exercise library.'); return; }
  if (arr.length > 200) { toast('Import at most 200 exercises at a time.'); return; }
  const KEYS = Object.keys(blankForm());
  arr = arr.map(raw => { const o = {}; if (raw && typeof raw === 'object') KEYS.forEach(k => { if (k in raw) o[k] = Array.isArray(raw[k]) ? raw[k].slice(0, 20).map(v => String(v).slice(0, 40)) : String(raw[k]).slice(0, 1200); }); return o; });
  const ok = [], bad = [];
  arr.forEach((raw, i) => {
    const x = { ...blankForm(), ...(raw || {}) };
    x.r = Array.isArray(x.r) ? x.r.filter(r => REGION_NAME[r]) : []; x.cond = Array.isArray(x.cond) ? x.cond.filter(c => COND_NAME[c] && c !== 'other') : [];
    x.goals = Array.isArray(x.goals) ? x.goals.filter(g => Q.goals.o.some(o => o[0] === g)) : [];
    if (!TYPE_NAME[x.type]) x.type = 'str'; if (!EQ_NAME[x.eq]) x.eq = 'none'; if (!['lie', 'sit', 'stand'].includes(x.pos)) x.pos = 'stand';
    const fails = validateEx(x).filter(c => !c[1]).map(c => c[0]);
    fails.length ? bad.push([x.name || `Item ${i + 1}`, fails]) : ok.push(toRecord(x, 'my-' + Math.random().toString(36).slice(2, 9)));
  });
  if (ok.length) { myLib = [...myLib, ...ok]; libStore.setMine(myLib); }
  $('#importReport').innerHTML = `<div class="glass reviewcard"><p><b>${ok.length} approved</b> and ready to prescribe. <b>${bad.length} rejected.</b></p>${bad.map(([n, fl]) => `<p class="mini"><b>${esc(n)}</b>: ${esc(fl.join('; '))}</p>`).join('')}</div>`;
  buzz(); if (ok.length) { toast(`${ok.length} approved and added.`); setTimeout(() => renderPlan(false), 1800); }
}

function setVal(id, v, multi) {
  if (multi) { const s = new Set(f[id]); s.has(v) ? s.delete(v) : s.add(v); f[id] = [...s]; }
  else f[id] = (id === 'age' || id === 'pain') ? Number(v) : v;
  if (Q[id]) touched.add(Q[id].n);
  if (id === 'condition' && !SPORT_CONDS.includes(v) && !f.goals.includes('sport')) f.rtsPhase = '';
  if (id === 'condition' && SPORT_CONDS.includes(v) && !f.rtsPhase) f.rtsPhase = 'strength';
  opts.removed = [];
}
function applyCase(k) {
  const c = CASES.find(x => x[0] === k); if (!c) return;
  caseKey = k; f = { ...DEFAULTS, name: f.name, ...c[3] };
  touched = new Set(Object.keys(c[3]).filter(id => Q[id]).map(id => Q[id].n)); touched.add(1);
  opts = { pinned:[], removed:[], levelShift:0, countShift:0 };
}
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); buzz(20); toast(msg); }
  catch { const box = $('#copyBox'), t = $('#copyText'); t.value = text; box.hidden = false; document.body.classList.add('locked'); t.focus(); t.select(); }
}
/* ---------- The physio decides: review, adapt and confirm before anything is shared ---------- */
const ackInfo = () => { try { return JSON.parse(LS.get('rx-ack') || 'null'); } catch { return null; } };
let review = { sig: '', by: '', on: '' };
const planSig = () => JSON.stringify([plan.level, plan.exercises.map(e => [e.id, e.dose, e.freq, e.note || ''])]);
const reviewed = () => !!plan && review.sig === planSig() && !!review.by;
function confirmCard() {
  const ok = reviewed(), name = review.by || (ackInfo() || {}).name || '';
  return `<section class="glass confirm${ok ? ' done' : ''}" id="confirmCard"><h4>${ok ? '✓ Confirmed by ' + esc(review.by) : 'Your clinical decision'}</h4>
    <p>${ok ? 'This plan is confirmed and can be shared. Any further change to the plan needs a new confirmation.' : 'Everything above is a suggestion. Check each exercise, dose and precaution against your own assessment, change anything you disagree with, then confirm. Nothing can be shared until you do.'}</p>
    <div class="confirmrow"><div class="q"><label class="ql" for="rv-physio">Prescribing physiotherapist</label><input class="field" id="rv-physio" maxlength="80" value="${esc(name)}" placeholder="Dr Syson Jose"></div>
    <label class="tick"><input type="checkbox" id="rv-ok" ${ok ? 'checked' : ''}> I have reviewed this plan with my own clinical judgement, adapted it where needed, and I take responsibility for prescribing it.</label></div></section>`;
}
/* A client reference that is a phone number opens that client's WhatsApp chat directly */
function waNum(ref) {
  const r = String(ref || '').trim(); if (!/^[+\d][\d\s()-]{8,}$/.test(r)) return '';
  const d = r.replace(/\D/g, '');
  if (d.length === 10 && /^[6-9]/.test(d)) return '91' + d;
  if (d.length === 11 && d[0] === '0') return '91' + d.slice(1);
  if (d.length >= 11 && d.length <= 15) return d;
  return '';
}
const isPhoneRef = ref => !!waNum(ref);
async function sendWa(text, ref = f.name, what = 'plan') {
  track(what + '-sent'); setTimeout(maybeSupport, 0);
  const n = waNum(ref);
  if (n) { const w = window.open(`https://wa.me/${n}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); if (w) { toast('Opening your client’s WhatsApp chat…'); return; } }
  try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
  copy(text, 'Plan copied. Paste it into your client’s WhatsApp chat.');
}
function waText() { return planWa(plan, f.name, review.by, review.on); }
function planWa(p, ref, by, on) {
  const L = [`*Your exercise plan${ref && !isPhoneRef(ref) ? ', ' + ref : ''}*`, ''];
  if (p.goalText) L.push(`Goal: ${p.goalText}`, '');
  p.exercises.forEach((e, i) => L.push(`*${i + 1}. ${e.name}*`, e.dose, e.freq, `Tip: ${e.cue}`, ...(e.note ? [`Note from your physio: ${e.note}`] : []), ''));
  L.push('*Daily activity*', p.activity, '', '*Pain rule*', p.painRule, '', `See you for review in ${p.review}.`, '', `Prescribed by ${by}, physiotherapist, ${on}. Contact your physiotherapist before changing this plan, and stop and call if pain is much worse.`);
  return L.join('\n');
}
function notesText() {
  const p = plan;
  return [`${f.name || 'Client'}, ${new Date().toLocaleDateString('en-IN')}`, ...(assessSummary().length ? ['Measured today: ' + assessSummary().join('; ') + '.'] : []), ...(Object.keys(opts.trials || {}).length && plan ? ['Tried in clinic: ' + plan.exercises.filter(x => (opts.trials || {})[x.id]).map(x => { const t = opts.trials[x.id]; return `${x.name} (pain ${t.pain ?? '–'}/10${t.feel ? ', ' + FEEL.find(y => y[0] === t.feel)[1].toLowerCase() : ''})`; }).join('; ') + '.'] : []), ...(Object.keys(f.tests || {}).length ? ['Special tests: ' + Object.entries(f.tests).map(([id, r]) => `${stName(id)} ${r === 'pos' ? 'positive' : 'negative'}`).join('; ') + '.'] : []), ...(plan ? (() => { const { ph, cur } = protocolPhases(plan); return [`Protocol: phase ${cur + 1} of 3 (${ph[cur].name}, weeks ${ph[cur].weeks[0]}–${ph[cur].weeks[1]}). Move on when: ${ph[cur].next}`]; })() : []), ...((f.spots || []).length ? [`Pain points: ${f.spots.map(spotLabel).join(', ')} (main: ${spotLabel(f.spots[0])}).${(f.circles || []).length ? ` ${f.circles.length} area${f.circles.length > 1 ? 's' : ''} circled on the body chart.` : ''}${(f.painType || []).length ? ` Pain feels: ${f.painType.map(k => PAIN_TYPES.find(x => x[0] === k)[1].toLowerCase()).join(', ')}.` : ''}`] : []), `Prescribed by ${review.by}, physiotherapist, after clinical review on ${review.on}. Exercise Prescriptor suggestions were used as decision support only; final decisions are the physiotherapist's.`, `Level ${p.level} (${p.levelName}); review ${p.review}.`, ...p.flags, 'Exercises:', ...p.exercises.map(e => `- ${e.name}: ${e.dose}; ${e.freq}`), `Activity: ${p.activity}`, `Pain rule: ${p.painRule}`, ...(p.precautions.length ? ['Precautions:', ...p.precautions.map(t => '- ' + t)] : []), 'Reasoning:', ...p.why.map(([k, v]) => `- ${k}: ${v}`)].join('\n');
}
function go(n) {
  n = Math.max(0, Math.min(5, n));
  if (n > 0 && !f.region) { toast('Tap at least one painful point on the body first.'); return; }
  if (n > 1 && f.condition === 'other' && !f.conditionCat) { toast('Choose orthopaedic or sports injury first.'); step = 1; render(false); return; }
  if (n === 5 && step !== 5) track('plan');
  step = n; qi = 0; interlude = false; buzz(n === 5 ? [12, 40, 24] : 8); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', e => {
  const b = e.target.closest('button, .spot, .scrim'); if (!b) return;
  if (b.dataset.qnav) { qMove(Number(b.dataset.qnav)); return; }
  if (b.dataset.mode) { focusMode = b.dataset.mode === 'focus'; LS.set('rx-flow', focusMode ? 'focus' : 'all'); qi = 0; interlude = false; buzz(); render(); return; }
  if(b.dataset.zoom){atlasZoom=b.dataset.zoom;render(false);buzz();return;}
  if (b.dataset.view) { mapView = b.dataset.view; buzz(); render(false); return; }
  if (b.id === 'equipAddBtn') { addEquip(); return; }
  if (b.dataset.unequip) { f.equipCustom = f.equipCustom.filter(x => x !== b.dataset.unequip); buzz(); render(false); return; }
  if (b.classList.contains('spot')) { if (circleMode) return; const id = b.dataset.spot, sp = [...(f.spots || [])]; setSpots(sp.includes(id) ? sp.filter(x => x !== id) : [...sp, id]); buzz(sp.includes(id) ? 6 : 12); render(false); showTip(id, sp.includes(id) ? 'Removed' : ''); return; }
  if (b.hasAttribute('data-circlemode')) { circleMode = !circleMode; buzz(); render(false); return; }
  if (b.hasAttribute('data-clearcircles')) { f.circles = []; buzz(); render(false); toast('Circled areas cleared. Marked points stay.'); return; }
  if (b.dataset.ptype) { const k = b.dataset.ptype, t = f.painType || []; f.painType = t.includes(k) ? t.filter(x => x !== k) : [...t, k]; touched.add(4); buzz(8); render(false); return; }
  if (b.dataset.unspot) { setSpots((f.spots || []).filter(x => x !== b.dataset.unspot)); buzz(); render(false); return; }
  if (b.dataset.mainspot) { const id = b.dataset.mainspot; setSpots([id, ...(f.spots || []).filter(x => x !== id)]); buzz(12); render(false); toast(`${spotLabel(id)} is now the main complaint.`); return; }
  if (b.dataset.step !== undefined) { go(Number(b.dataset.step)); return; }
  if (b.dataset.blank !== undefined) { f = { ...DEFAULTS, name: '', consent: false }; touched = new Set(); caseKey = ''; opts = { pinned:[], removed:[], levelShift:0, countShift:0 }; review = { sig: '', by: '', on: '' }; buzz(); render(false); toast('Blank form ready. Tap the painful points to begin.'); return; }
  if (b.dataset.case) { atlasZoom='full'; applyCase(b.dataset.case); buzz(); render(false); toast('Case loaded. Change only what differs.'); return; }
  if (b.dataset.open) { const s = store.get()[b.dataset.open]; if (s) { f = { ...DEFAULTS, ...s.f }; touched = new Set(s.touched || []); opts = { pinned:[], removed:[], levelShift:0, countShift:0, ...(s.opts || {}) }; caseKey = ''; go(5); } return; }
  if (b.dataset.q && b.dataset.v !== undefined) {
    setVal(b.dataset.q, b.dataset.v, b.hasAttribute('data-multi')); buzz();
    const v = f[b.dataset.q];
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', Array.isArray(v) ? v.includes(x.dataset.v) : String(v) === x.dataset.v));
    if (focusMode && step > 0 && Q[b.dataset.q] && Q[b.dataset.q].t === 'one' && !Q[b.dataset.q].groups) { b.classList.add('chosen'); updateRing(); setTimeout(() => qMove(1), 420); return; }
    if (focusMode && step > 0 && b.dataset.q === 'condition') { b.classList.add('chosen'); updateRing(); setTimeout(() => { if (f.condition === 'other') render(false); else qMove(1); }, 420); return; }
    if (['redflags', 'condition', 'conditionCat'].includes(b.dataset.q)) render(false);
    if (focusMode && step > 0) { const n = $('#stage [data-qnav="1"]'); if (n) n.textContent = qi === visibleQs(step).length - 1 ? 'Finish ' + STEPS[step].label.toLowerCase() : 'Continue'; }
    updateRing(); renderDock(); return;
  }

  /* library drawer and plan editing */
  if (b.id === 'openLib' || b.dataset.openlib !== undefined) { if (route === 'library') return; lib.open = true; lib.region = f.region; lib.form = null; buzz(); renderLib(); setTimeout(() => $('#libQ')?.focus(), 50); return; }
  if (b.dataset.closelib !== undefined) { if (route === 'library') { location.hash = 'prescribe'; return; } lib.open = false; renderLib(); return; }
  if (b.dataset.libtab) { lib.tab = b.dataset.libtab; buzz(); renderLib(); return; }
  if (b.dataset.libfit !== undefined) { lib.fit = !lib.fit; buzz(); renderLib(); return; }
  if (b.dataset.fav) { const id = b.dataset.fav; favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id]; libStore.setFavs(favs); buzz(); renderLib(); return; }
  if (b.dataset.libadd) { const id = b.dataset.libadd; if (!opts.pinned.includes(id)) opts.pinned.push(id); opts.removed = opts.removed.filter(x => x !== id); opts.countShift++; buzz(20); renderPlan(false); toast('Added to the plan.'); return; }
  if (b.dataset.newmine !== undefined) { lib.form = blankForm(); renderLib(); return; }
  if (b.dataset.editmine) { const x = myLib.find(e => e.id === b.dataset.editmine); if (x) { lib.form = { ...blankForm(), ...JSON.parse(JSON.stringify(x)), reps: x.reps || '', hold: x.hold || '' }; renderLib(); } return; }
  if (b.dataset.importmine !== undefined) { lib.form = { import: true }; renderLib(); return; }
  if (b.dataset.exportmine !== undefined) { copy(JSON.stringify(myLib.map(({ id, src, status, reviewer, reviewerReg, approvedOn, ...rest }) => rest)), 'Copied. Each exercise is re-checked against the evidence rules when imported.'); return; }
  if (b.dataset.doimport !== undefined) { doImport(); return; }
  if (b.dataset.cancelform !== undefined) { lib.form = null; renderLib(); return; }
  if (b.dataset.saveform !== undefined) { saveMine(); return; }
  if (b.dataset.deletemine !== undefined) { const id = lib.form.id; myLib = myLib.filter(e => e.id !== id); libStore.setMine(myLib); opts.pinned = opts.pinned.filter(x => x !== id); lib.form = null; toast('Exercise deleted.'); renderPlan(false); return; }
  if (b.dataset.fv !== undefined && lib.form) {
    readForm(); const g = b.parentElement, v = b.dataset.fv;
    if (g.dataset.formmulti) { const k = g.dataset.formmulti, a = new Set(lib.form[k]); a.has(v) ? a.delete(v) : a.add(v); lib.form[k] = [...a]; }
    else lib.form[g.dataset.formone] = g.dataset.formone === 'lvl' ? Number(v) : v;
    const sc = document.querySelector('.panel').scrollTop; buzz(); renderLib(); document.querySelector('.panel').scrollTop = sc; return;
  }
  if (b.dataset.move) { const ids = plan.exercises.map(e => e.id), i = ids.indexOf(b.dataset.move), j = i + Number(b.dataset.dir); if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; opts.order = ids; buzz(); renderPlan(false); return; }
  if (b.dataset.edit) { opts.editing = b.dataset.edit; renderPlan(false); setTimeout(() => $('#ed-dose')?.focus(), 0); return; }
  if (b.hasAttribute('data-dosebuild')) {
    for (const field of document.querySelectorAll('.rxfields input')) if (!field.reportValidity()) return;
    const rest = $('#drest').value;
    $('#ed-dose').value = $('#dsets').value + ' × ' + $('#dcount').value + ' ' + $('#dunit').value + (rest ? ', rest ' + rest + ' s' : '');
    $('#ed-dose').focus(); return;
  }
  if (b.dataset.saveedit) { if (!$('#ed-dose').value.trim() || !$('#ed-freq').value.trim()) return toast('Enter a dose and frequency.'); opts.edits = opts.edits || {}; opts.edits[b.dataset.saveedit] = { dose: $('#ed-dose').value.trim(), freq: $('#ed-freq').value.trim(), note: $('#ed-note').value.trim() }; if (!opts.pinned.includes(b.dataset.saveedit)) opts.pinned.push(b.dataset.saveedit); opts.editing = null; buzz(20); renderPlan(false); toast('Dose updated and exercise kept.'); return; }
  if (b.dataset.resetedit) { delete opts.edits[b.dataset.resetedit]; opts.editing = null; renderPlan(false); return; }
  if (b.dataset.canceledit !== undefined) { opts.editing = null; renderPlan(false); return; }
  if (step !== 5) return;
  const id = b.dataset.pin || b.dataset.swap || b.dataset.remove || b.dataset.add;
  if (b.id === 'lvlUp' || b.id === 'lvlDown') { opts.levelShift += b.id === 'lvlUp' ? 1 : -1; opts.removed = []; buzz(); renderPlan(false); }
  else if (b.dataset.pin) { opts.pinned = opts.pinned.includes(id) ? opts.pinned.filter(x => x !== id) : [...opts.pinned, id]; buzz(); renderPlan(false); }
  else if (b.dataset.swap) { opts.pinned = opts.pinned.filter(x => x !== id); opts.removed.push(id); buzz(); renderPlan(false); toast('Swapped for the next best fit.'); }
  else if (b.dataset.remove) { opts.pinned = opts.pinned.filter(x => x !== id); opts.removed.push(id); opts.countShift--; buzz(); renderPlan(false); }
  else if (b.dataset.add) { opts.countShift++; opts.pinned.push(id); opts.removed = opts.removed.filter(x => x !== id); buzz(); renderPlan(false); }
  else if (b.id === 'copyWa') { if (!reviewed()) { toast('Confirm your review first.'); return; } sendWa(waText()); }
  else if (b.id === 'copyNotes') { if (!reviewed()) { toast('Confirm your review first.'); return; } copy(notesText(), 'Clinical notes copied.'); }
  else if (b.id === 'save') {
    if (!f.name.trim()) { toast('Add a client reference on the first step to save.'); return; }
    if (!f.consent) { toast('Tick client consent on the first step before saving.'); return; }
    if (!Vault.enabled()) { showAcct('create', { later: true }); toast('Create your account first: client records are always encrypted.'); return; }
    if (Vault.locked) { showLock(); return; }
    const all = store.get(), key = f.name.trim(), today = todayKey();
    const visits = ((all[key] || {}).visits || []).filter(v => v.d !== today).concat([{ d: today, pain: Number(f.pain), level: plan.level, n: plan.exercises.length }]);
    all[key] = { f, touched: [...touched], opts, savedOn: today, confirmedBy: reviewed() ? review.by : '', confirmedOn: reviewed() ? review.on : '', visits, due: addDays(today, plan.review === '1 week' ? 7 : 14) };
    toast(store.set(all) ? (Vault.enabled() ? 'Saved, encrypted on this device.' : 'Saved on this device.') : 'Saving is not available in this browser.'); buzz(20);
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'rv-ok') {
    const name = $('#rv-physio').value.trim();
    if (e.target.checked) {
      if (name.length < 3) { e.target.checked = false; toast('Add your name as the prescribing physiotherapist.'); $('#rv-physio').focus(); return; }
      review = { sig: planSig(), by: name, on: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) }; buzz([12, 40, 24]); toast('Confirmed. You can now share the plan.');
    } else review = { sig: '', by: '', on: '' };
    $('#confirmCard').outerHTML = confirmCard(); const pt = $('#planTools'); if (pt) pt.outerHTML = planTools(); renderDock(); return;
  }
});
document.addEventListener('change', e => { const m = { libRegion: 'region', libType: 'type', libEq: 'eq' }[e.target.id]; if (m) { lib[m] = e.target.value; renderLib(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && focusMode && step > 0 && route === 'prescribe' && !e.target.closest('textarea, button, a, #lock, #ack') && !lib.open) { e.preventDefault(); qMove(1); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && lib.open) { lib.form ? (lib.form = null) : (lib.open = false); renderLib(); } });
document.addEventListener('keydown', e => { if (e.target.id === 'q-equipAdd' && e.key === 'Enter') { e.preventDefault(); addEquip(); } });
document.addEventListener('keydown', e => { const s = e.target.closest && e.target.closest('.spot'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); s.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset && el.dataset.mf) { refreshChecks(); return; }
  if (el.id === 'q-consent') { f.consent = el.checked; return; }
  if (el.id === 'libQ') { lib.q = el.value; clearTimeout(window._lq); window._lq = setTimeout(() => { renderLib(); const i = $('#libQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 200); return; } if (!el.dataset || !el.dataset.q) return;
  if (el.dataset.q === 'name') { f.name = el.value; return; }
  if (el.type === 'range') { setVal('pain', el.value); $('#o-pain').textContent = el.value + '/10'; }
  else { f[el.dataset.q] = el.type === 'number' ? Number(el.value) : el.value; touched.add(Q[el.dataset.q].n); }
  updateRing(); renderDock();
});

window.claude?.hot?.snapshot?.(() => ({ f, touched: [...touched], step, opts, caseKey }));
const start = d => {
  if (d && d.f) { f = { ...DEFAULTS, ...d.f }; touched = new Set(d.touched || []); step = d.step || 0; opts = { ...opts, ...(d.opts || {}) }; caseKey = d.caseKey || ''; }
  else { applyCase('knee-oa'); f.name = 'LR-0412'; }
  render();
};

/* ---------- Web app: pages, clients, security controls, lock screen ---------- */
const ROUTES = ['prescribe', 'assess', 'review', 'learn', 'library', 'handbook', 'clients', 'resources', 'references', 'security', 'ethics', 'privacy', 'about'];
let route = 'prescribe';
function showRoute() {
  closeCapture();
  const h = (location.hash || '').slice(1);
  if (h === 'intake') { route = 'intake'; document.querySelectorAll('.page').forEach(p => { p.hidden = p.dataset.page !== 'intake'; }); document.body.dataset.route = 'intake'; document.querySelectorAll('.sitenav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.route === 'prescribe')); renderIntake(); ensureGuide('intake'); enterAnim('intake'); window.scrollTo(0, 0); return; }
  if (h.startsWith('intake-reply=')) { const code = h.slice(13); history.replaceState(null, '', '#prescribe'); setTimeout(() => importIntake(code), 300); }
  if (h.startsWith('home=')) { route = 'home'; document.querySelectorAll('.page').forEach(p => { p.hidden = p.dataset.page !== 'home'; }); document.body.dataset.route = 'home'; showHome(h.slice(5)); window.scrollTo(0, 0); return; }
  route = ROUTES.includes(h) ? h : (role === 'student' ? 'learn' : 'prescribe');
  if (role === 'student' && STUDENT_BLOCKED.includes(route)) { route = 'learn'; history.replaceState(null, '', '#learn'); toast('Prescribing and client records are for qualified physiotherapists.'); }
  document.querySelectorAll('.page').forEach(p => { p.hidden = p.dataset.page !== route; });
  document.querySelectorAll('.sitenav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.route === route));
  document.body.dataset.route = route;
  $('#siteNav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false');
  lib.open = route === 'library'; lib.form = route === 'library' ? lib.form : null;
  if (!plan) compute();
  if (route === 'prescribe') render(false);
  if (route === 'library') { lib.region = lib.region || f.region; renderLib(); }
  if (route === 'clients') renderClients();
  if (route === 'handbook') renderHB();
  if (route === 'security') renderVault();
  if (route === 'learn') renderLearn();
  if (route === 'assess') renderAssess();
  if (route === 'review') renderReview();
  if (route === 'privacy') renderMetricsPref();
  track('page/' + route);
  onRoute(route);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', showRoute);
$('#menuBtn').addEventListener('click', () => { const n = $('#siteNav'), o = n.classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', String(o)); });

const cl = { q: '', filter: 'all', sort: 'recent' };
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return dayKey(d); };
const daysBetween = (a2, b2) => Math.round((new Date(b2 + 'T00:00:00') - new Date(a2 + 'T00:00:00')) / 864e5);
const initials = n => (String(n).match(/[A-Za-z0-9]/g) || ['?']).slice(0, 2).join('').toUpperCase();
const hueOf = n => parseInt(fnv(String(n)), 36) % 360;
function ago(iso) { if (!iso) return 'No date'; const d = daysBetween(iso, todayKey()); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 30 ? `${d} days ago` : d < 365 ? `${Math.round(d / 30)} mo ago` : `${Math.round(d / 365)} yr ago`; }
function clientInfo(n, c) {
  const v = c.visits || [], last = v[v.length - 1], due = c.due || (c.savedOn ? addDays(c.savedOn, 14) : ''), left = due ? daysBetween(todayKey(), due) : null;
  const rising = v.length > 1 && v[v.length - 1].pain > v[0].pain;
  return { n, c, v, last, due, left, rising, confirmed: !!c.confirmedBy, when: c.savedOn || '' };
}
function clientsList(all) {
  const t = cl.q.trim().toLowerCase();
  let rows = Object.keys(all).map(n => clientInfo(n, all[n]));
  const counts = { all: rows.length, due: rows.filter(r => r.left !== null && r.left <= 2).length, draft: rows.filter(r => !r.confirmed).length, rising: rows.filter(r => r.rising).length };
  rows = rows.filter(r => (!t || [r.n, REGION_NAME[r.c.f.region], COND_NAME[r.c.f.condition]].join(' ').toLowerCase().includes(t))
    && (cl.filter === 'all' || (cl.filter === 'due' && r.left !== null && r.left <= 2) || (cl.filter === 'draft' && !r.confirmed) || (cl.filter === 'rising' && r.rising)));
  rows.sort(cl.sort === 'az' ? (x, y) => x.n.localeCompare(y.n) : cl.sort === 'due' ? (x, y) => (x.due || '9').localeCompare(y.due || '9') : (x, y) => y.when.localeCompare(x.when));
  const chips = [['all', 'All'], ['due', 'Review due'], ['draft', 'Drafts'], ['rising', 'Pain rising']].map(([k, l]) => `<button type="button" data-clfilter="${k}" aria-pressed="${cl.filter === k}">${l}<span>${counts[k]}</span></button>`).join('');
  const due = r => r.left === null ? '' : r.left < 0 ? `<span class="due over">Review overdue ${-r.left} d</span>` : r.left === 0 ? '<span class="due now">Review today</span>' : r.left <= 2 ? `<span class="due now">Review in ${r.left} d</span>` : `<span class="due">Review in ${r.left} d</span>`;
  const cards = rows.map(r => `<article class="ccard glass">
      <div class="ctop"><span class="avatar" style="--h:${hueOf(r.n)}" aria-hidden="true">${esc(initials(r.n))}</span>
        <div class="cid"><b>${esc(r.n)}</b><span>${esc(REGION_NAME[r.c.f.region] || 'No region')} · ${esc(COND_NAME[r.c.f.condition] || 'Condition not set')}</span></div>
        <span class="status ${r.confirmed ? 'ok' : 'draft'}">${r.confirmed ? 'Confirmed' : 'Draft'}</span></div>
      <dl class="cfacts"><div><dt>Last visit</dt><dd>${esc(ago(r.when))}</dd></div><div><dt>Visits</dt><dd>${r.v.length || 1}</dd></div><div><dt>Pain now</dt><dd>${esc(String(r.last ? r.last.pain : r.c.f.pain))}/10</dd></div></dl>
      ${r.v.length > 1 ? sparkline(r.v) : ''}
      <div class="cfoot">${due(r)}${r.c.f.consent ? '' : '<span class="due over">Consent missing</span>'}</div>
      <div class="cact"><button class="btn go" type="button" data-session="${esc(r.n)}">Session</button><button class="btn" type="button" data-followup="${esc(r.n)}">Follow-up</button><button class="btn" type="button" data-recheck="${esc(r.n)}">Re-check</button><button class="btn" type="button" data-open="${esc(r.n)}">Open plan</button>
        <button class="btn icon" type="button" data-delclient="${esc(r.n)}" aria-label="Delete ${esc(r.n)}" title="Delete">${ICON.remove}</button></div>
    </article>`).join('');
  return `<div class="cltools"><div class="clsearch"><input class="field" id="clQ" type="search" value="${esc(cl.q)}" placeholder="Search by reference, region or condition" aria-label="Search clients" autocomplete="off"></div>
      <select class="field clsort" id="clSort" aria-label="Sort clients"><option value="recent" ${cl.sort === 'recent' ? 'selected' : ''}>Most recent</option><option value="due" ${cl.sort === 'due' ? 'selected' : ''}>Review date</option><option value="az" ${cl.sort === 'az' ? 'selected' : ''}>A to Z</option></select></div>
    <div class="opts clchips" role="group" aria-label="Filter clients">${chips}</div>
    <div class="cgrid" id="clGrid">${cards || `<p class="empty">${counts.all ? 'No client matches this search or filter.' : ''}</p>`}</div>`;
}
let storeState = { persisted: null, used: '' };
async function checkStorage() {
  try { if (navigator.storage?.persisted) storeState.persisted = await navigator.storage.persisted(); if (navigator.storage?.estimate) { const e = await navigator.storage.estimate(); storeState.used = e.usage ? (e.usage < 1048576 ? Math.max(1, Math.round(e.usage / 1024)) + ' KB' : (e.usage / 1048576).toFixed(1) + ' MB') : ''; } } catch {}
  const s = $('#storeChip'); if (s) s.outerHTML = storeChip();
}
const storeChip = () => storeState.persisted ? '<span class="pchip ok" id="storeChip">Protected from browser clean-up</span>' : `<button class="pchip warn" type="button" id="storeChip" data-persist>Protect from browser clean-up</button>`;
function renderClients() {
  const host = $('#clientsPage');
  if (Vault.locked) { host.innerHTML = `<div class="clhead"><div><h1>Clients</h1><p class="lead">Client records are locked.</p></div></div><div class="glass pagecard lockedcard"><h2>Unlock to see your clients</h2><p>Records are encrypted on this device. Enter your passcode to open them.</p><button class="btn go" type="button" id="unlockNow">Unlock</button></div>`; return; }
  const all = store.get(), n = Object.keys(all).length, enc2 = Vault.enabled();
  host.innerHTML = `<div class="clhead"><div><h1>Clients</h1><p class="lead">${n ? `${n} client${n === 1 ? '' : 's'} on this device.` : 'Your client records will appear here.'}</p></div><button class="btn go" type="button" data-newclient>New client</button></div>
   <section class="privstrip glass" aria-label="Where client data is kept">
     <div class="privmain"><span class="shield" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12.2 2.2 2.2 4.4-4.6"/></svg></span>
       <div><b>Stored only on this device</b><span>No server, no account, no upload. ${storeState.used ? 'Using ' + storeState.used + '. ' : ''}You control every record.</span></div></div>
     <div class="pchips">${enc2 ? '<span class="pchip ok">Encrypted with your passcode</span>' : '<a class="pchip warn" href="#security">Turn on passcode encryption</a>'}${storeChip()}<a class="pchip" href="#security">Encrypted backup</a></div>
   </section>
   ${n ? weekStats(all) + clientsList(all) : `<div class="glass emptycard"><h2>No clients yet</h2><p>Prescribe a plan, tick client consent on the first step, then tap Save. The record stays on this device.</p><button class="btn go" type="button" data-newclient>Start the first client</button></div>`}
   <details class="glass retain"><summary>Data retention and erasure</summary>
    <p>Keep records only as long as they are needed for care, and follow your clinic’s record-keeping policy. Clients can ask you to see, correct or erase their record.</p>
    <div class="row"><select class="field" id="purgeAge" aria-label="Delete records older than"><option value="6">Older than 6 months</option><option value="12" selected>Older than 12 months</option><option value="24">Older than 24 months</option></select>
    <button class="btn" type="button" id="purgeBtn">Delete older records</button><button class="btn danger" type="button" id="eraseAll">Erase all data on this device</button></div></details>`;
  checkStorage();
}
function refreshClientList() { const w = document.createElement('div'); w.innerHTML = clientsList(store.get()); ['.clchips', '#clGrid'].forEach(s => { const old = $('#clientsPage ' + s), nw = w.querySelector(s); if (old && nw) old.replaceWith(nw); }); }
document.addEventListener('input', e => { if (e.target.id === 'clQ') { cl.q = e.target.value; refreshClientList(); } });
document.addEventListener('change', e => { if (e.target.id === 'clSort') { cl.sort = e.target.value; refreshClientList(); } });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.clfilter) { cl.filter = b.dataset.clfilter; buzz(); refreshClientList(); return; }
  if (b.hasAttribute('data-newclient')) { f = { ...DEFAULTS, name: '', consent: false }; touched = new Set(); caseKey = ''; opts = { pinned: [], removed: [], levelShift: 0, countShift: 0 }; review = { sig: '', by: '', on: '' }; lastVisit = null; step = 0; buzz(); location.hash = 'prescribe'; setTimeout(() => toast('New client. Add a reference, then tap the body map.'), 60); return; }
  if (b.hasAttribute('data-persist')) { try { const ok = await navigator.storage.persist(); storeState.persisted = ok; toast(ok ? 'Protected. The browser will not clear these records on its own.' : 'This browser declined. Install the app to the home screen, then try again.'); } catch { toast('This browser cannot protect storage. Keep an encrypted backup.'); } const s = $('#storeChip'); if (s) s.outerHTML = storeChip(); }
});

function renderVault() {
  const on = Vault.enabled(), host = $('#vaultCard'), ac = account();
  if (!on) { host.innerHTML = `<h2>Your account</h2><p class="statusline"><span class="sev hi">Not set up</span> Client records cannot be saved until you create an account. The account encrypts everything on this device; there is no server.</p><button class="btn go" type="button" id="acCreate">Create account</button>`; return; }
  host.innerHTML = `<h2>Your account</h2>
   <p class="statusline"><span class="sev ok">Signed in</span> ${ac ? `${esc(ac.name)}${ac.clinic ? ', ' + esc(ac.clinic) : ''}. ` : ''}Client data is encrypted on this device. The app signs out after ${Vault.autoMin} minutes without use.</p>
   <div class="row"><button class="btn go" type="button" id="lockNow">Sign out now</button>
     <label class="mini" for="autoMin">Auto sign-out</label><select class="field" id="autoMin" style="max-width:180px">${[1, 5, 15].map(m => `<option value="${m}" ${Vault.autoMin === m ? 'selected' : ''}>After ${m} minute${m > 1 ? 's' : ''}</option>`).join('')}</select></div>
   ${Vault.wraps ? `<div class="grid2"><div class="q"><label class="ql" for="acNewPin">New passcode<small>At least 8 characters</small></label><div class="addrow"><input class="field" id="acNewPin" type="password" autocomplete="new-password" maxlength="64"><button class="btn" type="button" id="acChangePin">Change</button></div></div>
     <div class="q"><span class="ql">Backup key<small>Lost it? Make a new one; the old key stops working.</small></span><button class="btn" type="button" id="acNewKey">Create a new backup key</button></div></div>`
   : `<div class="q"><label class="ql" for="acUpPin">Add a backup key<small>Older setup without a backup key. Enter your passcode to add one.</small></label><div class="addrow"><input class="field" id="acUpPin" type="password" maxlength="64"><button class="btn go" type="button" id="acUpgrade">Add backup key</button></div></div>`}
   <button class="btn linkbtn" type="button" id="vaultOff">Delete account encryption (stores data unencrypted)</button>`;
}

function showLock(msg = '') {
  closeCapture();
  if (role === 'student') return;
  const l = $('#lock'); l.hidden = false; document.body.classList.add('locked');
  const ac = account(); $('#lockTitle').textContent = ac ? `Welcome back, ${ac.name}` : 'Sign in'; $('#lockMsg').textContent = msg; $('#lockPin').value = ''; setTimeout(() => $('#lockPin').focus(), 50);
}
function afterUnlock() {
  $('#lock').hidden = true; document.body.classList.remove('locked');
  myLib = libStore.mine(); favs = libStore.favs(); armAutoLock(); showRoute(); toast('Signed in.');
}
$('#lockForm').addEventListener('submit', async e => {
  e.preventDefault(); const pin = $('#lockPin').value; if (!pin) return;
  $('#lockMsg').textContent = 'Checking…';
  try { await Vault.unlock(pin, lockMode); if (lockMode === 'b') { lockMode = 'p'; $('#lockLabel').textContent = 'Passcode'; $('#lockPin').type = 'password'; $('#useBk').textContent = 'Forgot passcode? Use your backup key'; toast('Signed in with your backup key. Set a new passcode in Security.'); } afterUnlock(); } catch (err) { $('#lockMsg').textContent = err.message; buzz([30, 40, 30]); }
});
let wipeArmed = false;
$('#wipeBtn').addEventListener('click', () => {
  if (!wipeArmed) { wipeArmed = true; $('#wipeBtn').textContent = 'Tap again to permanently erase all client data here'; return; }
  Vault.wipe(); myLib = []; favs = []; wipeArmed = false; $('#wipeBtn').textContent = 'Forgot passcode? Erase all data on this device';
  $('#lock').hidden = true; document.body.classList.remove('locked'); showRoute(); toast('All data on this device was erased.');
});
let idleT;
function armAutoLock() {
  clearTimeout(idleT); if (!Vault.enabled() || Vault.locked) return;
  idleT = setTimeout(() => { Vault.lock(); myLib = []; favs = []; showLock('Locked after inactivity.'); }, Vault.autoMin * 60000);
}
['pointerdown', 'keydown', 'scroll'].forEach(ev => document.addEventListener(ev, () => { if (!Vault.locked) armAutoLock(); }, { passive: true }));

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'unlockNow') { showLock(); return; }
  if (b.id === 'lockNow') { Vault.lock(); myLib = []; favs = []; showLock(); return; }
  if (b.id === 'vaultOn') {
    const a = $('#pin1').value, c = $('#pin2').value;
    if (a.length < 8) { toast('Use at least 8 characters.'); return; }
    if (a !== c) { toast('The passcodes do not match.'); return; }
    if (!window.crypto?.subtle) { toast('This browser cannot encrypt. Use a current browser over HTTPS.'); return; }
    b.disabled = true; b.textContent = 'Encrypting…';
    try { await Vault.enable(a); renderVault(); armAutoLock(); buzz([12, 40, 24]); toast('Encryption is on.'); } catch (err) { toast(err.message); renderVault(); }
    return;
  }
  if (b.id === 'vaultOff') { $('#vaultCard').insertAdjacentHTML('beforeend', `<div class="q"><label class="ql" for="pinOff">Enter the passcode to turn encryption off</label><div class="addrow"><input class="field" id="pinOff" type="password" maxlength="64"><button class="btn danger" type="button" id="vaultOffGo">Turn off</button></div></div>`); b.remove(); return; }
  if (b.id === 'vaultOffGo') { try { await Vault.disable($('#pinOff').value); clearTimeout(idleT); renderVault(); toast('Encryption is off. Data is now stored unencrypted.'); } catch (err) { toast(err.message); } return; }
  if (b.dataset.delclient) {
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.classList.add('armed'); b.textContent = 'Delete?'; setTimeout(() => { if (b.isConnected && b.dataset.armed === '1') { b.dataset.armed = ''; b.classList.remove('armed'); b.innerHTML = ICON.remove; } }, 3000); return; }
    const all = store.get(); delete all[b.dataset.delclient]; store.set(all); toast('Client deleted.'); renderClients(); return;
  }
  if (b.id === 'purgeBtn') {
    const months = Number($('#purgeAge').value), cut = new Date(); cut.setMonth(cut.getMonth() - months);
    const all = store.get(); let n = 0;
    Object.keys(all).forEach(k => { const d = all[k].savedOn ? new Date(all[k].savedOn) : null; if (d && d < cut) { delete all[k]; n++; } });
    store.set(all); toast(`${n} record${n === 1 ? '' : 's'} deleted.`); renderClients(); return;
  }
  if (b.id === 'eraseAll') {
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Tap again to erase everything'; return; }
    Vault.wipe(); myLib = []; favs = []; toast('All data on this device was erased.'); renderClients(); return;
  }
});
document.addEventListener('change', e => { if (e.target.id === 'autoMin') { Vault.autoMin = Number(e.target.value); Vault.save(); armAutoLock(); toast(`Auto-lock set to ${Vault.autoMin} minute${Vault.autoMin > 1 ? 's' : ''}.`); } });

if (location.hostname.endsWith('github.io') && window.top !== window.self) {
  document.body.innerHTML = '<p style="padding:24px;font:16px system-ui">Exercise Prescriptor can only be opened directly from its GitHub Pages link.</p>';
  throw new Error('Framed: blocked');
}
function showAck() { const a = $('#ack'); a.hidden = false; document.body.classList.add('locked'); setTimeout(() => $('#ackName').focus(), 50); }
$('#ackForm').addEventListener('submit', e => {
  e.preventDefault(); const name = $('#ackName').value.trim();
  if (name.length < 3) { $('#ackMsg').textContent = 'Enter your name.'; return; }
  if (![0, 1, 2, 3].every(i => $('#ack' + i).checked)) { $('#ackMsg').textContent = 'Please confirm all four statements to continue.'; return; }
  LS.set('rx-ack', JSON.stringify({ name, on: new Date().toISOString().slice(0, 10), v: 1 }));
  $('#ack').hidden = true; if ($('#lock').hidden) document.body.classList.remove('locked'); buzz([12, 40, 24]); toast(`Welcome, ${name}.`);
  if (!Vault.enabled()) setTimeout(() => showAcct('create'), 400);
});
$('#copyDone').addEventListener('click', () => { $('#copyBox').hidden = true; if ($('#lock').hidden && $('#ack').hidden) document.body.classList.remove('locked'); });
if (/Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent) && !LS.get('rx-iabar')) $('#iabar').hidden = false;
$('#iaClose').addEventListener('click', () => { $('#iabar').hidden = true; LS.set('rx-iabar', '1'); });

/* ---------- Handbook cross-check: Learn Anywhere by MotionPlus Physio ---------- */
const HB = 'https://josesyson-physio.github.io/learn-anywhere/';
const HB_T = { lbp:'Non-specific low back pain', 'cervical-radiculopathy':'Cervical spondylosis and cervical radiculopathy', 'subacromial-pain':'Rotator cuff related shoulder pain (subacromial pain)', 'tennis-elbow':'Lateral elbow tendinopathy (tennis elbow)', 'pt-tendinitis-fibrositis':'Tendinitis (tendinopathy), tenosynovitis and fibrositis', 'knee-oa':'Knee osteoarthritis', 'co-arthritis-deformities':'Rheumatoid arthritis, osteoarthritis and ankylosing spondylitis', 'ankle-sprain':'Lateral ankle sprain', 'pt-soft-tissue-injury':'Soft tissue injury: muscle strain and ligament sprains', acl:'ACL injury and rehabilitation', 'frozen-shoulder':'Frozen shoulder (adhesive capsulitis)', 'lumbar-disc':'Lumbar disc prolapse with radiculopathy (sciatica)', tkr:'Total knee replacement: rehabilitation', thr:'Total hip replacement: rehabilitation and precautions', 'co-operative-principles':'Principles of operative treatment', 'potts-fracture':'Pott’s fracture (bimalleolar ankle fracture)', 'colles-fracture':'Colles fracture', 'general-fracture':'Fractures: general principles and physiotherapy phases', hamstring:'Hamstring strain injury', 'co-knee-leg-injuries':'Knee ligament and meniscus injuries', pfps:'Patellofemoral pain', 'plantar-heel-pain':'Plantar heel pain (plantar fasciopathy)', 'shoulder-dislocation':'Recurrent anterior shoulder dislocation', 'pain-science':'Pain science and pain neuroscience education', fitt:'Exercise prescription: FITT principle (ACSM)', pre:'Principles of resisted exercise (PRE)', stretching:'Stretching: types, principles and dosage', 'balance-training':'Balance exercises and balance training', osteoporosis:'Osteoporosis: exercise and falls prevention', 'cr-hypertension':'Hypertension and exercise prescription', 'diabetes-exercise':'Exercise in type 2 diabetes' };
function hbTopic(c, r) {
  const by = {
    nonspecific: { back: 'lbp', neck: 'cervical-radiculopathy', shoulder: 'subacromial-pain' }, tendon: { shoulder: 'subacromial-pain', elbowhand: 'tennis-elbow', _: 'pt-tendinitis-fibrositis' },
    oa: { knee: 'knee-oa', _: 'co-arthritis-deformities' }, sprain: { ankle: 'ankle-sprain', _: 'pt-soft-tissue-injury' }, ligament: { knee: 'acl', _: 'pt-soft-tissue-injury' },
    strain: { _: 'pt-soft-tissue-injury' }, frozen: { _: 'frozen-shoulder' }, radicular: { back: 'lumbar-disc', neck: 'cervical-radiculopathy' },
    postop: { knee: 'tkr', hip: 'thr', _: 'co-operative-principles' }, fracture: { ankle: 'potts-fracture', elbowhand: 'colles-fracture', _: 'general-fracture' },
    hamstring: { _: 'hamstring' }, groin: { _: 'pt-soft-tissue-injury' }, acl: { _: 'acl' }, meniscus: { _: 'co-knee-leg-injuries' }, pfp: { _: 'pfps' },
    plantar: { _: 'plantar-heel-pain' }, sapain: { _: 'subacromial-pain' }, instability: { _: 'shoulder-dislocation' },
  }[c] || {};
  return by[r] || by._ || '';
}
const hbLink = id => `${HB}?topic=${encodeURIComponent(id)}`;
function renderHandbook() {
  const main = f.region ? hbTopic(f.condition, f.region) : '';
  const extra = [...new Set([(f.comorb || []).includes('osteoporosis') && 'osteoporosis', (f.comorb || []).includes('bp') && 'cr-hypertension', (f.comorb || []).includes('diabetes') && 'diabetes-exercise', 'fitt', 'pre', 'pain-science', (f.impair || []).includes('balance') && 'balance-training', (f.impair || []).includes('mobility') && 'stretching'].filter(Boolean))].filter(id => id !== main);
  const condName = f.condition === 'other' ? (f.conditionOther || 'this condition') : (COND_NAME[f.condition] || '');
  const li = id => `<li><a href="#handbook" data-hbopen="${esc(id)}">${esc(HB_T[id] || id)}</a></li>`;
  $('#hbPanel').innerHTML = `${panelHead()}
    <p class="mini">From Learn Anywhere, the free physiotherapy handbook, built into this app.</p>
    ${f.region ? (main ? `<p class="hbl">For ${esc(condName.toLowerCase())}</p><ul>${li(main)}</ul>` : `<p class="mini">No dedicated handbook topic for ${esc(condName.toLowerCase())} yet. Use the principles below and the References page.</p>`) : '<p class="mini">Choose a body region to see the matching topic.</p>'}
    <p class="hbl">Principles to check against</p><ul>${extra.map(li).join('')}</ul>
    <a class="btn small go" href="#handbook" data-hbopen="">Open the handbook</a>`;
}
$('#hbBtn').addEventListener('click', () => { const p = $('#hbPanel'), open = p.hidden; if (open) { panelST.open ? renderPanelST() : renderHandbook(); } p.hidden = !open; $('#hbBtn').setAttribute('aria-expanded', String(open)); buzz(); });
document.addEventListener('click', e => { if (e.target.closest('[data-hbclose]')) { $('#hbPanel').hidden = true; $('#hbBtn').setAttribute('aria-expanded', 'false'); } });


/* ---------- In-app handbook (Learn Anywhere content, CC BY-NC-SA 4.0) ---------- */
const hbState = { topic: '', q: '', subject: '', from: '', tab: 'topics', test: '' };
let hbLoading = null;
function loadHB() {
  if (window.HANDBOOK) return Promise.resolve();
  if (!hbLoading) hbLoading = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'handbook.js'; sc.onload = ok; sc.onerror = no; document.body.append(sc); });
  return hbLoading;
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-hbopen]'); if (!a) return;
  e.preventDefault(); hbState.tab = 'topics'; hbState.topic = a.dataset.hbopen; hbState.from = route === 'handbook' ? hbState.from : route;
  $('#hbPanel').hidden = true; $('#hbBtn').setAttribute('aria-expanded', 'false'); buzz();
  if (route === 'handbook') renderHB(); else location.hash = 'handbook';
});
const pubmedQ = q => 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(q);
const safeHttps = u => /^https:\/\//i.test(String(u || '')) ? esc(u) : '#';
async function renderHB() {
  const host = $('#hbPage');
  if (hbState.tab === 'tests') return renderSTPage(host);
  if (!window.HANDBOOK) { host.innerHTML = '<h1>Handbook</h1><p class="lead">Loading the handbook…</p>'; try { await loadHB(); } catch { host.innerHTML = '<h1>Handbook</h1><p class="lead">The handbook could not load. Check your connection and try again.</p>'; return; } }
  const H = window.HANDBOOK, credit = `<p class="mini hbcredit">From <a href="https://josesyson-physio.github.io/learn-anywhere/" target="_blank" rel="noopener noreferrer">Learn Anywhere</a> by Learn Anywhere contributors, licensed <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>. Summaries for cross-checking; your clinical judgement decides.</p>`;
  const t = hbState.topic && H.find(x => x.id === hbState.topic);
  if (t) {
    const list = a => `<ul>${(a || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const table = (rows, heads) => rows && rows.length ? `<div class="scroll"><table class="tbl stack"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(heads[i] || '')}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
    host.innerHTML = `<div class="libhead"><button class="btn" type="button" id="hbBack">${hbState.from && hbState.from !== 'handbook' ? 'Back' : 'All topics'}</button><span class="mini">${esc(t.subject || '')}${t.region ? ', ' + esc(t.region) : ''}</span></div>
      <h1>${esc(t.title)}</h1>
      ${t.simple ? `<p class="lead">${esc(t.simple)}</p>` : ''}
      ${(t.flow || []).length ? `<div class="glass pagecard inner"><h2>Clinical flow</h2><ol class="hbflow">${t.flow.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
      ${(t.flags || []).length ? `<div class="glass pagecard inner hbflags"><h2>Red flags</h2>${list(t.flags)}</div>` : ''}
      <div class="cols">${(t.exam || []).map(sec => `<article class="glass pagecard"><h2>${esc(sec.h)}</h2>${list(sec.p)}</article>`).join('')}</div>
      ${(t.evidence || []).length ? `<div class="glass pagecard inner"><h2>Evidence</h2>${table(t.evidence, ['Intervention', 'Effect', 'Certainty'])}${t.evidenceSource ? `<p class="mini">Source: ${esc(t.evidenceSource)}</p>` : ''}</div>` : ''}
      ${(t.outcomes || []).length ? `<div class="glass pagecard inner"><h2>Outcome measures</h2>${table(t.outcomes, ['Measure', 'What it shows'])}</div>` : ''}
      ${(t.recent || []).length ? `<div class="glass pagecard inner"><h2>Recent evidence</h2>${list(t.recent)}</div>` : ''}
      ${t.example ? `<div class="glass pagecard inner"><h2>Case example</h2><p>${esc(t.example)}</p></div>` : ''}
      ${(t.refs || []).length ? `<div class="glass pagecard inner"><h2>References</h2><ol class="refs">${t.refs.map(r => `<li>${esc(r.c)} ${r.book ? '<span class="tagb">Textbook</span>' : r.u ? `<a href="${safeHttps(r.u)}" target="_blank" rel="noopener noreferrer">open</a>` : `<a href="${pubmedQ(r.q || r.c)}" target="_blank" rel="noopener noreferrer">find on PubMed</a>`}</li>`).join('')}</ol></div>` : ''}
      ${credit}`;
    window.scrollTo(0, 0); return;
  }
  const subjects = [...new Set(H.map(x => x.subject))].sort();
  const q = hbState.q.trim().toLowerCase();
  const items = H.filter(x => (!hbState.subject || x.subject === hbState.subject) && (!q || [x.title, x.region, x.simple, x.keywords].join(' ').toLowerCase().includes(q)));
  const suggest = f.region ? hbTopic(f.condition, f.region) : '';
  host.innerHTML = `${hbTabs()}<h1>Handbook</h1><p class="lead">${H.length} topics to cross-check your prescription: musculoskeletal and sports conditions, exercise therapy, pain science and common health conditions.</p>
    ${suggest ? `<a class="glass hbsuggest" href="#handbook" data-hbopen="${esc(suggest)}"><span class="mini">For your current client</span><b>${esc(HB_T[suggest])}</b></a>` : ''}
    <div class="libfilters hbfilters"><div class="grow"><label class="mini" for="hbQ">Search</label><input class="field" id="hbQ" type="search" value="${esc(hbState.q)}" placeholder="Knee, tendinopathy, stretching"></div>
    <div><label class="mini" for="hbSubj">Subject</label><select class="field" id="hbSubj"><option value="">All subjects</option>${subjects.map(x => `<option ${hbState.subject === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div></div>
    <p class="mini">${items.length} topic${items.length === 1 ? '' : 's'}</p>
    <ul class="liblist">${items.map(x => `<li class="glass"><a class="hbitem" href="#handbook" data-hbopen="${esc(x.id)}"><b>${esc(x.title)}</b><span class="meta">${esc(x.subject || '')}${x.region ? ', ' + esc(x.region) : ''}</span></a></li>`).join('') || '<li class="empty">No topic matches. Try a shorter word.</li>'}</ul>
    ${credit}`;
}
document.addEventListener('click', e => { if (e.target.id === 'hbBack') { const back = hbState.from; hbState.topic = ''; if (back && back !== 'handbook') { hbState.from = ''; location.hash = back; } else renderHB(); } });
document.addEventListener('input', e => { if (e.target.id === 'hbQ') { hbState.q = e.target.value; clearTimeout(window._hq); window._hq = setTimeout(() => { renderHB().then(() => { const i = $('#hbQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 200); } });
document.addEventListener('change', e => { if (e.target.id === 'hbSubj') { hbState.subject = e.target.value; renderHB(); } });


/* ---------- Special tests (in the handbook, on every page) ---------- */
const USE_HINT = { 'Rule out': 'A negative test helps rule this out', 'Rule in': 'A positive test supports this', 'Screen': 'Decides referral or imaging', 'Measure': 'Measures length, strength or capacity', 'Cluster': 'Use with other tests' };
let stLoading = null;
function loadST() {
  if (window.SPECIAL_TESTS) return Promise.resolve();
  if (!stLoading) stLoading = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'specialtests.js'; sc.onload = ok; sc.onerror = no; document.body.append(sc); });
  return stLoading;
}
const stName = id => ((window.SPECIAL_TESTS || []).find(x => x[0] === id) || [, id])[1];
const ST = () => (window.SPECIAL_TESTS || []).map(([id, name, region, use, aim, pos, steps, positive, suggests, cond, note]) => ({ id, name, region, use, aim, pos, steps, positive, suggests, cond, note }));
const stState = { q: '', region: '' };
function stFilter(q, region) {
  const t = q.trim().toLowerCase();
  return ST().filter(x => (!region || x.region === region) && (!t || [x.name, x.aim, x.suggests, REGION_NAME[x.region]].join(' ').toLowerCase().includes(t)));
}
function stDetail(x, compact) {
  const canRx = role === 'physio' && x.cond;
  return `<article class="stcard${compact ? ' compact' : ''}">
    <div class="sthead"><span class="stuse u-${x.use.replace(/\s/g, '').toLowerCase()}">${esc(x.use)}</span><span class="mini">${esc(REGION_NAME[x.region] || '')}</span></div>
    <h${compact ? 3 : 1} class="stname">${esc(x.name)}</h${compact ? 3 : 1}>
    <p class="staim">Tests for: <b>${esc(x.aim)}</b></p>
    <div class="stblock"><h4>Position</h4><p>${esc(x.pos)}</p></div>
    <div class="stblock"><h4>How to perform</h4><ol class="ststeps">${x.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
    <div class="stblock pos"><h4>Positive if</h4><p>${esc(x.positive)}</p></div>
    <div class="stblock dx"><h4>What it suggests</h4><p>${esc(x.suggests)}</p><p class="mini">${esc(USE_HINT[x.use] || '')}.${x.note ? ' ' + esc(x.note) : ''}</p></div>
    ${role === 'physio' ? `<div class="stblock strec"><h4>Result for ${esc(f.name || 'this client')}</h4><div class="opts">${[['pos', 'Positive'], ['neg', 'Negative']].map(([k, l]) => `<button type="button" data-strec="${x.id}:${k}" aria-pressed="${(f.tests || {})[x.id] === k}">${l}</button>`).join('')}</div><p class="mini">Saved with the assessment, the notes and the client record.</p></div>` : ''}
    ${canRx ? `<div class="stblock rx"><h4>Fits your assessment?</h4><p>If the history and other findings agree, start a plan for <b>${esc(COND_NAME[x.cond] || '')}</b> (${esc(REGION_NAME[x.region === 'knee' && x.cond === 'itb' ? 'knee' : x.region] || '')}).</p><button class="btn rx" type="button" data-stprescribe="${x.id}">Prescribe for this</button></div>` : ''}
    ${role === 'student' ? '<p class="mini">Practise on classmates under supervision. Students must not use this to diagnose or prescribe for real clients.</p>' : ''}
    <p class="mini stwarn">No single test makes a diagnosis. Interpret it with the history, other tests and red flag screening.</p>
  </article>`;
}
function stListHTML(items, panel) {
  return `<ul class="stlist">${items.map(x => `<li><button type="button" class="stitem" data-stopen="${x.id}"${panel ? ' data-stpanel' : ''}><b>${esc(x.name)}${(f.tests || {})[x.id] ? ` <i class="strbad ${f.tests[x.id]}">${f.tests[x.id] === 'pos' ? '+ positive' : '− negative'}</i>` : ''}</b><span>${esc(x.aim)}</span><em class="stuse u-${x.use.replace(/\s/g, '').toLowerCase()}">${esc(x.use)}</em></button></li>`).join('') || '<li class="empty">No test matches. Try a body region or a condition.</li>'}</ul>`;
}
function regionChips(cur, attr) {
  return `<div class="opts strchips" role="group" aria-label="Body region"><button type="button" ${attr}="" aria-pressed="${!cur}">All</button>${REGIONS.map(([k, n]) => `<button type="button" ${attr}="${k}" aria-pressed="${cur === k}">${esc(n)}</button>`).join('')}</div>`;
}
async function renderSTPage(host) {
  if (!window.SPECIAL_TESTS) { host.innerHTML = '<p class="lead">Loading special tests…</p>'; try { await loadST(); } catch { host.innerHTML = '<p class="lead">Special tests could not load. Check your connection and try again.</p>'; return; } }
  const t = hbState.test && ST().find(x => x.id === hbState.test);
  if (t) { host.innerHTML = `${hbTabs()}<div class="stbackrow"><button class="btn small" type="button" data-stback>← All special tests</button></div>${stDetail(t)}`; window.scrollTo(0, 0); return; }
  const items = stFilter(stState.q, stState.region);
  host.innerHTML = `${hbTabs()}<h1>Special tests</h1><p class="lead">${ST().length} orthopaedic tests with step-by-step technique, what a positive result means and how much weight to give it.</p>
    <div class="libfilters hbfilters"><div class="grow"><label class="mini" for="stQ">Search</label><input class="field" id="stQ" type="search" value="${esc(stState.q)}" placeholder="Lachman, rotator cuff, sciatica"></div></div>
    ${regionChips(stState.region, 'data-stregion')}
    <p class="mini">${items.length} test${items.length === 1 ? '' : 's'}. <b>Rule out</b>: a negative result helps exclude. <b>Rule in</b>: a positive result supports.</p>
    ${stListHTML(items)}`;
}
const hbTabs = () => `<div class="opts hbtabs" role="tablist"><button type="button" role="tab" data-hbtab="topics" aria-selected="${hbState.tab !== 'tests'}" aria-pressed="${hbState.tab !== 'tests'}">Topics</button><button type="button" role="tab" data-hbtab="tests" aria-selected="${hbState.tab === 'tests'}" aria-pressed="${hbState.tab === 'tests'}">Special tests</button></div>`;
/* panel (every page) */
const panelST = { open: false, q: '', test: '' };
async function renderPanelST() {
  const p = $('#hbPanel');
  if (!window.SPECIAL_TESTS) { p.innerHTML = panelHead() + '<p class="mini">Loading…</p>'; try { await loadST(); } catch { p.innerHTML = panelHead() + '<p class="mini">Could not load special tests.</p>'; return; } }
  const t = panelST.test && ST().find(x => x.id === panelST.test);
  if (t) { p.innerHTML = panelHead() + `<button class="btn small" type="button" data-stpanelback>All tests</button>${stDetail(t, true)}<a class="btn small" href="#handbook" data-stfull="${t.id}">Open full page</a>`; p.scrollTop = 0; return; }
  const reg = route === 'prescribe' && f.region ? f.region : '';
  const items = stFilter(panelST.q, panelST.q ? '' : reg);
  p.innerHTML = panelHead() + `<input class="field" id="stPanelQ" type="search" value="${esc(panelST.q)}" placeholder="Search a test or condition" aria-label="Search special tests">
    ${reg && !panelST.q ? `<p class="hbl">For ${esc(REGION_NAME[reg])}</p>` : ''}${stListHTML(items.slice(0, 40), true)}`;
}
function panelHead() { return `<div class="hbhead"><b>Handbook</b><button type="button" class="hbx" data-hbclose aria-label="Close handbook">${ICON.remove}</button></div><div class="opts hbtabs small" role="tablist"><button type="button" data-ptab="topics" aria-pressed="${!panelST.open}">Cross-check</button><button type="button" data-ptab="tests" aria-pressed="${panelST.open}">Special tests</button></div>`; }
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b) return;
  if (b.dataset.hbtab) { hbState.tab = b.dataset.hbtab; hbState.test = ''; buzz(); renderHB(); return; }
  if (b.dataset.ptab) { panelST.open = b.dataset.ptab === 'tests'; panelST.test = ''; buzz(); panelST.open ? renderPanelST() : renderHandbook(); return; }
  if (b.dataset.stopen) { if (b.hasAttribute('data-stpanel')) { panelST.test = b.dataset.stopen; renderPanelST(); } else { hbState.test = b.dataset.stopen; renderHB(); } buzz(); return; }
  if (b.hasAttribute('data-stback')) { hbState.test = ''; renderHB(); return; }
  if (b.hasAttribute('data-stpanelback')) { panelST.test = ''; renderPanelST(); return; }
  if (b.dataset.stregion !== undefined) { stState.region = b.dataset.stregion; buzz(); renderHB(); return; }
  if (b.dataset.stfull) { e.preventDefault(); hbState.tab = 'tests'; hbState.test = b.dataset.stfull; $('#hbPanel').hidden = true; $('#hbBtn').setAttribute('aria-expanded', 'false'); if (route === 'handbook') renderHB(); else location.hash = 'handbook'; return; }
  if (b.dataset.stprescribe) {
    if (role !== 'physio') return; const t = ST().find(x => x.id === b.dataset.stprescribe); if (!t) return;
    const reg = t.cond === 'itb' ? 'knee' : t.region, before = f.region;
    f.condition = t.cond; f.region = reg; touched.add(1); if (reg !== before) { f.spots = []; opts = { pinned: [], removed: [], levelShift: 0, countShift: 0 }; }
    $('#hbPanel').hidden = true; $('#hbBtn').setAttribute('aria-expanded', 'false'); buzz([12, 40, 24]);
    location.hash = 'prescribe'; setTimeout(() => { go(1); toast(`${COND_NAME[t.cond]} set from the ${t.name}. Mark the painful points and check every answer.`); }, 40); return;
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'stQ') { stState.q = e.target.value; clearTimeout(window._sq); window._sq = setTimeout(() => { renderHB().then(() => { const i = $('#stQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 180); }
  if (e.target.id === 'stPanelQ') { panelST.q = e.target.value; clearTimeout(window._spq); window._spq = setTimeout(() => { renderPanelST().then(() => { const i = $('#stPanelQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 180); }
});

/* Exercise Prescriptor power tools: mobile tab bar, search, swipe, templates,
   follow-up visits, progress, client app link, themes, encrypted backup. */

/* ---------- Themes ---------- */
const THEMES = [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Midnight'], ['contrast', 'High contrast']];
function applyTheme(t) {
  const r = document.documentElement;
  if (t && t !== 'auto') r.dataset.theme = t; else delete r.dataset.theme;
  const dark = t === 'dark' || ((!t || t === 'auto') && matchMedia('(prefers-color-scheme: dark)').matches);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'contrast' ? '#ffffff' : dark ? '#0b1522' : '#f4f6f9';
}
applyTheme(LS.get('rx-theme') || 'auto');

/* ---------- Bottom sheet (search, more, naming) ---------- */
function openSheet(html, focusSel) {
  const w = $('#sheet'); $('#sheetBody').innerHTML = html; w.hidden = false; document.body.classList.add('sheeton');
  requestAnimationFrame(() => w.classList.add('on'));
  setTimeout(() => { const el = focusSel && $(focusSel); if (el) el.focus(); }, 60);
}
function closeSheet() { const w = $('#sheet'); w.classList.remove('on'); document.body.classList.remove('sheeton'); setTimeout(() => { w.hidden = true; }, 220); }
const grab = '<div class="grab" aria-hidden="true"></div>';

/* ---------- Search everything ---------- */
const PAGES = [['prescribe', 'Prescribe', 'Build a new plan'], ['assess', 'Assess', 'Posture photo, goniometer and timed tests'], ...(STUDENTS_ON ? [['learn', 'Learn', 'Games for students']] : []), ['clients', 'Clients', 'Saved clients and progress'], ['library', 'Library', 'All exercises'], ['handbook', 'Handbook', 'Physiotherapy handbook and special tests'], ['resources', 'Resources', 'Outcome measures and guides'], ['references', 'References', 'Evidence behind the app'], ['security', 'Security', 'Passcode, backup and audit'], ['ethics', 'Ethics', 'How decisions stay with the physio'], ['review', 'Clinical review', 'Expert validation of the content'], ['privacy', 'Privacy', 'What is stored and why'], ['about', 'About', 'Exercise Prescriptor by MotionPlus Physio']];
function openSearch() {
  loadHB().catch(() => {}); loadST().catch(() => {});
  openSheet(`${grab}<h2 id="sheetTitle" class="vh">Search</h2><div class="sbox"><input class="field" id="sq" type="search" placeholder="Exercise, client, condition or page" autocomplete="off" enterkeyhint="go" aria-label="Search everything"></div><div id="sres" class="sres"></div>`, '#sq');
  drawResults('');
}
function drawResults(q) {
  const t = q.trim().toLowerCase(), hit = s => !t || String(s).toLowerCase().includes(t), out = [];
  const pages = PAGES.filter(p => !(role === 'student' && STUDENT_BLOCKED.includes(p[0]))).filter(p => hit(p[1] + ' ' + p[2])).slice(0, t ? 4 : 10);
  if (pages.length) out.push(['Pages', pages.map(([r, n, d]) => `<a class="sitem" href="#${r}" data-closesheet><b>${esc(n)}</b><span>${esc(d)}</span></a>`)]);
  if (t) {
    if (!Vault.locked && role !== 'student') { const cl = Object.keys(store.get()).filter(hit).slice(0, 5); if (cl.length) out.push(['Clients', cl.map(n => `<button type="button" class="sitem" data-open="${esc(n)}" data-closesheet><b>${esc(n)}</b><span>Open saved plan</span></button>`)]); }
    const ex = allLib().filter(e => hit(e.name) || (e.cond || []).some(c => hit(COND_NAME[c] || c))).slice(0, 8);
    if (ex.length) out.push(['Exercises', ex.map(e => `<button type="button" class="sitem" data-findex="${esc(e.name)}"><b>${esc(e.name)}</b><span>${esc((e.r || []).map(r => REGION_NAME[r] || r).join(', '))} · ${esc(TYPE_NAME[e.type] || '')}</span></button>`)]);
    const hb = Array.isArray(window.HANDBOOK) ? window.HANDBOOK : [];
    const tops = (hb.length ? hb.map(x => [x.id, x.title]) : Object.entries(HB_T)).filter(([, n]) => hit(n)).slice(0, 6);
    const sts = stFilter(q, '').slice(0, 6);
    if (sts.length) out.push(['Special tests', sts.map(x => `<a class="sitem" href="#handbook" data-stfull="${x.id}" data-closesheet><b>${esc(x.name)}</b><span>${esc(x.aim)}</span></a>`)]);
    if (tops.length) out.push(['Handbook', tops.map(([id, n]) => `<a class="sitem" href="#handbook" data-hbopen="${esc(id)}" data-closesheet><b>${esc(n)}</b><span>Cross-check in the handbook</span></a>`)]);
  }
  $('#sres').innerHTML = out.length ? out.map(([h, items]) => `<h3>${h}</h3>${items.join('')}`).join('') : `<p class="mini">Nothing matches “${esc(q)}”. Try a body region, a condition or an exercise name.</p>`;
}
document.addEventListener('input', e => { if (e.target.id === 'sq') drawResults(e.target.value); });
document.addEventListener('keydown', e => {
  if (e.target.id === 'sq' && e.key === 'Enter') { const first = $('#sres .sitem'); if (first) { e.preventDefault(); first.click(); } return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (e.key === '/' && !e.target.closest('input, textarea, select') && route !== 'home') { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape' && !$('#sheet').hidden) { closeSheet(); return; }
  /* number keys pick answers in the one-question flow */
  if (/^[1-9]$/.test(e.key) && focusMode && step > 0 && route === 'prescribe' && !e.target.closest('input, textarea, select') && $('#sheet').hidden) {
    const b = document.querySelectorAll('#stage .fq .opts button')[Number(e.key) - 1]; if (b) { e.preventDefault(); b.click(); }
  }
});

/* ---------- More sheet ---------- */
function openMore() {
  const cur = LS.get('rx-theme') || 'auto';
  openSheet(`${grab}<h2 id="sheetTitle">More</h2>
    <div class="moregrid">${PAGES.filter(p => !(role === 'student' ? ['prescribe', 'clients', 'library', 'learn', 'handbook'] : ['prescribe', 'clients', 'library']).includes(p[0])).map(([r, n, d]) => `<a class="sitem" href="#${r}" data-closesheet><b>${esc(n)}</b><span>${esc(d)}</span></a>`).join('')}</div>
    ${STUDENTS_ON ? `<h3>Mode</h3><div class="opts">${[['physio', 'Physiotherapist'], ['student', 'Student']].map(([k, n]) => `<button type="button" data-rolepick="${k}" aria-pressed="${role === k}">${n}</button>`).join('')}</div>` : ''}
    <h3>Theme</h3><div class="opts themepick">${THEMES.map(([k, n]) => `<button type="button" data-theme-pick="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>
    <h3>Question style</h3><div class="opts">${[['focus', 'One at a time'], ['all', 'All on one page']].map(([k, n]) => `<button type="button" data-flowpick="${k}" aria-pressed="${(focusMode ? 'focus' : 'all') === k}">${n}</button>`).join('')}</div>
    <p class="mini">Tip: on a laptop press Ctrl K to search, and number keys to answer.</p>`);
}

/* ---------- Templates ---------- */
const tpls = () => (Vault.db.templates = Vault.db.templates || []);
function tplRow() {
  if (Vault.locked || !tpls().length) return '';
  return `<div class="q"><span class="ql">Your templates<small>Your own starting points. Still check every answer for this client.</small></span><div class="cases">${tpls().map((t, i) => `<div class="case tpl"><button type="button" class="tplgo" data-tpl="${i}"><b>${esc(t.name)}</b><span>${esc(REGION_NAME[t.f.region] || '')}, ${esc(COND_NAME[t.f.condition] || '')}</span></button><button type="button" class="tpldel" data-deltpl="${i}" aria-label="Delete template ${esc(t.name)}">×</button></div>`).join('')}</div></div>`;
}
function saveTemplateSheet() {
  openSheet(`${grab}<h2 id="sheetTitle">Save as template</h2><p class="mini">Saves the answers and your plan edits, without the client reference, consent or red flags.</p>
    <form id="tplForm"><input class="field" id="tplName" maxlength="40" placeholder="ACL week 6" required aria-label="Template name"><div class="row"><button class="btn go" type="submit">Save template</button><button class="btn" type="button" data-closesheet>Cancel</button></div></form>`, '#tplName');
}
document.addEventListener('submit', e => {
  if (e.target.id === 'tplForm') {
    e.preventDefault(); const name = $('#tplName').value.trim(); if (!name) return;
    if (Vault.locked) { closeSheet(); showLock(); return; }
    const { name: _n, consent, redflags, assess: _a, ...rest } = f;
    tpls().unshift({ name, f: { ...rest, redflags: [] }, opts: JSON.parse(JSON.stringify({ ...opts, editing: null })), touched: [...touched] });
    Vault.save(); closeSheet(); buzz([12, 40, 24]); toast(`Template “${name}” saved. Find it on the first step.`);
  }
});

/* ---------- Follow-up visits and progress ---------- */
let lastVisit = null;
function sinceLast() {
  if (!lastVisit || lastVisit.name !== f.name) return '';
  const keys = Object.keys(Q).filter(k => k !== 'name' && JSON.stringify(lastVisit.f[k]) !== JSON.stringify(f[k]));
  const rows = keys.map(k => { const now = answerText(k); const was = (() => { const keep = f; f = { ...DEFAULTS, ...lastVisit.f }; const t = answerText(k); f = keep; return t; })(); return `<li><span>${esc(Q[k].label)}</span><b>${esc(was || '—')} → ${esc(now || '—')}</b></li>`; });
  return `<section class="glass since"><h4>Since the last visit (${esc(lastVisit.d)})</h4>${rows.length ? `<ul class="summary">${rows.join('')}</ul>` : '<p>Nothing changed yet. Update what is different today, then review the plan.</p>'}</section>`;
}
function sparkline(v) {
  if (!v.length) return '';
  const pts = v.slice(-8), W = 150, H = 36, x = i => pts.length === 1 ? W / 2 : 6 + i * ((W - 12) / (pts.length - 1)), y = p => 4 + (10 - p) * ((H - 8) / 10);
  const first = pts[0].pain, last = pts[pts.length - 1].pain, d = last - first;
  const trend = pts.length < 2 ? 'First visit recorded' : d < 0 ? `Pain down ${-d} over ${pts.length} visits` : d > 0 ? `Pain up ${d} over ${pts.length} visits: review the plan` : `Pain steady over ${pts.length} visits`;
  return `<div class="spark ${d > 0 ? 'up' : ''}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(trend)}"><polyline points="${pts.map((p, i) => x(i) + ',' + y(p.pain)).join(' ')}"/>${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.pain)}" r="3"><title>${esc(p.d)}: pain ${p.pain}/10, level ${p.level}</title></circle>`).join('')}</svg><span>${esc(trend)}</span></div>`;
}
function weekStats(all) {
  const since = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  let plans = 0, follow = 0; const people = new Set();
  Object.entries(all).forEach(([n, c]) => (c.visits || []).forEach((v, i) => { if (v.d >= since) { plans++; people.add(n); if (i > 0) follow++; } }));
  return `<div class="stats"><div><b>${plans}</b><span>plans this week</span></div><div><b>${follow}</b><span>follow-ups</span></div><div><b>${people.size}</b><span>clients seen</span></div></div>`;
}

/* ---------- Plan tools: template and client app link ---------- */
function planTools() {
  const ok = reviewed();
  return `<section class="glass tools" id="planTools"><h4>Plan tools</h4><div class="row">
    <button class="btn" type="button" data-savetpl>Save as template</button></div>
    <p class="mini">${ok ? 'Send the plan with <b>WhatsApp</b> below: exercises, doses, your notes and the pain rule as a message. Your client never needs this app.' : 'Confirm the plan above, then send it to your client on WhatsApp.'}</p></section>`;
}
const b64u = str => btoa(String.fromCharCode(...enc.encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => dec.decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
/* ---------- Client view: only for older plan links already sent; the app no longer creates them ---------- */
let home = null;
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, todayKey = () => dayKey(new Date());
function showHome(code) {
  try { home = JSON.parse(unb64u(code)); home.id = 'rx-home-' + fnv(code); } catch { $('#homePage').innerHTML = '<div class="glass pagecard"><h1>This link is incomplete</h1><p>Ask your physiotherapist to send it again.</p></div>'; return; }
  drawHome();
}
function homeLog() { try { return JSON.parse(LS.get(home.id) || '{}'); } catch { return {}; } }
function drawHome() {
  const log = homeLog(), t = todayKey(), done = log[t] || {}, n = home.x.length, count = home.x.filter((_, i) => (done[i] || 0) >= setsOf(home.x[i][1])).length;
  let streak = 0; for (let d = new Date(); ; d.setDate(d.getDate() - 1)) { const k = dayKey(d), day = log[k]; if (day && home.x.every((x, i) => (day[i] || 0) >= setsOf(x[1]))) streak++; else if (k !== t) break; if (streak > 365) break; }
  const pct = n ? count / n : 0, C = 2 * Math.PI * 30;
  $('#homePage').innerHTML = `<div class="homebar">${langPicker()}</div><div class="homehead glass"><div class="ring2"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" class="bg"/><circle cx="36" cy="36" r="30" class="val" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/></svg><b>${count}/${n}</b></div>
    <div><h1>${count === n && n ? T('All done today') : T('Today’s exercises')}</h1><p class="lead">${home.g ? T('Goal') + ': ' + esc(home.g) + '. ' : ''}${streak ? `${streak} ${T('day streak')}. ` : ''}${T('Prescribed by')} ${esc(home.by)}, ${esc(home.on)}.</p></div></div>
    ${clang !== 'en' ? `<p class="mini langnote">${T('Exercise names and instructions are in English, as written by your physiotherapist.')}</p>` : ''}
    <div class="homelist">${home.x.map(([name, dose, freq, cue, note], i) => { const sets = setsOf(dose), got = Math.min(done[i] || 0, sets), hold = holdOf(dose); return `<article class="glass hx ${got >= sets ? 'done' : ''}">
      <h3>${esc(name)}</h3><p class="dose2">${esc(dose)}</p><p class="mini">${esc(freq)}</p><p class="cue">${esc(cue)}</p>${note ? `<p class="note">${esc(note)}</p>` : ''}
      <div class="row">${hold ? `<button class="btn" type="button" data-hold="${hold}" data-hi="${i}">${T('Start hold')} ${hold} s</button>` : ''}<button class="btn ${got >= sets ? '' : 'go'}" type="button" data-setdone="${i}">${got >= sets ? '✓ ' + T('Done') : `${T('Set done')} (${got}/${sets})`}</button></div></article>`; }).join('')}</div>
    <div class="glass pagecard"><h2>${T('Pain rule')}</h2><p>${esc(home.pr)}</p><h2>${T('Every day')}</h2><p>${esc(home.a)}</p><p class="mini">${T('Next review')}: ${esc(home.r)}. ${T('Stop and contact your physiotherapist if pain is much worse, or if you feel unwell. Your ticks stay on this phone only.')}</p>
    <div class="row"><button class="btn" type="button" data-checkin>${T('Send today’s check-in')}</button><button class="btn" type="button" data-resetday>${T('Reset today')}</button></div></div>`;
}
const setsOf = dose => { const m = String(dose).match(/(\d+)\s*(?:sets?|rounds?|×|x\b)/i); return Math.max(1, Math.min(6, m ? Number(m[1]) : 1)); };
const holdOf = dose => { const m = String(dose).match(/(\d+)\s*(?:s|sec|secs|seconds)\b/i); return m && Number(m[1]) >= 5 && Number(m[1]) <= 120 ? Number(m[1]) : 0; };
let holdT = null;
function runHold(btn, secs) {
  clearInterval(holdT); let left = secs; btn.disabled = true; btn.classList.add('timing'); btn.textContent = left + ' s';
  holdT = setInterval(() => { left--; if (left > 0) { btn.textContent = left + ' s'; if (left <= 3) buzz(8); } else { clearInterval(holdT); buzz([40, 60, 40]); btn.disabled = false; btn.classList.remove('timing'); btn.textContent = T('Hold again'); toast(T('Hold complete. Rest, then go again.')); } }, 1000);
}

/* ---------- Encrypted backup file ---------- */
function renderBackup() {
  const host = $('#backupCard'); if (!host) return;
  host.innerHTML = `<h2>Backup and new phone</h2><p>Download an encrypted backup of your account: clients, templates and your own exercises. It opens only with your passcode or your backup key. Keep it in your Google Drive, email or a USB drive.</p>
   <div class="row"><button class="btn go" type="button" id="bkSave" ${Vault.enabled() ? '' : 'disabled'}>Download encrypted backup</button></div>
   <div class="grid2"><div class="q"><label class="ql" for="bkFile">Add records from a backup file</label><input class="field" id="bkFile" type="file" accept=".epx,application/json"></div>
   <div class="q"><label class="ql" for="bkPin">Backup key or the passcode used with that backup</label><input class="field" id="bkPin" type="password" autocomplete="off" maxlength="64"></div></div>
   <div class="row"><button class="btn" type="button" id="bkLoad">Restore records</button></div>
   <p class="mini">On a new phone, use “Restore from a backup file” on the Create account screen instead. When a client exists in both, the newer save wins.</p>`;
}
async function bkKey(pin, salt) { return Vault.derive(pin, salt); }
async function doBackup() {
  if (Vault.locked) { showLock(); return; } if (!Vault.enabled()) { showAcct('create', { later: false }); return; }
  Vault.save(); await new Promise(r => setTimeout(r, 300));
  const blob = new Blob([JSON.stringify({ app: 'exercise-prescriptor', v: 2, made: todayKey(), account: account(), vault: JSON.parse(LS.get('rx-vault')) })], { type: 'application/json' });
  const x = document.createElement('a'); x.href = URL.createObjectURL(blob); x.download = `exercise-prescriptor-backup-${todayKey()}.epx`; document.body.append(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(x.href), 4000); buzz(20); toast('Encrypted backup downloaded.');
}
async function doRestore() {
  if (Vault.locked) { showLock(); return; }
  const file = $('#bkFile').files[0], pin = $('#bkPin').value;
  if (!file) { toast('Choose a backup file first.'); return; }
  if (!pin) { toast('Enter the passcode used for that backup.'); return; }
  try {
    const v = JSON.parse(await file.text()); if (v.app !== 'exercise-prescriptor') throw new Error();
    let d; if (v.v === 2) d = await openBlob(v.vault, pin); else { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, await bkKey(pin, unb64(v.salt)), unb64(v.ct)); d = JSON.parse(dec.decode(pt)); }
    const cur = Vault.db.clients; let added = 0;
    Object.entries(d.clients || {}).forEach(([n, c]) => { if (!cur[n] || (c.savedOn || '') > (cur[n].savedOn || '')) { cur[n] = c; added++; } });
    const ids = new Set(Vault.db.mylib.map(e => e.id)); (d.mylib || []).forEach(e => { if (!ids.has(e.id)) Vault.db.mylib.push(e); });
    Vault.db.favs = [...new Set([...(Vault.db.favs || []), ...(d.favs || [])])];
    const tn = new Set(tpls().map(t => t.name)); (d.templates || []).forEach(t => { if (!tn.has(t.name)) tpls().push(t); });
    Vault.save(); myLib = libStore.mine(); favs = libStore.favs(); $('#bkPin').value = ''; buzz([12, 40, 24]); toast(`Restored. ${added} client record${added === 1 ? '' : 's'} added or updated.`);
  } catch { buzz([30, 40, 30]); toast('Could not open that backup. Check the file and passcode.'); }
}

/* ---------- Swipe through questions on phone and tablet ---------- */
let sx = 0, sy = 0, st0 = 0;
document.addEventListener('touchstart', e => { if (!e.target.closest('#stage')) return; const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st0 = Date.now(); }, { passive: true });
document.addEventListener('touchend', e => {
  if (!st0 || route !== 'prescribe' || !focusMode || step < 1 || step > 4 || e.target.closest('input, textarea, select, .bodymap')) { st0 = 0; return; }
  const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy, fast = Date.now() - st0 < 600; st0 = 0;
  if (fast && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) qMove(dx < 0 ? 1 : -1);
}, { passive: true });

/* ---------- Clicks ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b) return;
  if (b.hasAttribute('data-search')) { buzz(); openSearch(); return; }
  if (b.hasAttribute('data-more')) { buzz(); openMore(); return; }
  if (b.dataset.themePick) { LS.set('rx-theme', b.dataset.themePick); applyTheme(b.dataset.themePick); buzz(); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (b.dataset.flowpick) { focusMode = b.dataset.flowpick === 'focus'; LS.set('rx-flow', b.dataset.flowpick); qi = 0; interlude = false; buzz(); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (route === 'prescribe') render(false); return; }
  if (b.dataset.findex) { lib.q = b.dataset.findex; lib.tab = 'all'; lib.fit = false; lib.region = ''; closeSheet(); if (route === 'library') renderLib(); else location.hash = 'library'; return; }
  if (b.hasAttribute('data-savetpl')) { saveTemplateSheet(); return; }
  if (b.dataset.tpl) { const t = tpls()[Number(b.dataset.tpl)]; if (!t) return; const keep = { name: f.name, consent: f.consent }; f = { ...DEFAULTS, ...JSON.parse(JSON.stringify(t.f)), ...keep }; opts = { pinned: [], removed: [], levelShift: 0, countShift: 0, ...JSON.parse(JSON.stringify(t.opts || {})) }; touched = new Set(t.touched || []); caseKey = ''; review = { sig: '', by: '', on: '' }; lastVisit = null; buzz(20); render(false); toast(`Template “${t.name}” loaded. Check each answer for this client.`); return; }
  if (b.dataset.deltpl) { const i = Number(b.dataset.deltpl), t = tpls()[i]; if (!t) return; if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Delete?'; b.classList.add('armed'); setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = '×'; b.classList.remove('armed'); } }, 2500); return; } tpls().splice(i, 1); Vault.save(); buzz(); render(false); toast('Template deleted.'); return; }
  if (b.dataset.followup) {
    const n = b.dataset.followup, c = store.get()[n]; if (!c) return;
    f = { ...DEFAULTS, ...JSON.parse(JSON.stringify(c.f)) }; touched = new Set(c.touched || []); opts = { pinned: [], removed: [], levelShift: 0, countShift: 0, ...JSON.parse(JSON.stringify(c.opts || {})) }; caseKey = ''; review = { sig: '', by: '', on: '' };
    lastVisit = { name: n, d: c.savedOn || 'last visit', f: JSON.parse(JSON.stringify(c.f)) };
    location.hash = 'prescribe'; setTimeout(() => { go(1); toast('Follow-up visit: update only what changed today.'); }, 30); return;
  }
  if (b.dataset.open !== undefined && route !== 'prescribe') location.hash = 'prescribe';
  if (b.dataset.open !== undefined || b.dataset.blank !== undefined || b.dataset.case !== undefined) lastVisit = null;
  if (b.dataset.hold) { runHold(b, Number(b.dataset.hold)); return; }
  if (b.dataset.setdone !== undefined) { const i = Number(b.dataset.setdone), log = homeLog(), t = todayKey(), day = log[t] = log[t] || {}, sets = setsOf(home.x[i][1]); day[i] = (day[i] || 0) >= sets ? 0 : (day[i] || 0) + 1; LS.set(home.id, JSON.stringify(log)); buzz(day[i] >= sets ? [12, 40, 24] : 10); drawHome(); if (home.x.every((x, k) => (day[k] || 0) >= setsOf(x[1]))) toast(T('All done for today. Well done.')); return; }
  if (b.hasAttribute('data-resetday')) { const log = homeLog(); delete log[todayKey()]; LS.set(home.id, JSON.stringify(log)); buzz(); drawHome(); return; }
  if (b.hasAttribute('data-checkin')) { const day = homeLog()[todayKey()] || {}; const lines = home.x.map((x, i) => `${(day[i] || 0) >= setsOf(x[1]) ? '✓' : '✗'} ${x[0]}`); copy(`Exercise check-in, ${new Date().toLocaleDateString('en-IN')}\n${lines.join('\n')}\nPain today (0-10): `, 'Check-in copied. Paste it to your physiotherapist and add your pain score.'); return; }
  if (b.id === 'bkSave') { doBackup(); return; }
  if (b.id === 'bkLoad') { doRestore(); return; }
});
document.addEventListener('click', e => { if (e.target.closest('[data-closesheet]')) closeSheet(); });

/* ---------- Small step-by-step guide at the bottom of every page ---------- */
const GUIDES = {
  prescribe: ['Enter the client’s WhatsApp number or a reference, and tick consent.', 'Tap the painful points on the body, or start from a typical case.', 'Answer the factor questions; anything you skip stays on a typical default.', 'Prescribe: check doses, the avoid list and the 2–3 month protocol. Edit anything.', 'Confirm with your name, then send on WhatsApp and save the client.'],
  assess: ['Pick a tool: posture photo, goniometer or tape, timed tests, outcome measures or pain scale.', 'Measure with your client in front of you; results fill the plan.', 'Download the client report (PDF). Upload an old one later to compare progress.'],
  clients: ['Search, or filter by review due, drafts or pain rising.', 'Session: send the prescription at the start; record sets, effort and pain as you treat.', 'Accept or change the next-visit suggestion, then complete to save and send notes.', 'Follow-up updates only what changed; Re-check repeats your measures.'],
  library: ['Filter to exercises that suit this client; each shows what to avoid.', 'Add your own exercise only with a template and a cited article.', 'Pin or remove exercises from the plan; you always decide.'],
  handbook: ['Search a condition or topic to cross-check your plan.', 'Open Special tests for step-by-step technique and interpretation.'],
  intake: ['Read each question to your client, or hand them your phone.', 'Change the language for the client if needed.', 'Use these answers: they fill the plan for you to check.'],
  review: ['Invite at least 6 physiotherapists to rate each item.', 'Export ratings; items below the agreement cut-off are revised.', 'Record the panel and date when the review is complete.'],
  security: ['Client records are encrypted on this device with your passcode.', 'Keep your backup key safe; export an encrypted backup regularly.'],
  privacy: ['Nothing about clients leaves this device unless you send it on WhatsApp.', 'Usage counting, if switched on, needs your consent and holds no client data.'],
  ethics: ['You make every clinical decision; the app only suggests.', 'Orthopaedic and sports conditions in adults only.'],
  resources: ['Share these explanations with clients in your own words.'],
  references: ['Every rule and dose range traces back to these sources.'],
  about: ['Prescribe › Assess › Session › Follow-up: that is the whole loop.', 'Watch the intro again, or back Inclusive.Si below.']
};
function enterAnim(r) { const sec = document.querySelector(`.page[data-page="${r}"]`); if (!sec) return; sec.classList.remove('entering'); void sec.offsetWidth; sec.classList.add('entering'); clearTimeout(sec._et); sec._et = setTimeout(() => sec.classList.remove('entering'), 1400); }
function ensureGuide(r) {
  const sec = document.querySelector(`.page[data-page="${r}"]`), steps = GUIDES[r]; if (!sec || !steps || sec.querySelector('.pageguide')) return;
  const w = document.createElement('div'); w.className = 'wrap pageguide';
  w.innerHTML = `<p class="pgtitle">How this page works</p><ol>${steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol><p class="pgscope">Exercise Prescriptor supports the physiotherapist treating the client in person. Orthopaedic and sports conditions only. Not video therapy.</p>`;
  sec.appendChild(w);
}

/* ---------- Route hook: tab bar state, backup card ---------- */
function onRoute(r) {
  document.querySelectorAll('#tabbar [data-tab]').forEach(a => a.toggleAttribute('aria-current', a.dataset.tab === r));
  if (r === 'security') renderBackup();
  if (r === 'about') renderSupportCard();
  ensureGuide(r); enterAnim(r);
  if (!$('#sheet').hidden) closeSheet();
}
onRoute(route);

/* ---------- Roles: physiotherapist or student (stored on this device only) ---------- */
let role = STUDENTS_ON ? (LS.get('rx-role') || (ackInfo() ? 'physio' : '')) : 'physio';
function applyRole() { document.body.dataset.role = role || 'none'; }
applyRole();
function showRole() { $('#role').hidden = false; document.body.classList.add('locked'); }
function setRole(r) {
  role = r; LS.set('rx-role', r); applyRole(); $('#role').hidden = true; buzz([12, 40, 24]);
  if (r === 'physio') { if (!ackInfo()) showAck(); else document.body.classList.remove('locked'); if (Vault.locked) showLock(); location.hash = 'prescribe'; }
  else { document.body.classList.remove('locked'); $('#ack').hidden = true; $('#lock').hidden = true; location.hash = 'learn'; toast('Student mode. Learn by playing.'); }
}
const STUDENT_BLOCKED = ['prescribe', 'clients', 'assess'];

/* ---------- Learn: games for students ---------- */
const BINGO = [
  ['A reactive, painful tendon needs loading that keeps pain low. Where do you often start?', 'Isometric holds', 'Isometric holds load the tendon without movement and are usually well tolerated when it is irritable.'],
  ['The goal is strength. Which dose fits best?', '3 × 8–12 near fatigue', 'Strength needs heavy enough load: about 8 to 12 reps, finishing close to fatigue, over 2 to 3 sets.'],
  ['The goal is muscular endurance. Which dose fits best?', '2–3 × 15–20 reps', 'Endurance uses lighter load and higher reps, about 15 to 20, over 2 to 3 sets.'],
  ['Using the pain-monitoring model, how much pain is acceptable during loading?', 'Up to 5/10, settled next day', 'Silbernagel’s model allows pain up to 5/10 during exercise if it settles by the next morning.'],
  ['New saddle numbness and a change in bladder control with back pain. What now?', 'Same-day emergency referral', 'These are signs of possible cauda equina syndrome. Exercise waits; the client needs emergency assessment.'],
  ['Knee osteoarthritis, and the client wants to climb stairs again. Which exercise matches the goal?', 'Step-ups', 'Step-ups load the knee in the exact task the client wants back, which makes the plan meaningful.'],
  ['Strongest evidence for preventing hamstring strains in sport?', 'Nordic hamstring curls', 'Nordic programmes cut hamstring injury rates substantially in trials and meta-analyses.'],
  ['First-line exercise for patellofemoral pain?', 'Hip and knee strengthening', 'The international consensus recommends combined hip and knee strengthening for patellofemoral pain.'],
  ['Chronic non-specific low back pain. Which exercise type is best?', 'One they enjoy and will do', 'No single type clearly wins; choose what the client prefers and will keep doing.'],
  ['The client is afraid that movement will damage their back. What helps most?', 'Graded exposure + education', 'Explaining pain and gradually exposing them to feared movements reduces fear and disability.'],
  ['Busy client, low motivation. How do you design the programme?', '2–3 key exercises', 'Fewer exercises and short sessions improve adherence. Pick the ones that matter most.'],
  ['Older adult at risk of falls. What should the programme include?', 'Challenging balance work', 'Falls prevention works best with challenging balance training, ideally around 3 hours a week.'],
  ['When is it reasonable to progress the load?', 'Pain settles within 24 h', 'If symptoms settle by the next day and form is good, the tissue tolerated the load. Progress.'],
  ['Plantar heel pain. Which loading exercise has trial support?', 'High-load heel raises', 'Rathleff’s high-load heel raise with a towel under the toes improved function faster than stretching alone.'],
  ['Neck pain with headaches. Which motor control exercise is well supported?', 'Deep neck flexor training', 'Craniocervical flexion training (Jull) helps cervicogenic headache and neck pain.'],
  ['Client with high blood pressure. What should they avoid during exercise?', 'Breath-holding', 'Holding the breath (Valsalva) spikes blood pressure. Teach them to breathe through each rep.'],
  ['Who makes the final decision about the programme?', 'The physio, with the client', 'Tools only suggest. The physiotherapist decides, together with the client.'],
  ['What helps the client remember their programme?', 'Written or video plan', 'Written or video instructions improve recall and adherence at home.'],
  ['Lateral elbow tendinopathy. Which exercise forms the core of the plan?', 'Wrist extensor loading', 'Progressive loading of the wrist extensors is the backbone of tennis elbow rehabilitation.'],
  ['Shoulder pain related to the rotator cuff. Main exercise approach?', 'Progressive cuff loading', 'Progressive loading of the rotator cuff and scapular muscles is first-line for this pain.'],
  ['Early after ACL reconstruction. What is a key early goal?', 'Full knee extension', 'Restoring full extension early prevents long-term stiffness and gait problems.'],
  ['Shin pain in a runner (medial tibial stress syndrome). Best first step?', 'Reduce running load', 'Settle symptoms by reducing running volume, then build calf and running capacity gradually.'],
  ['Painful, stiff frozen shoulder in the early phase. What exercise fits?', 'Gentle range within pain', 'In the painful phase, gentle range of motion within tolerance is better than forceful stretching.'],
  ['Client on insulin starting exercise. What should be checked?', 'Blood glucose', 'Check glucose before exercise and keep a fast-acting carbohydrate nearby to avoid hypoglycaemia.'],
  ['How many factors shape exercise prescription in the JOSPT Open review?', '23 factors', 'Cooper and colleagues grouped 23 factors into four categories: patient, physio, exercise and health care context.'],
];
const FACTORS = [
  ['Health condition and diagnosis', 'patient'], ['Understanding and memory', 'patient'], ['Examination findings', 'patient'], ['Pain and irritability', 'patient'],
  ['Motivation', 'patient'], ['Emotional state', 'patient'], ['Beliefs about exercise', 'patient'], ['Time available', 'patient'], ['Current activity level', 'patient'],
  ['Social support at home', 'patient'], ['Preferences and dislikes', 'patient'], ['Goals', 'patient'], ['Expectations of recovery', 'patient'],
  ['Clinical experience', 'physio'], ['Knowledge of the condition', 'physio'], ['Confidence with the case', 'physio'], ['Preferred treatment approach', 'physio'], ['Judgement of likely adherence', 'physio'],
  ['Guidelines and evidence', 'exercise'], ['Response to previous exercise', 'exercise'],
  ['Referral and restrictions', 'context'], ['Therapeutic relationship', 'context'], ['Resources and equipment', 'context'],
];
const CATS = [['patient', 'Patient', 13], ['physio', 'Physio', 5], ['exercise', 'Exercise', 2], ['context', 'Health care context', 3]];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const best = (k, v) => { const cur = Number(LS.get('rx-best-' + k) || 0); if (v !== undefined && v > cur) { LS.set('rx-best-' + k, String(v)); return v; } return cur; };
let game = null;

function renderLearn() {
  const host = $('#learnPage'); if (!host) return;
  if (game && game.kind === 'bingo') return drawBingo();
  if (game && game.kind === 'sort') return drawSort();
  host.innerHTML = `<div class="learnhead"><div><h1>Learn</h1><p class="lead">Practise exercise prescription with two short games. Play as often as you like.</p></div></div>
    <div class="studentwarn" role="note"><b>Student mode.</b> For learning only. Students are not permitted to use Exercise Prescriptor to prescribe for real clients; prescribe only under a qualified physiotherapist’s supervision and your institution’s rules.</div>
    <div class="gamegrid">
      <article class="gametile bingo"><div class="gt-art" aria-hidden="true">${[...'BINGO'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>
        <h2>Prescription Bingo</h2><p>Read a case, find the matching prescription on your card. Make a line to shout Bingo.</p>
        <p class="mini">Best: ${best('bingo')} correct in a row</p>
        <div class="row"><button class="btn go" type="button" data-game="bingo">Play</button><button class="btn" type="button" data-howto="bingo">How to play</button></div></article>
      <article class="gametile sort"><div class="gt-art" aria-hidden="true">${CATS.map(([k, n], i) => `<span class="c-${k}" style="--i:${i}">${n.split(' ')[0]}</span>`).join('')}</div>
        <h2>Factor Sort</h2><p>Sort the 23 factors that shape every prescription into their four groups. Learn how physios think.</p>
        <p class="mini">Best: ${best('sort')}/23</p>
        <div class="row"><button class="btn go" type="button" data-game="sort">Play</button><button class="btn" type="button" data-howto="sort">How to play</button></div></article>
    </div>
    <p class="mini">Games use standard teaching points from the references page, simplified for learning. Always check the full guidance before applying them.</p>`;
}
const HOWTO = {
  bingo: ['How to play Prescription Bingo', ['A case appears at the top, like a bingo call.', 'Find the prescription on your 4 × 4 card that answers it and tap it.', 'Right answers turn red with a tick and show why they are right.', 'Wrong answers shake and tell you what that tile is really for. Try again.', 'Complete any row, column or diagonal for Bingo. Keep going for a full card.']],
  sort: ['How to play Factor Sort', ['One of the 23 factors appears on a card.', 'Tap the group it belongs to: Patient, Physio, Exercise or Health care context.', 'Right answers build your streak. Wrong ones show the correct group.', 'At the end you see your score and the factors to revise.']],
};
function showHowto(k, then) {
  const [t, steps] = HOWTO[k];
  openSheet(`${grab}<h2 id="sheetTitle">${t}</h2><ol class="howto">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="row"><button class="btn go" type="button" data-startgame="${then ? k : ''}" data-closesheet>${then ? 'Start playing' : 'Got it'}</button></div>`);
}

/* Bingo */
function newBingo() {
  const cards = shuffle(BINGO.map((x, i) => i)).slice(0, 16);
  game = { kind: 'bingo', cards, marked: [], calls: shuffle(cards), ci: 0, wrong: 0, streak: 0, bestStreak: 0, msg: null, lines: 0, done: false };
}
const LINES = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 5, 10, 15], [3, 6, 9, 12]];
function drawBingo() {
  const g = game, call = BINGO[g.calls[g.ci]], full = g.marked.length === 16;
  const win = LINES.filter(l => l.every(i => g.marked.includes(g.cards[i])));
  const winSet = new Set(win.flat());
  $('#learnPage').innerHTML = `<div class="gamebar"><button class="btn" type="button" data-quitgame>Games</button><div class="gstats"><span><b>${g.marked.length}</b>/16</span><span><b>${g.streak}</b> streak</span><span><b>${g.wrong}</b> missed</span></div></div>
    <section class="callcard glass ${g.msg ? g.msg.kind : ''}" aria-live="polite">
      ${full ? `<p class="callno">Full card</p><h2>You cleared the whole card.</h2><p>${g.wrong === 0 ? 'Not a single miss. Outstanding.' : `Only ${g.wrong} miss${g.wrong > 1 ? 'es' : ''}. Play again to beat it.`}</p><div class="row"><button class="btn go" type="button" data-game="bingo">New card</button></div>`
      : g.msg && g.msg.kind === 'right' ? `<p class="callno">Correct</p><h2>${esc(call[1])}</h2><p>${esc(call[2])}</p><div class="row"><button class="btn go" type="button" data-nextcall>Next call</button></div>`
      : `<p class="callno">Call ${g.ci + 1}</p><h2>${esc(call[0])}</h2>${g.msg ? `<p class="miss">${esc(g.msg.text)}</p>` : '<p class="mini">Tap the matching tile on your card.</p>'}`}
    </section>
    <div class="bingogrid">${g.cards.map((c, i) => { const on = g.marked.includes(c); return `<button type="button" class="btile t${i % 4}${on ? ' on' : ''}${winSet.has(i) ? ' line' : ''}" data-tile="${c}" ${on || full || (g.msg && g.msg.kind === 'right') ? 'disabled' : ''} aria-pressed="${on}"><span>${esc(BINGO[c][1])}</span></button>`; }).join('')}</div>
    <p class="mini center">Student mode, for learning only.</p>`;
}
function bingoTap(c, el) {
  const g = game, ans = g.calls[g.ci];
  if (c === ans) {
    const before = LINES.filter(l => l.every(i => g.marked.includes(g.cards[i]))).length;
    g.marked.push(c); g.streak++; g.bestStreak = Math.max(g.bestStreak, g.streak); best('bingo', g.bestStreak); g.msg = { kind: 'right' };
    const after = LINES.filter(l => l.every(i => g.marked.includes(g.cards[i]))).length;
    buzz([10, 30, 18]); drawBingo();
    if (after > before) { celebrate(after === 1 ? 'BINGO!' : after >= 10 ? 'FULL CARD!' : 'Another line!'); buzz([20, 50, 20, 50, 40]); }
  } else {
    g.wrong++; g.streak = 0; g.msg = { kind: 'wrong', text: `Not this one. “${BINGO[c][1]}” answers a different case: ${BINGO[c][0]}` };
    buzz([30, 40, 30]); el.classList.add('shake'); setTimeout(drawBingo, 380);
  }
}

/* Factor Sort */
function newSort() { game = { kind: 'sort', deck: shuffle(FACTORS), i: 0, score: 0, streak: 0, misses: [], last: null }; }
function drawSort() {
  const g = game, done = g.i >= g.deck.length;
  if (done) {
    best('sort', g.score); const stars = g.score >= 21 ? 3 : g.score >= 16 ? 2 : 1;
    $('#learnPage').innerHTML = `<div class="gamebar"><button class="btn" type="button" data-quitgame>Games</button></div>
      <section class="callcard glass right"><p class="callno">Finished</p><h2>${g.score}/23 sorted correctly</h2><p class="stars" aria-label="${stars} of 3 stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
      ${g.misses.length ? `<p>Revise these:</p><ul class="summary">${g.misses.map(([n, k]) => `<li><span>${esc(n)}</span><b>${esc(CATS.find(c => c[0] === k)[1])}</b></li>`).join('')}</ul>` : '<p>Perfect sort. You know how all 23 factors fit together.</p>'}
      <div class="row"><button class="btn go" type="button" data-game="sort">Play again</button></div></section>`;
    if (g.score === 23) celebrate('Perfect!');
    return;
  }
  const [name] = g.deck[g.i], pct = Math.round(g.i / g.deck.length * 100);
  $('#learnPage').innerHTML = `<div class="gamebar"><button class="btn" type="button" data-quitgame>Games</button><div class="gstats"><span><b>${g.score}</b> right</span><span><b>${g.streak}</b> streak</span></div></div>
    <div class="sortprog" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <section class="factorcard glass ${g.last ? g.last.kind : ''}"><p class="callno">Factor ${g.i + 1} of 23</p><h2>${esc(name)}</h2>
      ${g.last ? `<p class="${g.last.kind === 'right' ? 'okline' : 'miss'}">${esc(g.last.text)}</p>` : '<p class="mini">Which group does it belong to?</p>'}</section>
    <div class="buckets${g.picked ? ' wait' : ''}">${CATS.map(([k, n, total]) => `<button type="button" class="bucket c-${k}${g.answer === k ? ' answer' : ''}${g.picked === k && g.answer !== k ? ' picked' : ''}" data-bucket="${k}"><b>${n}</b><span>${total} factors</span></button>`).join('')}</div>
    <p class="mini center">Based on Cooper et al., JOSPT Open 2026. Student mode, for learning only.</p>`;
}
function sortTap(k, el) {
  const g = game, [name, ans] = g.deck[g.i], cat = CATS.find(c => c[0] === ans)[1];
  if (k === ans) { g.score++; g.streak++; g.last = { kind: 'right', text: `Yes, a ${cat.toLowerCase()} factor.${g.streak >= 3 ? ` ${g.streak} in a row!` : ''}` }; buzz([10, 30, 18]); }
  else { g.streak = 0; g.misses.push([name, ans]); g.last = { kind: 'wrong', text: `Not quite. It belongs to ${cat}.` }; buzz([30, 40, 30]); }
  g.picked = k; g.answer = ans; drawSort();
  if (k !== ans) { const w = document.querySelector(`.bucket[data-bucket="${k}"]`); if (w) w.classList.add('shake'); }
  setTimeout(() => { g.i++; g.last = null; g.picked = g.answer = null; drawSort(); }, k === ans ? 650 : 1400);
}

function celebrate(text) {
  const c = document.createElement('div'); c.className = 'celebrate'; c.setAttribute('role', 'status');
  c.innerHTML = `<b>${esc(text)}</b>${Array.from({ length: 28 }, (_, i) => `<i style="--x:${Math.round(Math.random() * 100)}%;--d:${(Math.random() * 0.6).toFixed(2)}s;--r:${Math.round(Math.random() * 360)}deg;--c:${['var(--aqua)', 'var(--sun)', '#fff', '#ff8a3d'][i % 4]}"></i>`).join('')}`;
  document.body.append(c); setTimeout(() => c.remove(), 2200);
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.role && b.closest('#role')) { setRole(b.dataset.role); return; }
  if (b.dataset.rolepick) { closeSheet(); if (b.dataset.rolepick !== role) setRole(b.dataset.rolepick); return; }
  if (b.dataset.howto) { showHowto(b.dataset.howto, true); return; }
  if (b.dataset.startgame) { const k = b.dataset.startgame; k === 'bingo' ? newBingo() : newSort(); LS.set('rx-howto-' + k, '1'); renderLearn(); window.scrollTo(0, 0); return; }
  if (b.dataset.game) { const k = b.dataset.game; if (!LS.get('rx-howto-' + k)) { showHowto(k, true); return; } k === 'bingo' ? newBingo() : newSort(); buzz(); renderLearn(); window.scrollTo(0, 0); return; }
  if (b.hasAttribute('data-quitgame')) { game = null; buzz(); renderLearn(); return; }
  if (b.dataset.tile !== undefined && game && game.kind === 'bingo') { bingoTap(Number(b.dataset.tile), b); return; }
  if (b.hasAttribute('data-nextcall') && game) { game.ci++; game.msg = null; if (game.ci >= game.calls.length) game.ci = game.calls.length - 1; buzz(); drawBingo(); return; }
  if (b.dataset.bucket && game && game.kind === 'sort' && !game.picked) { sortTap(b.dataset.bucket, b); return; }
});
$('#role').addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); });

/* ---------- Assess with the client: posture photo, phone goniometer, timed tests, client pain scale ---------- */
const ROM_MV = [
  ['shflex', 'Shoulder flexion', 180, 'Client standing, arm by the side. Hold the phone flat along the outside of the arm, screen facing you. Tap Zero, then ask them to raise the arm forwards as high as they can.'],
  ['shabd', 'Shoulder abduction', 180, 'Client standing, arm by the side. Hold the phone along the outside of the arm. Tap Zero, then ask them to raise the arm out to the side.'],
  ['elbflex', 'Elbow flexion', 150, 'Upper arm resting by the side, elbow straight. Hold the phone along the forearm. Tap Zero, then bend the elbow fully.'],
  ['hipflex', 'Hip flexion (knee bent)', 120, 'Client lying on their back, legs flat. Place the phone along the front of the thigh. Tap Zero, then bend the hip and knee towards the chest.'],
  ['slr', 'Straight leg raise', 80, 'Client lying on their back. Place the phone along the front of the shin. Tap Zero, then lift the straight leg until the first firm resistance or symptoms.'],
  ['kneeflex', 'Knee flexion', 135, 'Client lying face down, legs straight. Place the phone along the back of the shin. Tap Zero, then bend the knee fully.'],
  ['ankdf', 'Ankle dorsiflexion (knee-to-wall lunge)', 40, 'Hold the phone upright against a wall or door frame and tap Zero. Then place it along the front of the shin while the client lunges the knee towards the wall, heel down.'],
];
const PROMPTS = {
  side: [['ear', 'Ear (tragus)'], ['sho', 'Shoulder (acromion)'], ['hip', 'Hip (greater trochanter)'], ['knee', 'Knee (side joint line)'], ['ank', 'Ankle (outer malleolus)']],
  front: [['rsh', 'Client’s right shoulder (on your left)'], ['lsh', 'Client’s left shoulder (on your right)'], ['rasis', 'Client’s right front hip bone (ASIS)'], ['lasis', 'Client’s left front hip bone (ASIS)']],
};
const as = { tab: 'posture', view: 'side', img: null, w: 0, h: 0, pts: {}, mv: 'shflex', side: 'R', zero: null, g: null, live: 0, sensor: 'off', manual: '', tmr: null, sts: { run: false, n: 0, left: 30 }, bal: { run: false, side: 'R', t0: 0, t: 0 } };
const asData = () => (f.assess = f.assess || { rom: [], sts: null, bal: {}, posture: {} });
const TAPE = [
  ['ktw', 'Knee-to-wall lunge (ankle dorsiflexion)', ['Client faces a wall, foot pointing straight at it.', 'Lunge the knee forward to touch the wall, heel kept down.', 'Move the foot back until the knee only just touches with the heel down.', 'Measure from the big toe to the wall.'], 'About 9–10 cm or more is typical; a 2 cm difference between sides matters. Reliable and widely used.', true],
  ['ftf', 'Fingertip-to-floor (trunk flexion)', ['Client stands with feet together, knees straight.', 'Bend forward slowly as far as comfortable.', 'Measure from the tip of the middle finger to the floor.'], 'Lower is better; 0 cm means the fingers reach the floor. Reliable for tracking change.', false],
  ['schober', 'Modified Schober (lumbar flexion)', ['Mark the midline between the dimples of the low back.', 'Mark 10 cm above and 5 cm below it (15 cm apart).', 'Ask the client to bend forward fully.', 'Measure the new distance between the top and bottom marks and enter the increase.'], 'An increase under about 5 cm suggests reduced lumbar flexion.', false],
  ['scratch', 'Back scratch test (shoulder reach)', ['One hand reaches over the shoulder and down the back.', 'The other hand reaches up the back from below.', 'Measure the gap between the middle fingers. Enter overlap as a positive number and a gap as negative.'], 'Compare sides and track change. Named for the hand on top.', true],
  ['ctc', 'Chin-to-chest (neck flexion)', ['Client sits upright.', 'Ask them to bend the head forward, mouth closed.', 'Measure from the tip of the chin to the top of the breastbone.'], 'Lower is better; compare over time.', false],
];
const GROC = [[-7, 'A very great deal worse'], [-5, 'Quite a bit worse'], [-3, 'Somewhat worse'], [-1, 'A tiny bit worse'], [0, 'About the same'], [1, 'A tiny bit better'], [3, 'Somewhat better'], [5, 'Quite a bit better'], [7, 'A very great deal better']];
const psfsAvg = ps => { const r = (ps || []).filter(([t]) => String(t).trim()); return r.length ? r.reduce((s, [, v]) => s + Number(v), 0) / r.length : null; };
const prevAssess = () => as.baseline || (lastVisit && lastVisit.f && lastVisit.f.assess) || null;
const deg = r => r * 180 / Math.PI;
function postureCalc() {
  const p = as.pts, out = [];
  if (as.view === 'side' && p.ear && p.sho) {
    const fh = deg(Math.atan2(p.ear.x - p.sho.x, p.sho.y - p.ear.y));
    out.push(['Head position', `${Math.abs(fh).toFixed(0)}° ${Math.abs(fh) < 5 ? 'in line with the shoulder' : 'ahead of the shoulder'}`, Math.abs(fh) >= 10]);
    if (p.ank) {
      const H = Math.max(1, p.ank.y - p.ear.y), dir = Math.sign(p.ear.x - p.sho.x) || 1, line = k => { const d = (p[k].x - p.ank.x) / H * 100 * dir; return Math.abs(d) < 2.5 ? 'on the line' : `${d > 0 ? 'forward' : 'behind'} by ${Math.abs(d).toFixed(0)}% of height`; };
      out.push(['Plumb line', ['ear', 'sho', 'hip', 'knee'].filter(k => p[k]).map(k => `${{ ear: 'ear', sho: 'shoulder', hip: 'hip', knee: 'knee' }[k]} ${line(k)}`).join(', '), false]);
    }
  }
  if (as.view === 'front') {
    const tilt = (a, b) => deg(Math.atan2(p[b].y - p[a].y, p[b].x - p[a].x));
    if (p.rsh && p.lsh) { const t = tilt('rsh', 'lsh'); out.push(['Shoulder level', Math.abs(t) < 1.5 ? 'level' : `${Math.abs(t).toFixed(1)}°, ${t > 0 ? 'right' : 'left'} shoulder higher`, Math.abs(t) >= 3]); }
    if (p.rasis && p.lasis) { const t = tilt('rasis', 'lasis'); out.push(['Pelvis level', Math.abs(t) < 1.5 ? 'level' : `${Math.abs(t).toFixed(1)}°, ${t > 0 ? 'right' : 'left'} side higher`, Math.abs(t) >= 3]); }
  }
  return out;
}
function postureSVG() {
  if (!as.img) return '';
  const p = as.pts, W = as.w, H = as.h, s = Math.max(W, H) / 400, L = [];
  if (as.view === 'side' && p.ank) L.push(`<line class="plumb" x1="${p.ank.x}" y1="0" x2="${p.ank.x}" y2="${H}" stroke-width="${2 * s}"/>`);
  if (as.view === 'side') { const chain = ['ear', 'sho', 'hip', 'knee', 'ank'].filter(k => p[k]); if (chain.length > 1) L.push(`<polyline class="chain" points="${chain.map(k => p[k].x + ',' + p[k].y).join(' ')}" stroke-width="${2.4 * s}"/>`); }
  if (as.view === 'front') [['rsh', 'lsh'], ['rasis', 'lasis']].forEach(([a, b]) => { if (p[a] && p[b]) L.push(`<line class="chain" x1="${p[a].x}" y1="${p[a].y}" x2="${p[b].x}" y2="${p[b].y}" stroke-width="${2.4 * s}"/><line class="plumb" x1="${Math.min(p[a].x, p[b].x) - 30 * s}" y1="${p[a].y}" x2="${Math.max(p[a].x, p[b].x) + 30 * s}" y2="${p[a].y}" stroke-width="${1.4 * s}"/>`); });
  const dots = Object.entries(p).map(([, q]) => `<circle class="lm" cx="${q.x}" cy="${q.y}" r="${6 * s}" stroke-width="${2 * s}"/>`).join('');
  return `<svg id="postureSvg" viewBox="0 0 ${W} ${H}" class="posturesvg"><image href="${as.img}" width="${W}" height="${H}"/><g class="grid">${Array.from({ length: 7 }, (_, i) => `<line x1="${(i + 1) * W / 8}" y1="0" x2="${(i + 1) * W / 8}" y2="${H}" stroke-width="${s}"/>`).join('')}</g>${L.join('')}${dots}</svg>`;
}
// This dial mirrors a clinician-entered reading. It never supplies a default result.
const labIcon = name => {
  const paths = {
    capture:'M3 7h4l2-3h6l2 3h4v13H3zM8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
    posture:'M3 8V4h4M17 4h4v4M3 16v4h4M17 20h4v-4M8 10a4 4 0 1 0 8 0a4 4 0 1 0-8 0M7 18q5-6 10 0',
    rom:'M3 19h18M3 19L14 3M7 13a8 8 0 0 1 7 6M10 9a12 12 0 0 1 8 10',
    tests:'M10 2h4M12 2v3M18 7l2-2M4 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 13l3-4',
    outcomes:'M4 20v-5M11 20V9M18 20V4M3 10l6-6 4 1 4-3',
    pain:'M2 13h5l3-8 4 14 3-6h5',
    tape:'M2 15 15 2l7 7L9 22zM6 11l3 3M9 8l2 2M12 5l3 3',
    phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 18h4',
    save:'M4 12l5 5L20 6'
  };
  return `<svg class="labIcon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.rom}"/></svg>`;
};
function anglePanel(mv, saved) {
  const ticks=Array.from({length:101},(_,i)=>`<path transform="rotate(${i*2-100} 160 145)" d="M160 14v${i%10===0?13:i%5===0?9:5}" stroke="${i%10?'#6493bd':'#d0edff'}" stroke-width="${i%10?1:2}"/>`).join('');
  const vals=['R','L'].map(k=>saved.find(r=>r.side===k)?.deg);
  return `<div class="instrument"><div class="readout">
    <div class="labLabel">Joint angle · Manual entry</div>
    <svg class="arcScale" viewBox="0 0 320 186" aria-hidden="true">
    <defs><linearGradient id="angleInk"><stop stop-color="#40f3dd"/><stop offset=".55" stop-color="#5dbdff"/><stop offset="1" stop-color="#ad95ff"/></linearGradient></defs>
    ${ticks}<path d="M49.7 164.45 A112 112 0 1 1 270.3 164.45" stroke="#244668"/>
    <path id="angleBar" d="M49.7 164.45 A112 112 0 1 1 270.3 164.45" pathLength="200" stroke="url(#angleInk)" stroke-dasharray="0 201"/>
    <g id="needle" visibility="hidden"><circle cx="160" cy="33" r="7" fill="#fff" stroke="#4ee8f9" stroke-width="3"/></g>
    <text x="160" y="125" id="angleText">—</text><text x="160" y="150">${as.side==='R'?'RIGHT':'LEFT'}</text>
    <text x="48" y="183">0°</text><text x="272" y="183">200°</text></svg>
    <div class="lrRead">${vals.map((v,i)=>`<span>${i?'Left':'Right'} <b>${v==null?'—':Number(v)+'°'}</b></span>`).join('')}</div>
    </div><div class="angleEd"><span class="labLabel">Goniometer reading</span>
    <h3>${esc(mv[1])}</h3>
    <div class="stepper"><button type="button" aria-label="Decrease one degree" data-adjust="-1">−</button>
    <input class="field" id="asManual" type="number" min="0" max="200" step="1" required inputmode="numeric" placeholder="Degrees" value="${esc(as.manual)}" aria-label="Degrees measured with a goniometer">
    <button type="button" aria-label="Increase one degree" data-adjust="1">+</button></div>
    <input aria-label="Adjust angle in degrees" type="range" id="angleSlider" min="0" max="200" step="1" value="0">
    <p class="mini">Enter the measured angle or drag the slider. Use + or − for 1° adjustments.</p>
    <button class="btn go" type="button" data-assavemanual>${labIcon('save')} Save ${as.side==='R'?'right':'left'} angle</button></div></div>`;
}
function paintAngle() {
  const input=$('#asManual');if (!input) return;
  const v=input.validity.valid ? input.valueAsNumber : null;
  $('#angleText').textContent=v==null?'—':v+'°';
  $('#angleSlider').value=String(v??0);
  $('#angleSlider').style.setProperty('--pct',(v??0)/2+'%');
  $('#angleBar').setAttribute('stroke-dasharray',(v??0)+' 201'); $('#angleBar').style.visibility=v?'visible':'hidden';
  $('#needle').setAttribute('visibility',v==null?'hidden':'visible');
  $('#needle').setAttribute('transform','rotate('+((v??0)-100)+' 160 145)');
  $('[data-assavemanual]').disabled=v==null;
}
function setAngle(v) {
  const field=$('#asManual');field.value=String(Math.max(0,Math.min(200,v)));
  field.dispatchEvent(new Event('input',{bubbles:true}));
}
document.addEventListener('input',e=>{
 if(e.target.id==='angleSlider')setAngle(e.target.valueAsNumber);
 if(e.target.id==='asManual')paintAngle();
});

let releaseMedia;
function closeCapture(){
  if(releaseMedia){releaseMedia();releaseMedia=null;const el=$('#captureLab');if(el)el.replaceChildren();}
}
window.addEventListener('pagehide',closeCapture);
window.addEventListener('pageshow',e=>{if(e.persisted&&route==='assess')renderAssess()});
function estimateText(r){
  const m=ROM_MV.find(x=>x[0]===r.mv);
  const via=r.source==='video'?'video':'photo';
  const convention=r.mode==='straight'?'straight = 0°':'inside angle';
  return `${r.side==='R'?'Right':'Left'} ${m?.[1]||'joint'} · ${via} estimate (${convention}) · ${r.deg}°${r.time!=null?' at '+r.time+' s':''}${r.delta!=null?' · start '+r.start+'° at '+r.startTime+' s · change '+r.delta+'°':''}`;
}
function renderAssess() {
  closeCapture();
  const host = $('#assessPage'); if (!host) return;
  const tabs = [['posture', 'Posture'], ['rom', 'Range'], ['tests', 'Tests'], ['outcomes', 'Function'], ['pain', 'Pain']];
  loadReport().catch(() => {});
  const d = asData(), prev = prevAssess();
  let body = '';
  if (as.tab === 'posture') {
    const pr = PROMPTS[as.view], next = pr.find(([k]) => !as.pts[k]), res = postureCalc();
    body = `<div class="opts" role="group" aria-label="Photo view">${[['side', 'Side view'], ['front', 'Front view']].map(([k, n]) => `<button type="button" data-asview="${k}" aria-pressed="${as.view === k}">${n}</button>`).join('')}</div>
      ${as.sensor === 'on' ? `<p class="level ${Math.abs(as.roll) < 1.5 ? 'ok' : ''}" id="levelInd">Phone tilt ${as.roll.toFixed(1)}° ${Math.abs(as.roll) < 1.5 ? '· level' : '· straighten the phone'}</p>` : ''}
      ${as.img ? `<div class="photobox">${postureSVG()}</div>
        <p class="lmprompt">${next ? `Tap: <b>${esc(next[1])}</b>` : 'All landmarks placed.'}</p>
        <div class="row"><button class="btn" type="button" data-asundo ${Object.keys(as.pts).length ? '' : 'disabled'}>Undo point</button><button class="btn" type="button" data-asclear>New photo</button></div>
        ${res.length ? `<ul class="summary asres">${res.map(([l, v, flag]) => `<li class="${flag ? 'flag' : ''}"><span>${esc(l)}</span><b>${esc(v)}</b></li>`).join('')}</ul>${next ? '' : '<button class="btn go" type="button" data-assaveposture>Save posture findings</button>'}` : ''}`
      : `<label class="btn go big camerabtn"><input type="file" accept="image/*" capture="environment" id="asPhoto" hidden>${ICON_CAM}Take ${as.view} photo</label>
        <p class="mini">Stand the client 2–3 m away against a plain wall, whole body in frame, phone upright at hip height. ${as.view === 'side' ? 'Photograph their side.' : 'Photograph them from the front.'}</p>`}
      <p class="mini privacyline">The photo stays in this screen only. It is never saved or uploaded; only the measurements are kept with the client’s consent.</p>`;
  } else if (as.tab === 'rom') {
    const meth = as.meth || 'gonio';
    const methods = `<div class="opts methpick" role="group" aria-label="How to measure">${[['gonio', 'Goniometer'], ['capture','Photo & video'], ['tape', 'Tape measure'], ['phone', 'Phone estimate']].map(([k, n]) => `<button type="button" data-asmeth="${k}" aria-pressed="${meth === k}">${labIcon(k)}${n}</button>`).join('')}</div>`;
    if (meth === 'tape') {
      const tt = TAPE.find(t => t[0] === as.tape) || TAPE[0], saved = (d.tape || []).filter(r => r.t === tt[0]), prevT = prev && (prev.tape || []).filter(r => r.t === tt[0]);
      body = `${methods}<div class="field-row"><select class="field" id="asTape" aria-label="Tape test">${TAPE.map(([k, n]) => `<option value="${k}" ${tt[0] === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        ${tt[4] ? `<div class="opts sidepick">${['R', 'L'].map(s => `<button type="button" data-asside="${s}" aria-pressed="${as.side === s}">${s === 'R' ? 'Right' : 'Left'}</button>`).join('')}</div>` : ''}</div>
        <ol class="ststeps tapesteps">${tt[2].map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="mini">${esc(tt[3])}</p>
        <div class="row manualrow"><input class="field" id="asTapeCm" type="number" step="0.5" min="-40" max="80" inputmode="decimal" placeholder="Centimetres" aria-label="Centimetres"><button class="btn go" type="button" data-assavetape>Save</button></div>
        ${saved.length || (prevT && prevT.length) ? `<ul class="summary asres">${saved.map(r => `<li><span>${r.side ? (r.side === 'R' ? 'Right' : 'Left') + ' ' : ''}today</span><b>${r.cm} cm</b></li>`).join('')}${(prevT || []).map(r => `<li class="prev"><span>${r.side ? (r.side === 'R' ? 'Right' : 'Left') + ', ' : ''}last visit</span><b>${r.cm} cm</b></li>`).join('')}</ul>` : ''}`;
    } else {
    const mv = ROM_MV.find(m => m[0] === as.mv), val = as.zero && as.g ? as.live : null;
    const saved = d.rom.filter(r => r.mv === as.mv), prevR = prev && (prev.rom || []).filter(r => r.mv === as.mv);
    body = `${methods}<div class="field-row"><select class="field" id="asMv" aria-label="Movement">${ROM_MV.map(([k, n]) => `<option value="${k}" ${as.mv === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <div class="opts sidepick">${['R', 'L'].map(s => `<button type="button" data-asside="${s}" aria-pressed="${as.side === s}">${s === 'R' ? 'Right' : 'Left'}</button>`).join('')}</div></div>
      ${meth==='capture' ? '<section id="captureLab"></section><div id="cpRecords"></div>' : meth === 'gonio' ? `<p class="mini">Standard universal goniometer: align the axis with the joint centre, the fixed arm with the stable segment and the moving arm with the moving segment. Read at end range.</p>
        ${anglePanel(mv,saved)}`
      : `<p class="estimate">Estimate only. Phone readings are not a validated measurement; confirm with a goniometer before using them for decisions.</p><p class="mini">${esc(mv[3])}</p>
      <div class="gdial" aria-live="polite"><svg viewBox="0 0 200 120" aria-hidden="true"><path class="track" d="M20 110 A80 80 0 0 1 180 110"/><path class="val" d="${arcD(val || 0)}"/></svg>
        <b id="romVal">${val === null ? '—' : Math.round(val) + '°'}</b><span>Typical about ${mv[2]}°</span></div>
      ${as.sensor === 'on' ? `<div class="row"><button class="btn" type="button" data-aszero>${as.zero ? 'Zero again' : 'Zero'}</button><button class="btn go" type="button" data-assaverom ${as.zero ? '' : 'disabled'}>Save estimate</button></div>`
        : `<div class="row"><button class="btn go" type="button" data-assensor>${as.sensor === 'denied' ? 'Motion sensor not available' : 'Start phone estimate'}</button></div>`}`}
      ${saved.length || (prevR && prevR.length) ? `<ul class="summary asres">${saved.map(r => `<li><span>${r.side === 'R' ? 'Right' : 'Left'} today${r.src === 'phone' ? ' (estimate)' : ''}</span><b>${r.deg}°</b></li>`).join('')}${(prevR || []).map(r => `<li class="prev"><span>${r.side === 'R' ? 'Right' : 'Left'}, last visit</span><b>${r.deg}°</b></li>`).join('')}</ul>` : ''}`;
    }
  } else if (as.tab === 'outcomes') {
    const ps = d.psfs || [['', 5], ['', 5], ['', 5]]; d.psfs = ps; const pv = prev || {}, avg = psfsAvg(ps), pavg = psfsAvg(pv.psfs || []);
    body = `<section class="tcard"><h3>Patient-Specific Functional Scale (PSFS)</h3><p class="mini">Ask: “Name up to three activities you find hard because of this problem. How well can you do each today? 0 = unable, 10 = as before.” The client chooses the activities and the scores.</p>
      ${ps.map(([t, s], k) => `<div class="psrow"><input class="field" data-psfs="${k}" maxlength="50" value="${esc(t)}" placeholder="${['Climbing stairs', 'Sitting for an hour', 'Carrying shopping'][k]}"><div class="psnum"><button type="button" data-psfsd="${k}:-1" aria-label="Less">−</button><b>${s}</b><button type="button" data-psfsd="${k}:1" aria-label="More">+</button></div></div>`).join('')}
      <p class="result">${avg != null ? `Average <b>${avg.toFixed(1)}</b>/10` : 'Add at least one activity.'}${pavg != null && avg != null ? ` · last time ${pavg.toFixed(1)} · <b class="${avg - pavg >= 2 ? 'good' : ''}">${avg - pavg >= 0 ? '+' : ''}${(avg - pavg).toFixed(1)}</b>` : ''}</p>
      <p class="mini">A change of about 2 points in the average is usually a meaningful change for the client.</p></section>
      <section class="tcard"><h3>Single Assessment Numeric Evaluation (SANE)</h3><p class="mini">Ask: “How would you rate your ${esc((REGION_NAME[f.region] || 'problem area').toLowerCase())} today, as a percentage of normal?”</p>
      <div class="sane"><input type="range" min="0" max="100" step="5" id="asSane" value="${d.sane ?? 50}" aria-label="Percent of normal"><b id="saneVal">${d.sane ?? '—'}%</b></div>${pv.sane != null ? `<p class="mini">Last time ${pv.sane}%.</p>` : ''}</section>
      <section class="tcard"><h3>Global Rating of Change (GROC)</h3><p class="mini">At a follow-up, ask: “Since you started treatment, how would you describe your problem now?”</p>
      <div class="groc">${GROC.map(([v, l]) => `<button type="button" data-groc="${v}" aria-pressed="${d.groc === v}" title="${esc(l)}">${v > 0 ? '+' : ''}${v}</button>`).join('')}</div>
      <p class="result">${d.groc != null ? esc(GROC.find(g => g[0] === d.groc)[1]) : 'Not asked yet.'}</p><p class="mini">A rating of +3 or more is commonly taken as an important improvement.</p></section>`;
  } else if (as.tab === 'tests') {
    const s = as.sts, b = as.bal, pv = prev || {};
    body = `<section class="tcard"><h3>Five times sit-to-stand</h3>
      <p class="mini">Record the time for five complete cycles, ending seated. Use the same chair and protocol at follow-up. Leave blank if unsafe or incomplete.</p>
      <div class="row"><label>Seconds<input type="number" min="0.1" step="0.1" required class="field" id="fiveTime" value="${esc(String(d.fiveTime ?? ''))}"></label>
      <button type="button" class="btn go" data-five="save">Record</button><button type="button" class="btn" data-five="clear">Clear</button></div>
      <p role="status" class="result">${d.fiveTime != null ? 'Recorded ' + Number(d.fiveTime).toFixed(1) + ' s' : ''}${pv.fiveTime != null ? ' · Previous ' + Number(pv.fiveTime).toFixed(1) + ' s' : ''}</p></section>
      <section class="tcard"><h3>30-second sit-to-stand</h3><p class="mini">Chair without arms, arms crossed on the chest. Count full stands in 30 seconds.</p>
      ${s.run ? `<div class="timer"><b id="stsLeft">${s.left}</b><span>seconds</span></div><button class="btn go huge" type="button" data-ststap>+1 stand <span id="stsN">${s.n}</span></button>`
        : `<div class="row"><button class="btn go" type="button" data-ststart>Start 30 s</button>${d.sts !== null ? `<span class="result">Today: <b>${d.sts}</b> stands${pv.sts != null ? ` · last visit ${pv.sts}` : ''}</span>` : ''}</div>`}</section>
      <section class="tcard"><h3>Single-leg balance</h3><p class="mini">Hands on hips, eyes open. Stop when the lifted foot touches down or the stance foot moves. Up to 30 seconds.</p>
      <div class="opts sidepick">${['R', 'L'].map(x => `<button type="button" data-balside="${x}" aria-pressed="${b.side === x}">${x === 'R' ? 'Right leg' : 'Left leg'}</button>`).join('')}</div>
      ${b.run ? `<div class="timer"><b id="balT">0.0</b><span>seconds</span></div><button class="btn go huge" type="button" data-balstop>Stop</button>`
        : `<div class="row"><button class="btn go" type="button" data-balstart>Start</button>${Object.keys(d.bal).length ? `<span class="result">${['R', 'L'].filter(x => d.bal[x] != null).map(x => `${x === 'R' ? 'Right' : 'Left'} <b>${d.bal[x]} s</b>`).join(' · ')}</span>` : ''}</div>`}</section>`;
  } else {
    body = `<section class="painhand"><p class="mini">Hand the phone to your client and let them choose.</p>
      <h2>How much pain do you feel right now?</h2>
      <div class="painscale">${Array.from({ length: 11 }, (_, i) => `<button type="button" class="pb p${i}" data-clientpain="${i}" aria-pressed="${Number(f.pain) === i}">${i}</button>`).join('')}</div>
      <div class="painends"><span>No pain</span><span>Worst pain imaginable</span></div>
      <p class="painnow">${['No pain', 'Very mild', 'Mild', 'Mild', 'Moderate', 'Moderate', 'Moderate', 'Severe', 'Severe', 'Very severe', 'Worst imaginable'][Number(f.pain)] || ''}</p></section>`;
  }
  const sugg = suggestFindings();
  host.innerHTML = `<div class="ashead"><div><span class="labLabel">MotionPlus / Assessment</span><h1>Measurement lab</h1><p class="lead">${f.name ? esc(f.name) + '. ' : ''}Measure with your client, then use the results in the plan.</p></div><button class="btn" type="button" data-showclient ${hasAssess() ? '' : 'disabled'}>Show client</button></div>
    <div class="opts astabs" role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" data-astab="${k}" aria-selected="${as.tab === k}" aria-pressed="${as.tab === k}">${labIcon(k)}${n}</button>`).join('')}</div>
    <div class="glass ascard">${body}</div>
    ${sugg.length ? `<div class="glass suggest"><b>Your measurements suggest:</b> ${sugg.map(k => esc(Q.impair.o.find(o => o[0] === k)[1])).join(', ')}.<button class="btn small" type="button" data-addfindings>Add to findings</button></div>` : ''}
    ${reportBox()}
    <div class="row asfoot"><button class="btn rx" type="button" data-asdone>Back to the assessment</button></div>`;
  paintAngle();
  const editor=$('#captureLab');
  if(editor){
    const movement=as.mv, side=as.side;
    const records=$('#cpRecords');
    function list(){
      records.innerHTML=(d.mediaAngles||[]).map((r,i)=>`<div class="cpRecord"><span>${esc(estimateText(r))}</span><button class="btn" type="button" data-dropangle="${i}">Remove</button></div>`).join('');
    }
    records.onclick=e=>{
      const b=e.target.closest('[data-dropangle]');if(!b)return;
      d.mediaAngles.splice(Number(b.dataset.dropangle),1);list();$('#assessPage [data-showclient]').disabled=!hasAssess();
    };
    list();
    releaseMedia=MotionCapture.mount(editor,reading=>{
      if(!editor.isConnected||d!==f.assess||movement!==as.mv||side!==as.side)return;
      d.mediaAngles=d.mediaAngles||[];
      const item={...reading,mv:movement,side};
      if(d.mediaAngles.some(r=>JSON.stringify(r)===JSON.stringify(item)))return toast('Already added.');
      d.mediaAngles.push(item);list();buzz(12);
      $('#assessPage [data-showclient]').disabled=false;
      const box=$('#assessPage .repbox');if(box)box.outerHTML=reportBox();
      toast('2D estimate added. Media stays out of the record.');
    });
  }
}
const ICON_CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>';
const hasAssess = () => { const d = f.assess; return !!d && (d.mediaAngles?.length || d.fiveTime != null || d.rom.length || d.sts !== null || Object.keys(d.bal).length || Object.keys(d.posture).length || (d.tape || []).length || psfsAvg(d.psfs) != null || d.sane != null || d.groc != null); };
function suggestFindings() {
  const d = f.assess; if (!d) return [];
  const s = new Set();
  d.rom.forEach(r => { const m = ROM_MV.find(x => x[0] === r.mv); if (m && r.deg < m[2] * 0.8) s.add('mobility'); });
  ['R', 'L'].forEach(x => { if (d.bal[x] != null && d.bal[x] < 10) s.add('balance'); });
  if (d.bal.R != null && d.bal.L != null && Math.min(d.bal.R, d.bal.L) < 0.6 * Math.max(d.bal.R, d.bal.L)) s.add('balance');
  if (d.sts !== null && d.sts < 12) s.add('strength');
  if ((d.posture.flags || 0) > 0) s.add('control');
  return [...s].filter(k => !f.impair.includes(k));
}
function assessSummary() {
  const d = f.assess; if (!d || !hasAssess()) return [];
  const out = [];
  (d.mediaAngles||[]).forEach(r=>out.push(estimateText(r)));
  (d.posture.items || []).forEach(([l, v]) => out.push(`${l}: ${v}`));
  d.rom.forEach(r => { const m = ROM_MV.find(x => x[0] === r.mv); out.push(`${r.side === 'R' ? 'Right' : 'Left'} ${m ? m[1].toLowerCase() : r.mv}: ${r.deg}°${m ? ` (typical about ${m[2]}°)` : ''}`); });
  (d.tape || []).forEach(r => { const t = TAPE.find(x => x[0] === r.t); out.push(`${r.side ? (r.side === 'R' ? 'Right ' : 'Left ') : ''}${t ? t[1].replace(/ \(.*\)/, '').toLowerCase() : r.t}: ${r.cm} cm`); });
  if (psfsAvg(d.psfs) != null) out.push(`PSFS average: ${psfsAvg(d.psfs).toFixed(1)}/10 (${d.psfs.filter(([t]) => t.trim()).map(([t, s]) => t + ' ' + s).join(', ')})`);
  if (d.sane != null) out.push(`SANE: ${d.sane}% of normal`);
  if (d.groc != null) out.push(`Global rating of change: ${d.groc > 0 ? '+' : ''}${d.groc}`);
  if (d.fiveTime != null) out.push('Five times sit-to-stand: ' + Number(d.fiveTime).toFixed(1) + ' s');
  if (d.sts !== null) out.push(`30-second sit-to-stand: ${d.sts} stands`);
  ['R', 'L'].forEach(x => { if (d.bal[x] != null) out.push(`Single-leg balance, ${x === 'R' ? 'right' : 'left'}: ${d.bal[x]} s`); });
  return out;
}
function assessCardHTML() {
  const s = assessSummary();
  return s.length ? `<section class="glass since"><h4>Measured today</h4><ul class="summary">${s.map(x => { const i = x.indexOf(':'); return `<li><span>${esc(x.slice(0, i))}</span><b>${esc(x.slice(i + 1).trim())}</b></li>`; }).join('')}</ul><div class="row"><button class="btn small" type="button" data-showclient>Show client</button><button class="btn small" type="button" data-repdl>Assessment report (PDF)</button><a class="btn small" href="#assess">Measure again</a></div></section>` : '';
}
/* client-facing results screen */
function showClient() {
  const d = f.assess, prev = prevAssess() || {}; if (!d) return;
  const bars = d.rom.map(r => { const m = ROM_MV.find(x => x[0] === r.mv) || [, r.mv, 180]; const pr = (prev.rom || []).find(x => x.mv === r.mv && x.side === r.side); const pct = v => Math.min(100, Math.round(v / m[2] * 100));
    return `<div class="cbar"><div class="cbl"><span>${esc(m[1])}, ${r.side === 'R' ? 'right' : 'left'}</span><b>${r.deg}°</b></div><div class="cbt"><i style="width:${pct(r.deg)}%"></i>${pr ? `<em style="left:${pct(pr.deg)}%" title="Last visit"></em>` : ''}<s style="left:100%"></s></div><p>${pr ? (r.deg > pr.deg ? `Up ${r.deg - pr.deg}° since last visit` : r.deg < pr.deg ? `${pr.deg - r.deg}° less than last visit` : 'Same as last visit') : `Typical is about ${m[2]}°`}</p></div>`; }).join('');
  const el = document.createElement('div'); el.className = 'clientshow'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="csin"><div class="cshead"><img src="icon.svg" alt="" width="40" height="40"><div><b>Your assessment today</b><span>${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</span></div><button class="btn" type="button" data-closeclient>Done</button></div>
    ${as.img && Object.keys(as.pts).length ? `<div class="photobox">${postureSVG()}</div>` : ''}
    ${(d.posture.items || []).length ? `<h3>Posture</h3><ul class="cslist">${d.posture.items.map(([l, v]) => `<li><span>${esc(l)}</span><b>${esc(v)}</b></li>`).join('')}</ul>` : ''}
    ${d.mediaAngles?.length?`<h3>Photo and video estimates</h3><ul class="cslist">${d.mediaAngles.map(r=>`<li>${esc(estimateText(r))}</li>`).join('')}</ul>`:''}
    ${bars ? `<h3>Movement</h3>${bars}` : ''}
    ${d.sts !== null || Object.keys(d.bal).length ? `<h3>Strength and balance</h3><ul class="cslist">${d.sts !== null ? `<li><span>Sit-to-stand in 30 s</span><b>${d.sts}${prev.sts != null ? ` <small>(last ${prev.sts})</small>` : ''}</b></li>` : ''}${['R', 'L'].filter(x => d.bal[x] != null).map(x => `<li><span>Balance on ${x === 'R' ? 'right' : 'left'} leg</span><b>${d.bal[x]} s</b></li>`).join('')}</ul>` : ''}
    <h3>Pain today</h3><p class="cspain"><b>${esc(String(f.pain))}/10</b></p>
    <p class="csfoot">Measured by your physiotherapist. Your programme is built around these results.</p></div>`;
  document.body.append(el); document.body.classList.add('sheeton'); buzz([12, 40, 24]);
}
/* motion sensor */
let motionOn = false;
async function enableMotion() {
  try { if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') throw new Error(); } } catch { as.sensor = 'denied'; renderAssess(); toast('Motion sensor permission was not given. Type the goniometer reading instead.'); return; }
  if (!motionOn) { window.addEventListener('devicemotion', onMotion); motionOn = true; }
  as.sensor = 'waiting'; setTimeout(() => { if (as.sensor === 'waiting') { as.sensor = 'denied'; renderAssess(); toast('No motion sensor on this device. Type the goniometer reading instead.'); } }, 1500);
}
let lastPaint = 0;
function onMotion(e) {
  const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
  const g = as.g ? [as.g[0] * 0.8 + a.x * 0.2, as.g[1] * 0.8 + a.y * 0.2, as.g[2] * 0.8 + a.z * 0.2] : [a.x, a.y, a.z];
  as.g = g; as.roll = deg(Math.atan2(g[0], Math.hypot(g[1], g[2]))) * (g[1] < 0 ? 1 : -1);
  if (as.sensor === 'waiting') { as.sensor = 'on'; if (route === 'assess') renderAssess(); return; }
  if (as.zero) { const z = as.zero, dot = g[0] * z[0] + g[1] * z[1] + g[2] * z[2], m = Math.hypot(...g) * Math.hypot(...z); as.live = deg(Math.acos(Math.max(-1, Math.min(1, dot / m)))); }
  const now = performance.now(); if (now - lastPaint < 90 || route !== 'assess') return; lastPaint = now;
  const v = $('#romVal'); if (v && as.zero) { v.textContent = Math.round(as.live) + '°'; const arc = document.querySelector('.gdial .val'); if (arc) arc.setAttribute('d', arcD(as.live)); }
  const li = $('#levelInd'); if (li) { const ok = Math.abs(as.roll) < 1.5; li.className = 'level' + (ok ? ' ok' : ''); li.textContent = `Phone tilt ${as.roll.toFixed(1)}° ${ok ? '· level' : '· straighten the phone'}`; }
}
as.roll = 0;
/* ---------- Assessment report PDF: download, share, upload to compare ---------- */
let repLoading = null;
const loadReport = () => window.EPReport ? Promise.resolve() : (repLoading = repLoading || new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'report.js'; sc.onload = ok; sc.onerror = no; document.body.append(sc); }));
function reportData() {
  const d = f.assess || { rom: [], sts: null, bal: {}, posture: {} }, ack = ackInfo() || {};
  const b = as.baseline;
  return { v: 1, ref: f.name || 'Client', date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), physio: review.by || ack.name || '', clinic: 'MotionPlus Physio', area: REGION_NAME[f.region] || '', region: f.region || '', explain: LS.get('rx-rep-explain') !== 'off', code: 'EPX-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
    spots: (f.spots || []).filter(id => SPOT[id]).map((id, i) => ({ x: SPOT[id].x, y: SPOT[id].y, v: SPOT[id].v, label: SPOT[id].lab, main: i === 0 })),
    pain: Number(f.pain), posture: d.posture && d.posture.items ? d.posture : null,
    mediaAngles:(d.mediaAngles||[]).map(r=>({...r,name:ROM_MV.find(m=>m[0]===r.mv)?.[1]||"Joint"})),
    rom: d.rom.map(r => { const m = ROM_MV.find(x => x[0] === r.mv); return { mv: r.mv, name: m ? m[1] : r.mv, side: r.side, deg: r.deg, typ: m ? m[2] : 180, est: r.src === 'phone' }; }),
    bal: d.bal || {}, sts: d.sts, tape: (d.tape || []).map(r => ({ ...r, name: (TAPE.find(x => x[0] === r.t) || [, r.t])[1] })), psfs: (d.psfs || []).filter(([t]) => String(t).trim()), sane: d.sane ?? null, groc: d.groc ?? null, bodyPath: BODY_PATH, base: b ? { ...b } : null };
}
async function makeReport() { await loadReport(); const d = reportData(); return { d, file: new File([window.EPReport.buildReport(d)], `assessment-${(d.ref || 'client').replace(/[^A-Za-z0-9-]/g, '')}-${todayKey()}.pdf`, { type: 'application/pdf' }) }; }
async function downloadReport() {
  if (!hasAssess() && !(f.spots || []).length) { toast('Measure something or mark pain points first.'); return; }
  try { const { file } = await makeReport(); const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); buzz([12, 40, 24]); toast(as.baseline ? 'Session progress report downloaded.' : 'Assessment report downloaded.'); } catch { toast('Could not create the report. Try again.'); }
}
async function shareReport() {
  try { const { file } = await makeReport(); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Your assessment report', text: 'Your assessment report from MotionPlus Physio.' }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
  downloadReport();
}
async function uploadReport(fl) {
  try { await loadReport(); const d = window.EPReport.readReport(new Uint8Array(await fl.arrayBuffer())); if (!d) throw new Error();
    as.baseline = { rom: d.rom || [], sts: d.sts ?? null, bal: d.bal || {}, posture: d.posture || {}, pain: d.pain, tape: d.tape || [], psfs: d.psfs || [], sane: d.sane ?? null, date: d.date, code: d.code, ref: d.ref, spots: d.spots };
    buzz([12, 40, 24]); renderAssess(); toast(`Report ${d.code || ''} from ${d.date} loaded. Re-measure, then download the progress report.`);
  } catch { buzz([30, 40, 30]); toast('That file is not an Exercise Prescriptor report.'); }
}
function reportBox() {
  const b = as.baseline;
  return `<div class="glass repbox"><div class="repico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/></svg></div>
    <div class="repmain"><b>${b ? 'Session progress report' : 'Assessment report'}</b><span>${b ? `Comparing with the report from ${esc(b.date || '')}${b.code ? ' (' + esc(b.code) + ')' : ''}. Re-measure, then download.` : 'A one-page visual summary for the client: focus zones, weak zones and key measurements. No exercise plan.'}</span>
    <div class="row"><button class="btn go" type="button" data-repdl>Download PDF</button><button class="btn" type="button" data-repshare>Share</button>
    <label class="btn"><input type="file" accept="application/pdf,.pdf" id="repUp" hidden>${b ? 'Load another report' : 'Upload a report to compare'}</label>${b ? '<button class="btn" type="button" data-repclear>Stop comparing</button>' : ''}</div>
    <label class="tick small"><input type="checkbox" id="repExplain" ${LS.get('rx-rep-explain') !== 'off' ? 'checked' : ''}> Add 2 pages explaining how the ${esc((REGION_NAME[f.region] || 'body area').toLowerCase())} works (levers, pulleys, load and capacity)</label></div></div>`;
}
function arcD(v) { const t = Math.max(0.5, Math.min(180, v)) / 180 * Math.PI; return `M20 110 A80 80 0 0 1 ${(100 - 80 * Math.cos(t)).toFixed(1)} ${(110 - 80 * Math.sin(t)).toFixed(1)}`; }
function saveRom(v) {
  const d = asData(); v = Math.round(v); if (!(v >= 0 && v <= 200)) { toast('Enter a value between 0 and 200 degrees.'); return; }
  d.rom = d.rom.filter(r => !(r.mv === as.mv && r.side === as.side)).concat([{ mv: as.mv, side: as.side, deg: v, src: (as.meth || 'gonio') === 'phone' ? 'phone' : 'gonio' }]);
  touched.add(3); as.manual = ''; buzz([12, 40, 24]); renderAssess(); toast(`${ROM_MV.find(m => m[0] === as.mv)[1]}, ${as.side === 'R' ? 'right' : 'left'}: ${v}° saved.`);
}
document.addEventListener('change', e => {
  if (e.target.id === 'asMv') { as.manual = ''; as.mv = e.target.value; as.zero = null; renderAssess(); }
  if (e.target.id === 'asTape') { as.tape = e.target.value; renderAssess(); }
  if (e.target.id === 'repUp' && e.target.files[0]) uploadReport(e.target.files[0]);
  if (e.target.id === 'repExplain') { LS.set('rx-rep-explain', e.target.checked ? 'on' : 'off'); buzz(); }
  if (e.target.id === 'asPhoto' && e.target.files[0]) {
    const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); as.img = c.toDataURL('image/jpeg', 0.85); as.w = c.width; as.h = c.height; as.pts = {}; buzz(); renderAssess(); }; im.src = fr.result; }; fr.readAsDataURL(e.target.files[0]);
  }
});
document.addEventListener('input', e => { if (e.target.id === 'asManual') as.manual = e.target.value; if (e.target.dataset && e.target.dataset.psfs !== undefined) { const d = asData(); d.psfs = d.psfs || [['', 5], ['', 5], ['', 5]]; d.psfs[Number(e.target.dataset.psfs)][0] = e.target.value; } if (e.target.id === 'asSane') { asData().sane = Number(e.target.value); const s = $('#saneVal'); if (s) s.textContent = e.target.value + '%'; } if (e.target.id === 'ikText') intake.a.goalCustom = e.target.value; if (e.target.dataset && e.target.dataset.psname !== undefined) intake.a.psfs[Number(e.target.dataset.psname)][0] = e.target.value; });
document.addEventListener('change', e => { if (e.target.id === 'langSel') { clang = e.target.value; LS.set('rx-clang', clang); if (route === 'intake') renderIntake(); else if (route === 'home') drawHome(); } });
document.addEventListener('click', e => {
  const svg = e.target.closest && e.target.closest('#postureSvg');
  if (svg && route === 'assess' && !e.target.closest('.clientshow')) {
    const next = PROMPTS[as.view].find(([k]) => !as.pts[k]); if (!next) return;
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse());
    as.pts[next[0]] = { x: Math.round(q.x), y: Math.round(q.y) }; buzz(10); renderAssess(); return;
  }
  const b = e.target.closest('button, a'); if (!b) return;
  if (b.dataset.five) {
    const input = $('#fiveTime');
    if (b.dataset.five === 'save' && !input.reportValidity()) return;
    asData().fiveTime = b.dataset.five === 'save' ? input.valueAsNumber : null;
    renderAssess(); toast(b.dataset.five === 'save' ? 'Recorded in assessment' : 'Measurement cleared'); return;
  }
  if(b.dataset.adjust){setAngle(($('#asManual').valueAsNumber || 0)+Number(b.dataset.adjust));return;}
  if(b.hasAttribute('data-cameraangle')){as.tab='rom';as.meth='capture';as.manual='';}
  if(b.hasAttribute('data-lab')){as.tab='rom';as.meth='gonio';as.manual='';}
  if (b.dataset.astab) { as.tab = b.dataset.astab; buzz(); renderAssess(); return; }
  if (b.dataset.asview) { as.view = b.dataset.asview; as.img = null; as.pts = {}; buzz(); renderAssess(); return; }
  if (b.hasAttribute('data-asundo')) { const ks = Object.keys(as.pts); delete as.pts[ks[ks.length - 1]]; buzz(); renderAssess(); return; }
  if (b.hasAttribute('data-asclear')) { as.img = null; as.pts = {}; renderAssess(); return; }
  if (b.hasAttribute('data-assaveposture')) { const r = postureCalc(), d = asData(); const M = Math.max(as.w, as.h); d.posture = { view: as.view, items: r.map(([l, v]) => [l, v]), flags: r.filter(x => x[2]).length, pts: PROMPTS[as.view].filter(([k]) => as.pts[k]).map(([k]) => [Math.round(as.pts[k].x / M * 1000) / 1000, Math.round(as.pts[k].y / M * 1000) / 1000]) }; touched.add(3); buzz([12, 40, 24]); renderAssess(); toast('Posture findings saved. The photo itself is not stored.'); return; }
  if (b.dataset.asside) { if(as.side!==b.dataset.asside)as.manual=''; as.side = b.dataset.asside; buzz(); renderAssess(); return; }
  if (b.dataset.asmeth) { as.manual=''; as.meth = b.dataset.asmeth; as.zero = null; buzz(); renderAssess(); return; }
  if (b.hasAttribute('data-assavetape')) { const v = Number(($('#asTapeCm') || {}).value), tt = TAPE.find(t => t[0] === (as.tape || TAPE[0][0])); if (!isFinite(v) || ($('#asTapeCm').value === '')) { toast('Enter the measurement in centimetres.'); return; } const d = asData(); d.tape = (d.tape || []).filter(r => !(r.t === tt[0] && (!tt[4] || r.side === as.side))).concat([{ t: tt[0], side: tt[4] ? as.side : '', cm: Math.round(v * 10) / 10 }]); touched.add(3); buzz([12, 40, 24]); renderAssess(); toast(`${tt[1].replace(/ \(.*\)/, '')}: ${v} cm saved.`); return; }
  if (b.dataset.psfsd) { const [k, dd] = b.dataset.psfsd.split(':').map(Number), d = asData(); d.psfs = d.psfs || [['', 5], ['', 5], ['', 5]]; d.psfs[k][1] = Math.max(0, Math.min(10, d.psfs[k][1] + dd)); buzz(6); renderAssess(); return; }
  if (b.dataset.groc !== undefined) { asData().groc = Number(b.dataset.groc); buzz(10); renderAssess(); return; }
  if (b.hasAttribute('data-assensor')) { enableMotion(); return; }
  if (b.hasAttribute('data-aszero')) { if (!as.g) { toast('Hold the phone still for a moment, then tap Zero.'); return; } as.zero = [...as.g]; as.live = 0; buzz(20); renderAssess(); return; }
  if (b.hasAttribute('data-assaverom')) { saveRom(as.live); return; }
  if (b.hasAttribute('data-assavemanual')) { if($('#asManual').reportValidity())saveRom($('#asManual').valueAsNumber); return; }
  if (b.hasAttribute('data-ststart')) { as.sts = { run: true, n: 0, left: 30 }; buzz([20, 60, 20]); renderAssess(); clearInterval(as.tmr); as.tmr = setInterval(() => { as.sts.left--; const el = $('#stsLeft'); if (el) el.textContent = as.sts.left; if (as.sts.left <= 3 && as.sts.left > 0) buzz(10); if (as.sts.left <= 0) { clearInterval(as.tmr); as.sts.run = false; asData().sts = as.sts.n; touched.add(3); buzz([60, 80, 60]); renderAssess(); toast(`Time. ${as.sts.n} stands.`); } }, 1000); return; }
  if (b.hasAttribute('data-ststap')) { as.sts.n++; buzz(12); const el = $('#stsN'); if (el) el.textContent = as.sts.n; return; }
  if (b.dataset.balside) { as.bal.side = b.dataset.balside; buzz(); renderAssess(); return; }
  if (b.hasAttribute('data-balstart')) { as.bal.run = true; as.bal.t0 = performance.now(); buzz(20); renderAssess(); clearInterval(as.tmr); as.tmr = setInterval(() => { const t = (performance.now() - as.bal.t0) / 1000, el = $('#balT'); if (el) el.textContent = Math.min(30, t).toFixed(1); if (t >= 30) { $('[data-balstop]') && $('[data-balstop]').click(); } }, 100); return; }
  if (b.hasAttribute('data-balstop')) { clearInterval(as.tmr); const t = Math.min(30, (performance.now() - as.bal.t0) / 1000); as.bal.run = false; asData().bal[as.bal.side] = Math.round(t * 10) / 10; touched.add(3); buzz([30, 50, 30]); renderAssess(); return; }
  if (b.dataset.clientpain !== undefined) { f.pain = Number(b.dataset.clientpain); touched.add(Q.pain.n); buzz(Number(b.dataset.clientpain) > 6 ? [20, 40, 20] : 12); renderAssess(); return; }
  if (b.hasAttribute('data-addfindings')) { const s = suggestFindings(); f.impair = [...new Set([...f.impair, ...s])]; touched.add(3); buzz([12, 40, 24]); renderAssess(); toast('Added to “Found on examination”. Check them in the Body step.'); return; }
  if (b.hasAttribute('data-showclient')) { showClient(); return; }
  if (b.dataset.trial) { opts.trialOpen = b.dataset.trial; buzz(); renderPlan(false); return; }
  if (b.dataset.tpain) { const [id, v] = b.dataset.tpain.split(':'); opts.trials = opts.trials || {}; opts.trials[id] = { ...(opts.trials[id] || {}), pain: Number(v) }; buzz(Number(v) > 5 ? [20, 40, 20] : 8); renderPlan(false); return; }
  if (b.dataset.tfeel) { const [id, v] = b.dataset.tfeel.split(':'); opts.trials = opts.trials || {}; opts.trials[id] = { ...(opts.trials[id] || {}), feel: v }; buzz(8); renderPlan(false); return; }
  if (b.hasAttribute('data-tdone')) { opts.trialOpen = null; buzz([12, 40, 24]); renderPlan(false); return; }
  if (b.dataset.strec) { const [id, r] = b.dataset.strec.split(':'); f.tests = f.tests || {}; if (r === 'clear' || f.tests[id] === r) delete f.tests[id]; else f.tests[id] = r; touched.add(3); buzz(r === 'pos' ? [20, 40, 20] : 10); if (panelST.test) renderPanelST(); else if (route === 'handbook') renderHB(); toast(f.tests[id] ? `${stName(id)}: ${f.tests[id] === 'pos' ? 'positive' : 'negative'}, added to ${f.name || 'this client'}’s findings.` : 'Result cleared.'); return; }
  if (b.dataset.recheck) { const n = b.dataset.recheck, c = store.get()[n]; if (!c) return; f = { ...DEFAULTS, ...JSON.parse(JSON.stringify(c.f)), assess: null }; touched = new Set(c.touched || []); opts = { pinned: [], removed: [], levelShift: 0, countShift: 0, ...JSON.parse(JSON.stringify(c.opts || {})) }; caseKey = ''; review = { sig: '', by: '', on: '' }; lastVisit = { name: n, d: c.savedOn || 'last visit', f: JSON.parse(JSON.stringify(c.f)) }; as.baseline = null; buzz(); location.hash = 'assess'; toast(`Re-check for ${n}: last visit’s results appear beside today’s.`); return; }
  if (b.hasAttribute('data-ikimport') && intake.pending) { applyIntake(intake.pending); intake.pending = null; closeSheet(); buzz([12, 40, 24]); render(false); toast('Client answers added. Add their reference, mark the painful points and check every answer.'); return; }
  if (b.dataset.iknav) { if (intake.sent) { intake.sent = false; renderIntake(); return; } const d = Number(b.dataset.iknav); if (d > 0 && intake.i === IQ.length - 1) { intake.sent = true; buzz([20, 50, 30]); } else intake.i = Math.max(0, Math.min(IQ.length - 1, intake.i + d)); buzz(8); renderIntake(); window.scrollTo(0, 0); return; }
  if (b.dataset.ika !== undefined) { const id = IQ[intake.i][0]; intake.a[id] = id === 'pain' ? Number(b.dataset.ika) : b.dataset.ika; buzz(10); renderIntake(); const at = intake.i; setTimeout(() => { if (route === 'intake' && intake.i === at && intake.i < IQ.length - 1) { intake.i++; renderIntake(); } }, 380); return; }
  if (b.dataset.ikm) { const g = intake.a.goals, k = b.dataset.ikm; intake.a.goals = g.includes(k) ? g.filter(x => x !== k) : [...g, k]; buzz(8); renderIntake(); return; }
  if (b.dataset.ikf) { const g = intake.a.redflags, k = b.dataset.ikf; intake.a.redflags = g.includes(k) ? g.filter(x => x !== k) : [...g, k]; intake.a.noflags = false; buzz(12); renderIntake(); return; }
  if (b.hasAttribute('data-iknone')) { intake.a.redflags = []; intake.a.noflags = true; buzz(8); renderIntake(); return; }
  if (b.dataset.psdelta) { const [k, d] = b.dataset.psdelta.split(':').map(Number), r = intake.a.psfs[k]; r[1] = Math.max(0, Math.min(10, r[1] + d)); buzz(6); renderIntake(); return; }
  if (b.hasAttribute('data-ikuse')) { const a = { ...intake.a, psfs: intake.a.psfs.filter(([t]) => t.trim()) }; delete a.noflags; applyIntake(a); intake.a = { goals: [], redflags: [], psfs: [['', 5], ['', 5], ['', 5]] }; intake.i = 0; intake.sent = false; location.hash = 'prescribe'; setTimeout(() => { render(); toast('Intake added. Review each factor before you confirm.'); }, 60); track('intake-used'); return; }
  if (b.hasAttribute('data-startintake')) { intake.a = { goals: [], redflags: [], psfs: [['', 5], ['', 5], ['', 5]] }; intake.i = 0; intake.sent = false; }
  if (b.hasAttribute('data-repdl')) { downloadReport(); track('report'); return; }
  if (b.hasAttribute('data-repshare')) { shareReport(); return; }
  if (b.hasAttribute('data-repclear')) { as.baseline = null; buzz(); renderAssess(); return; }
  if (b.hasAttribute('data-closeclient')) { b.closest('.clientshow').remove(); document.body.classList.remove('sheeton'); return; }
  if (b.hasAttribute('data-asdone')) { location.hash = 'prescribe'; setTimeout(() => { if (step === 0) go(1); }, 30); return; }
});


/* ---------- Account: sign in with a passcode, recover with a backup key (all on this device) ---------- */
const account = () => { try { return JSON.parse(LS.get('rx-account') || 'null'); } catch { return null; } };
let lockMode = 'p';
function showAcct(step = 'create', extra = {}) {
  const d = $('#acct'), body = $('#acctBody'), ack = ackInfo() || {};
  if (step === 'create') body.innerHTML = `<img class="logo big" src="icon.svg" alt="" width="64" height="64"><h2 id="acctTitle">Create your account</h2>
    <p class="mini">Your account protects client records on this device with encryption. There is no server: your data never leaves this device unless you export it.</p>
    <form id="acctForm" autocomplete="off"><label class="ql" for="acName">Your name</label><input class="field" id="acName" maxlength="60" value="${esc(ack.name || '')}" autocomplete="name">
    <label class="ql" for="acClinic">Clinic</label><input class="field" id="acClinic" maxlength="60" placeholder="MotionPlus Physio, Shivamogga">
    <label class="ql" for="acPin1">Passcode<small>At least 8 characters</small></label><input class="field" id="acPin1" type="password" autocomplete="new-password" maxlength="64">
    <label class="ql" for="acPin2">Repeat passcode</label><input class="field" id="acPin2" type="password" autocomplete="new-password" maxlength="64">
    <p class="lockmsg" id="acMsg" role="alert"></p><button class="btn go" type="submit">Create account</button></form>
    <label class="btn linkbtn"><input type="file" id="acRestore" accept=".epx,application/json" hidden>New phone? Restore from a backup file</label>
    ${extra.later === false ? '' : '<button class="btn linkbtn" type="button" id="acLater">Set up later</button>'}`;
  if (step === 'key') body.innerHTML = `<h2 id="acctTitle">Save your backup key</h2>
    <p class="mini">If you forget your passcode or change phones, this key is the only way back into your records. Nobody else has a copy, not even MotionPlus.</p>
    <div class="bkey" aria-label="Backup key">${esc(extra.key)}</div>
    <div class="row"><button class="btn" type="button" id="bkCopy">Copy</button><button class="btn" type="button" id="bkDown">Download as a file</button></div>
    <label class="tick"><input type="checkbox" id="bkSaved"> I have saved my backup key somewhere safe, away from this phone</label>
    <button class="btn go" type="button" id="bkDone" disabled>Continue</button>`;
  d.hidden = false; document.body.classList.add('locked'); d.dataset.key = extra.key || '';
}
function hideAcct() { $('#acct').hidden = true; if ($('#ack').hidden && $('#lock').hidden) document.body.classList.remove('locked'); }
document.addEventListener('submit', async e => {
  if (e.target.id !== 'acctForm') return; e.preventDefault();
  const name = $('#acName').value.trim(), clinic = $('#acClinic').value.trim(), p1 = $('#acPin1').value, p2 = $('#acPin2').value, m = $('#acMsg');
  if (name.length < 3) { m.textContent = 'Enter your name.'; return; }
  if (p1.length < 8) { m.textContent = 'Use at least 8 characters for the passcode.'; return; }
  if (p1 !== p2) { m.textContent = 'The passcodes do not match.'; return; }
  if (!window.crypto?.subtle) { m.textContent = 'This browser cannot encrypt. Use a current browser over HTTPS.'; return; }
  m.textContent = 'Creating your secure account…';
  try {
    if (!Vault.enabled()) Vault.readPlain();
    const key = await Vault.create(p1); LS.set('rx-account', JSON.stringify({ name, clinic, since: todayKey() })); LS.del('rx-acct-later');
    armAutoLock(); buzz([12, 40, 24]); track('account'); showAcct('key', { key });
  } catch (err) { m.textContent = err.message; }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'bkSaved') { $('#bkDone').disabled = !e.target.checked; }
  if (e.target.id === 'acRestore' && e.target.files[0]) {
    try { const v = JSON.parse(await e.target.files[0].text()); if (v.app !== 'exercise-prescriptor' || v.v !== 2) throw new Error();
      LS.set('rx-vault', JSON.stringify(v.vault)); if (v.account) LS.set('rx-account', JSON.stringify(v.account)); Vault.locked = true; Vault.db = { clients: {}, mylib: [], favs: [], templates: [] };
      hideAcct(); showLock('Backup loaded. Sign in with the passcode from your old phone, or use the backup key.'); buzz([12, 40, 24]);
    } catch { toast('That file is not an Exercise Prescriptor account backup.'); }
  }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'acLater') { LS.set('rx-acct-later', todayKey()); hideAcct(); toast('You can create your account any time from Security. Saving clients needs an account.'); return; }
  if (b.id === 'bkCopy') { copy($('#acct').dataset.key, 'Backup key copied. Store it somewhere safe.'); return; }
  if (b.id === 'bkDown') { const k = $('#acct').dataset.key, ac = account() || {}, blob = new Blob([`Exercise Prescriptor backup key\n\nName: ${ac.name || ''}\nCreated: ${todayKey()}\n\n${k}\n\nKeep this file away from your phone. With it, anyone holding your backup file can open your client records.\n`], { type: 'text/plain' }), x = document.createElement('a'); x.href = URL.createObjectURL(blob); x.download = 'exercise-prescriptor-backup-key.txt'; document.body.append(x); x.click(); x.remove(); return; }
  if (b.id === 'bkDone') { $('#acct').dataset.key = ''; hideAcct(); const ac = account(); toast(`Welcome, ${ac ? ac.name : ''}. Your account is ready.`); if (route === 'security') { renderVault(); renderBackup(); } return; }
  if (b.id === 'useBk') { lockMode = lockMode === 'p' ? 'b' : 'p'; $('#lockLabel').textContent = lockMode === 'b' ? 'Backup key' : 'Passcode'; $('#lockPin').type = lockMode === 'b' ? 'text' : 'password'; $('#lockPin').placeholder = lockMode === 'b' ? 'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX' : ''; b.textContent = lockMode === 'b' ? 'Use my passcode instead' : 'Forgot passcode? Use your backup key'; $('#lockPin').value = ''; $('#lockPin').focus(); return; }
  if (b.id === 'acNewKey') { try { const k = await Vault.rekeyBackup(); showAcct('key', { key: k }); } catch (err) { toast(err.message); } return; }
  if (b.id === 'acChangePin') { const p = $('#acNewPin').value; if (p.length < 8) { toast('Use at least 8 characters.'); return; } try { await Vault.changePin(p); $('#acNewPin').value = ''; buzz([12, 40, 24]); toast('Passcode changed.'); } catch (err) { toast(err.message); } return; }
  if (b.id === 'acCreate') { showAcct('create', { later: false }); return; }
  if (b.id === 'acUpgrade') { const p = $('#acUpPin').value; if (p.length < 8) { toast('Enter your passcode (8 characters or more).'); return; } try { const k = await Vault.upgradeV1(p); if (!LS.get('rx-account')) LS.set('rx-account', JSON.stringify({ name: (ackInfo() || {}).name || '', clinic: '', since: todayKey() })); if (k) showAcct('key', { key: k }); } catch (err) { toast(err.message); } return; }
});
async function openBlob(v, secret) {
  for (const which of ['b', 'p']) { try { const raw = await Vault.unwrap(v[which], which === 'b' ? Vault.normKey(secret) : secret); const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, key, unb64(v.ct)))); } catch {} }
  throw new Error();
}

/* ---------- Client-facing languages (client app link and pre-visit questions) ---------- */
const LANGS = [['en', 'English'], ['kn', 'ಕನ್ನಡ'], ['hi', 'हिन्दी'], ['te', 'తెలుగు'], ['ta', 'தமிழ்'], ['ml', 'മലയാളം']];
let clang = LS.get('rx-clang') || 'en';
const TR = window.EP_LANG || {};
const T = s => (clang !== 'en' && TR[clang] && TR[clang][s]) || s;
const langPicker = () => `<select class="field langsel" id="langSel" aria-label="Language">${LANGS.map(([k, n]) => `<option value="${k}" ${clang === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;

/* ---------- Before the visit: the client answers their own questions ---------- */
const IQ = [
  ['pain', 'How much pain do you have right now?', 'scale'],
  ['region', 'Where is the main problem?', 'one', [['neck', 'Neck'], ['shoulder', 'Shoulder'], ['elbowhand', 'Elbow, wrist or hand'], ['back', 'Back or spine'], ['hip', 'Hip or groin'], ['knee', 'Knee'], ['ankle', 'Ankle or foot']]],
  ['irrit', 'How easily does it flare up?', 'one', [['low', 'Rarely, and it settles quickly'], ['moderate', 'Sometimes, it settles within a day'], ['high', 'Easily, and it takes days to settle']]],
  ['goals', 'What do you want to get back to?', 'many', null],
  ['goalCustom', 'Your goal in your own words', 'text', 'For example: walk to the temple without stopping'],
  ['psfs', 'Three activities you find hard because of this problem', 'psfs'],
  ['motivation', 'How keen are you to do exercises at home?', 'one', [['low', 'Not very'], ['medium', 'Fairly keen'], ['high', 'Very keen']]],
  ['beliefs', 'Do you think exercise will help?', 'one', [['confident', 'Yes'], ['unsure', 'Not sure'], ['fearful', 'I worry it may make it worse']]],
  ['emotion', 'How have you been feeling about it?', 'one', [['calm', 'Settled'], ['anxious', 'Worried'], ['low', 'Low'], ['frustrated', 'Frustrated']]],
  ['expect', 'How quickly do you expect to get better?', 'one', [['realistic', 'In a few weeks, step by step'], ['quick', 'Very quickly'], ['pessimistic', 'I doubt it will get better']]],
  ['timeMin', 'How much time can you give each day?', 'one', [['10', '10 minutes'], ['20', '20 minutes'], ['30', '30 minutes'], ['45', '45 minutes or more']]],
  ['activity', 'How active are you now?', 'one', [['sedentary', 'Mostly sitting'], ['occasional', 'Sometimes active'], ['regular', 'Regularly active'], ['athlete', 'I train for sport']]],
  ['social', 'Who is with you at home?', 'one', [['alone', 'I live alone'], ['family', 'Family who can help'], ['group', 'I enjoy exercising with others']]],
  ['setting', 'Where would you like to exercise?', 'one', [['home', 'At home'], ['gym', 'Gym'], ['clinic', 'At the clinic'], ['group', 'In a group class']]],
  ['redflags', 'Do any of these apply to you now?', 'flags', [['cauda', 'Numbness around the groin, or new problems with bladder or bowel'], ['night', 'Severe pain at night that does not ease in any position'], ['weight', 'Losing weight without trying'], ['cancer', 'History of cancer'], ['fever', 'Fever or feeling unwell'], ['dvt', 'Calf swelling, warm and red'], ['chest', 'Chest pain or breathlessness on effort'], ['trauma', 'A recent bad fall or accident']]],
];
const intake = { a: { goals: [], redflags: [], psfs: [['', 5], ['', 5], ['', 5]] }, i: 0, sent: false };
function renderIntake() {
  const host = $('#intakePage'), a = intake.a;
  if (intake.sent) { const fl = (a.redflags || []).length; host.innerHTML = `<div class="glass ikdone"><div class="ring2 big" aria-hidden="true">✓</div><h1>Intake done</h1><p class="lead">The answers will fill this client’s plan. Check each factor as you go.</p>${fl ? '<div class="flag" role="alert">Possible red flags were ticked. Screen these before any exercise.</div>' : ''}<div class="row center"><button class="btn go" type="button" data-ikuse>Use these answers</button><button class="btn" type="button" data-iknav="-1">Back to the questions</button></div></div>`; return; }
  const [id, q, type, opts] = IQ[intake.i], n = IQ.length;
  let body = '';
  if (type === 'scale') body = `<div class="painscale">${Array.from({ length: 11 }, (_, k) => `<button type="button" class="pb p${k}" data-ika="${k}" aria-pressed="${a.pain === k}">${k}</button>`).join('')}</div><div class="painends"><span>${T('No pain')}</span><span>${T('Worst pain')}</span></div>`;
  else if (type === 'one') body = `<div class="ikopts">${opts.map(([k, l]) => `<button type="button" data-ika="${k}" aria-pressed="${a[id] === k}">${T(l)}</button>`).join('')}</div>`;
  else if (type === 'many') body = `<div class="ikopts">${Q.goals.o.map(([k, l]) => `<button type="button" data-ikm="${k}" aria-pressed="${a.goals.includes(k)}">${T(l)}</button>`).join('')}</div>`;
  else if (type === 'flags') body = `<div class="ikopts">${opts.map(([k, l]) => `<button type="button" class="flagopt" data-ikf="${k}" aria-pressed="${a.redflags.includes(k)}">${T(l)}</button>`).join('')}<button type="button" data-iknone aria-pressed="${a.noflags === true}">${T('None of these')}</button></div>${a.redflags.length ? `<p class="ikwarn">${T('Please contact your physiotherapist before you start any exercise.')}</p>` : ''}`;
  else if (type === 'text') body = `<textarea class="field" id="ikText" rows="3" maxlength="140" placeholder="${esc(T(opts))}">${esc(a.goalCustom || '')}</textarea>`;
  else if (type === 'psfs') body = `<p class="mini">${T('Write each activity, then rate how well you can do it now: 0 = cannot do it, 10 = as well as before the problem.')}</p>${a.psfs.map(([t, s], k) => `<div class="psrow"><input class="field" data-psname="${k}" maxlength="50" value="${esc(t)}" placeholder="${esc(T(['Climbing stairs', 'Sitting for an hour', 'Carrying shopping'][k]))}"><div class="psnum"><button type="button" data-psdelta="${k}:-1" aria-label="Less">−</button><b>${s}</b><button type="button" data-psdelta="${k}:1" aria-label="More">+</button></div></div>`).join('')}`;
  host.innerHTML = `<div class="ikhead"><div><b>Intake with your client</b><span>Language for the questions</span></div>${langPicker()}</div>
    <div class="fdots" aria-hidden="true">${IQ.map((_, k) => `<i class="${k < intake.i ? 'done' : k === intake.i ? 'now' : ''}"></i>`).join('')}</div>
    <section class="glass ikcard"><p class="chapter">${T('Question')} ${intake.i + 1} / ${n}</p><h1>${T(q)}</h1>${body}
      <div class="fnav"><button type="button" class="btn" data-iknav="-1" ${intake.i ? '' : 'disabled'}>${T('Back')}</button><button type="button" class="btn go" data-iknav="1">${intake.i === n - 1 ? T('Finish') : T('Next')}</button></div></section>
    <p class="mini center">Read each question to your client, or hand them your phone. Skip any question they prefer not to answer. <a href="#prescribe">Leave intake</a></p>`;
}
function importIntake(code) {
  let r; try { r = JSON.parse(unb64u(code)); } catch { toast('This link is incomplete. Ask the client to send it again.'); return; }
  const a = r.a || {}, rows = [];
  const lab = (id, v) => { const q = Q[id]; if (!q || !q.o) return String(v); return (q.o.find(o => o[0] === String(v)) || [, v])[1]; };
  Object.entries(a).forEach(([k, v]) => { if (k === 'psfs') v.forEach(([t, s]) => rows.push(['Hard activity', `${t}: ${s}/10`])); else if (k === 'goals' || k === 'redflags') { if (v.length) rows.push([Q[k].label, v.map(x => lab(k, x)).join(', ')]); } else if (k === 'region') rows.push(['Main area', REGION_NAME[v] || v]); else if (k === 'goalCustom') { if (v) rows.push(['Goal in their words', v]); } else if (Q[k]) rows.push([Q[k].label, k === 'pain' ? v + '/10' : lab(k, v)]); });
  openSheet(`${grab}<h2 id="sheetTitle">Answers from your client</h2><p class="mini">Sent on ${esc(r.on || '')}. Review them, then use them as the starting point for this assessment.</p>
    ${(a.redflags || []).length ? '<div class="flag" role="alert">The client ticked possible red flags. Screen these before any exercise.</div>' : ''}
    <ul class="summary">${rows.map(([l, v]) => `<li><span>${esc(l)}</span><b>${esc(v)}</b></li>`).join('')}</ul>
    <div class="row"><button class="btn go" type="button" data-ikimport>Use these answers</button><button class="btn" type="button" data-closesheet>Not now</button></div>`);
  intake.pending = a;
}
function applyIntake(a) {
  const keep = { name: f.name, consent: f.consent };
  f = { ...DEFAULTS, ...f, ...keep };
  ['pain', 'irrit', 'motivation', 'beliefs', 'emotion', 'expect', 'timeMin', 'activity', 'social', 'setting', 'goalCustom'].forEach(k => { if (a[k] !== undefined && a[k] !== '') { f[k] = k === 'pain' ? Number(a[k]) : a[k]; if (Q[k]) touched.add(Q[k].n); } });
  if (a.goals && a.goals.length) { f.goals = a.goals; touched.add(12); }
  if (a.redflags && a.redflags.length) { f.redflags = a.redflags; touched.add(1); }
  if (a.region && a.region !== f.region) { f.region = a.region; f.spots = []; touched.add(1); }
  if (a.psfs && a.psfs.length) { const ps = a.psfs.map(([t, s]) => [t, Number(s)]); while (ps.length < 3) ps.push(['', 5]); asData().psfs = ps.slice(0, 3); }
  caseKey = ''; review = { sig: '', by: '', on: '' };
}

/* ---------- 2–3 month protocol timeline ---------- */
function protocolPhases(p) {
  const c = f.condition, tendon = c === 'tendon' || c === 'pfp' || c === 'plantar' || c === 'sapain', slow = ['postop', 'fracture', 'acl'].includes(c);
  const W = slow ? [[1, 4], [5, 8], [9, 12]] : [[1, 2], [3, 6], [7, 12]];
  const ph = [
    { name: 'Settle and protect', weeks: W[0], goal: tendon ? 'Calm the sensitive tissue with steady holds and keep moving.' : 'Reduce pain, keep the range and start gentle activation.', focus: tendon ? 'Isometric holds, pain-free range, walking' : 'Range of motion, activation, light walking', next: 'Pain during exercise 3/10 or less and settled by the next morning; daily tasks easier.' },
    { name: 'Build strength', weeks: W[1], goal: 'Build strength and control so daily tasks use less of the client’s capacity.', focus: tendon ? 'Slow heavy strength, controlled lowering' : 'Progressive strength, balance and control', next: 'Strength close to the other side, good control, PSFS up by 2 points or more.' },
    { name: 'Load and return', weeks: W[2], goal: 'Return to full activity, work or sport with confidence.', focus: f.goals.includes('sport') ? 'Power, speed, sport-specific drills' : 'Function, endurance and the client’s own goal tasks', next: 'Goal achieved; move to a self-managed maintenance plan.' },
  ];
  const cur = Math.max(0, Math.min(2, p.level - 1));
  return { ph, cur, reviewEvery: p.review };
}
function protocolHTML(p) {
  const { ph, cur, reviewEvery } = protocolPhases(p);
  return `<section class="glass protocol"><div class="prhead"><h4>2–3 month protocol</h4><span class="mini">Review every ${esc(reviewEvery)} · you confirm each phase change</span></div>
    <div class="prline">${ph.map((x, i) => `<div class="prph ${i < cur ? 'past' : i === cur ? 'now' : ''}"><span class="prw">Weeks ${x.weeks[0]}–${x.weeks[1]}</span><b>${i + 1}. ${esc(x.name)}</b>${i === cur ? '<em>Starting here</em>' : ''}<p>${esc(x.goal)}</p><p class="prf"><span>Focus</span>${esc(x.focus)}</p><p class="prn"><span>Move on when</span>${esc(x.next)}</p></div>`).join('')}</div></section>`;
}

/* ---------- Clinical review: expert content validation (Content Validity Index) ---------- */
const CONTENT_VERSION = '2.0 (December 2026)';
const REVIEW_STATUS = { reviewed: false, panel: [], date: '' };  /* update after the expert panel signs off */
const RV = { sec: 'tests', q: '' };
function rvItems(sec) {
  if (sec === 'tests') return (window.SPECIAL_TESTS || []).map(t => [`st:${t[0]}`, t[1], `${t[4]}. Steps: ${t[6].join(' ')} Positive: ${t[7]} Suggests: ${t[8]} (${t[3]})`]);
  if (sec === 'ex') return LIB.map(e => [`ex:${e.id}`, e.name, `${e.cue} · regions: ${(e.r || []).map(r => REGION_NAME[r] || r).join(', ')} · level ${e.lvl}`]);
  if (sec === 'guide') return Object.entries(Rx.GUIDE || {}).map(([k, v]) => [`gd:${k}`, COND_NAME[k] || k, v]);
  if (sec === 'rules') return (Rx.RULES || []).map((t, i) => [`rl:${i}`, `Avoid rule ${i + 1}`, t]);
  if (sec === 'measure') return [...ROM_MV.map(m => [`rom:${m[0]}`, m[1], `Typical about ${m[2]}°. ${m[3]}`]), ...TAPE.map(t => [`tape:${t[0]}`, t[1], `${t[2].join(' ')} ${t[3]}`]), ['oc:psfs', 'PSFS', 'Meaningful change: about 2 points in the average.'], ['oc:groc', 'GROC', '+3 or more commonly taken as an important improvement.']];
  if (sec === 'bio') return Object.entries((window.EPReport && window.EPReport.bio) || {}).map(([k, b]) => [`bio:${k}`, `How your ${b.area} works`, `${b.lever.cls}: ${b.lever.note} | ${b.b.title}: ${b.b.text} | ${b.c.title}: ${b.c.text}`]);
  if (sec === 'lang') return LANGS.filter(l => l[0] !== 'en').map(([k, n]) => [`lang:${k}`, `${n} translation`, 'Check the client app and pre-visit questions in this language with a native speaker.']);
  return [];
}
const RV_SECS = [['tests', 'Special tests'], ['ex', 'Exercises'], ['guide', 'Condition guidance'], ['rules', 'Avoid rules'], ['measure', 'Measures and norms'], ['bio', 'Biomechanics pages'], ['lang', 'Translations']];
const RATE = [[4, 'Correct and relevant'], [3, 'Minor change'], [2, 'Major change'], [1, 'Incorrect or not relevant']];
const rvMine = () => { try { return JSON.parse(LS.get('rx-review') || '{}'); } catch { return {}; } };
const rvPanel = () => { try { return JSON.parse(LS.get('rx-review-panel') || '[]'); } catch { return []; } };
async function renderReview() {
  const host = $('#reviewPage'); await Promise.all([loadST().catch(() => {}), loadReport().catch(() => {})]);
  const mine = rvMine(), panel = rvPanel(), items = rvItems(RV.sec), t = RV.q.trim().toLowerCase();
  const done = Object.keys(mine.r || {}).length, total = RV_SECS.reduce((a, [k]) => a + rvItems(k).length, 0);
  /* CVI from imported reviewer files plus this reviewer */
  const raters = [...panel, ...(mine.name && Object.keys(mine.r || {}).length && !panel.some(r => r.name === mine.name) ? [mine] : [])];
  const icvi = id => { const rs = raters.map(r => (r.r || {})[id]).filter(Boolean).map(x => x.s); return rs.length ? rs.filter(s => s >= 3).length / rs.length : null; };
  const all = RV_SECS.flatMap(([k]) => rvItems(k).map(x => x[0])), vals = all.map(icvi).filter(v => v != null), scvi = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null, low = all.filter(id => { const v = icvi(id); return v != null && v < 0.78; }).length;
  const shown = items.filter(([, n, d]) => !t || (n + ' ' + d).toLowerCase().includes(t));
  host.innerHTML = `<h1>Clinical review</h1><p class="lead">Content version ${CONTENT_VERSION}. ${REVIEW_STATUS.reviewed ? `Reviewed by ${esc(REVIEW_STATUS.panel.join(', '))} on ${esc(REVIEW_STATUS.date)}.` : 'Expert review in progress: the clinical content has not yet been signed off by a review panel.'}</p>
    <div class="stats"><div><b>${done}/${total}</b><span>items you rated</span></div><div><b>${raters.length}</b><span>reviewers</span></div><div><b>${scvi != null ? scvi.toFixed(2) : '–'}</b><span>S-CVI/Ave (target ≥ 0.90)</span></div></div>
    ${low ? `<p class="flag">${low} item${low > 1 ? 's' : ''} below I-CVI 0.78: revise before release.</p>` : ''}
    <details class="glass rvplan"><summary>How to validate Exercise Prescriptor (step by step)</summary>
      <ol>
        <li><b>Form an expert panel</b> of at least 6 physiotherapists: include senior clinicians, an academic and specialists for musculoskeletal and sports. Record each member’s qualifications and years of experience.</li>
        <li><b>Content validity:</b> each expert rates every item here from 1 to 4 and exports their file. Import all files on one device. Keep items with I-CVI ≥ 0.78 and aim for S-CVI/Ave ≥ 0.90; revise the rest and repeat (a modified Delphi round).</li>
        <li><b>Measurement agreement:</b> compare phone estimates and tape tests with a universal goniometer on 30 or more people, measured by two physios. Report ICC (≥ 0.75 is good) and Bland–Altman limits of agreement.</li>
        <li><b>Usability:</b> ask 15–20 physios to use the app with real cases and complete the System Usability Scale (SUS; above 68 is acceptable, above 80 is excellent). Time each assessment.</li>
        <li><b>Pilot with clients:</b> with ethics committee approval and written consent, follow 30–50 clients for 8–12 weeks, recording PSFS, pain and adherence. Register the study on CTRI (Clinical Trials Registry of India) before starting.</li>
        <li><b>Translations:</b> forward-translate, back-translate and check each language with native-speaking physios and clients.</li>
        <li><b>Sign off:</b> record the panel, date and version here (REVIEW_STATUS), and publish a short validation summary on the References page. Re-review whenever content changes.</li>
      </ol></details>
    <div class="glass rvwho"><div class="grid2"><div class="q"><label class="ql" for="rvName">Reviewer name</label><input class="field" id="rvName" value="${esc(mine.name || '')}" placeholder="Dr A. Physio"></div>
      <div class="q"><label class="ql" for="rvQual">Qualification and experience</label><input class="field" id="rvQual" value="${esc(mine.qual || '')}" placeholder="MPT (Ortho), 12 years"></div></div>
      <div class="row"><button class="btn go" type="button" data-rvexport ${done ? '' : 'disabled'}>Export my ratings</button><label class="btn"><input type="file" id="rvImport" accept=".json,application/json" multiple hidden>Import reviewers’ files</label>${panel.length ? `<button class="btn" type="button" data-rvclear>Clear ${panel.length} imported</button><button class="btn" type="button" data-rvcsv>Download CVI table (CSV)</button>` : ''}</div></div>
    <div class="opts rvsecs" role="tablist">${RV_SECS.map(([k, n]) => `<button type="button" data-rvsec="${k}" aria-pressed="${RV.sec === k}">${n} <span>${rvItems(k).filter(x => (mine.r || {})[x[0]]).length}/${rvItems(k).length}</span></button>`).join('')}</div>
    <input class="field rvsearch" id="rvQ" type="search" placeholder="Search items" value="${esc(RV.q)}">
    <ul class="rvlist">${shown.slice(0, 80).map(([id, n, d]) => { const r = (mine.r || {})[id], v = icvi(id); return `<li class="glass"><div class="rvtop"><b>${esc(n)}</b>${v != null ? `<span class="cvi ${v < 0.78 ? 'low' : ''}">I-CVI ${v.toFixed(2)}</span>` : ''}</div><p>${esc(d)}</p>
      <div class="opts rvrate">${RATE.map(([s, l]) => `<button type="button" data-rv="${id}:${s}" aria-pressed="${r && r.s === s}" title="${l}">${s} <small>${l}</small></button>`).join('')}</div>
      ${r && r.s <= 3 ? `<input class="field rvnote" data-rvnote="${id}" value="${esc(r.c || '')}" placeholder="What should change?">` : ''}</li>`; }).join('')}</ul>
    ${shown.length > 80 ? `<p class="mini">Showing 80 of ${shown.length}. Search to narrow down.</p>` : ''}`;
}
function rvSave(m) { LS.set('rx-review', JSON.stringify(m)); }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.rvsec) { RV.sec = b.dataset.rvsec; buzz(); renderReview(); return; }
  if (b.dataset.rv) { const i = b.dataset.rv.lastIndexOf(':'), id = b.dataset.rv.slice(0, i), s = Number(b.dataset.rv.slice(i + 1)), m = rvMine(); m.r = m.r || {}; m.r[id] = { ...(m.r[id] || {}), s, on: todayKey() }; rvSave(m); buzz(8); renderReview(); return; }
  if (b.hasAttribute('data-rvexport')) { const m = rvMine(); if (!m.name) { toast('Add your name first.'); return; } const blob = new Blob([JSON.stringify({ app: 'exercise-prescriptor-review', version: CONTENT_VERSION, ...m }, null, 1)], { type: 'application/json' }), x = document.createElement('a'); x.href = URL.createObjectURL(blob); x.download = `review-${m.name.replace(/[^A-Za-z0-9]+/g, '-')}-${todayKey()}.json`; document.body.append(x); x.click(); x.remove(); toast('Ratings exported. Send the file to the review lead.'); return; }
  if (b.hasAttribute('data-rvclear')) { LS.del('rx-review-panel'); renderReview(); return; }
  if (b.hasAttribute('data-rvcsv')) { const raters = rvPanel(), rows = [['section', 'item', ...raters.map(r => r.name), 'I-CVI']]; RV_SECS.forEach(([k, n]) => rvItems(k).forEach(([id, nm]) => { const s = raters.map(r => ((r.r || {})[id] || {}).s || ''); const got = s.filter(Boolean); rows.push([n, nm, ...s, got.length ? (got.filter(v => v >= 3).length / got.length).toFixed(2) : ''].map(c => `"${String(c).replace(/"/g, '""')}"`)); })); const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }), x = document.createElement('a'); x.href = URL.createObjectURL(blob); x.download = `cvi-table-${todayKey()}.csv`; document.body.append(x); x.click(); x.remove(); return; }
});
document.addEventListener('input', e => {
  if (e.target.id === 'rvName' || e.target.id === 'rvQual') { const m = rvMine(); m[e.target.id === 'rvName' ? 'name' : 'qual'] = e.target.value; rvSave(m); }
  if (e.target.dataset && e.target.dataset.rvnote) { const m = rvMine(), id = e.target.dataset.rvnote; m.r[id] = { ...(m.r[id] || {}), c: e.target.value }; rvSave(m); }
  if (e.target.id === 'rvQ') { RV.q = e.target.value; clearTimeout(window._rvq); window._rvq = setTimeout(() => renderReview().then(() => { const i = $('#rvQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }), 200); }
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'rvImport') return; const list = rvPanel(); let n = 0;
  for (const fl of e.target.files) { try { const d = JSON.parse(await fl.text()); if (d.app !== 'exercise-prescriptor-review' || !d.name) continue; const i = list.findIndex(r => r.name === d.name); if (i >= 0) list[i] = d; else list.push(d); n++; } catch {} }
  LS.set('rx-review-panel', JSON.stringify(list)); toast(`${n} reviewer file${n === 1 ? '' : 's'} imported.`); renderReview();
});

/* ---------- Usage measurement: opt-in, anonymous, no cookies, no client data ----------
   Off until METRICS.endpoint is set (a GoatCounter-style count URL such as https://<code>.goatcounter.com/count)
   and that host is added to img-src in the Content-Security-Policy. Physio app only; client views never send anything. */
const METRICS = { endpoint: '', version: 1 };
const metricsOn = () => !!METRICS.endpoint && LS.get('rx-metrics') === 'yes' && route !== 'home' && route !== 'intake';
(function campaignSource() { try { const q = new URLSearchParams(location.search), src = (q.get('src') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24); if (src && !LS.get('rx-src')) LS.set('rx-src', src); } catch {} })();
function track(event) {
  if (!metricsOn()) return;
  const p = '/' + String(event).replace(/[^a-z0-9/_-]/gi, '').slice(0, 48), src = LS.get('rx-src') || 'direct';
  const img = new Image(); img.referrerPolicy = 'no-referrer';
  img.src = `${METRICS.endpoint}?p=${encodeURIComponent(p)}&t=${encodeURIComponent('v' + METRICS.version)}&r=${encodeURIComponent(src)}&rnd=${Math.random().toString(36).slice(2, 8)}`;
}
function metricsBanner() {
  if (!METRICS.endpoint || LS.get('rx-metrics') || route === 'home' || route === 'intake') return;
  const el = document.createElement('div'); el.className = 'metricsbar glass'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Usage measurement');
  el.innerHTML = `<p><b>Help improve Exercise Prescriptor?</b> Share anonymous usage counts, such as how many plans are made. No client data, no names, no cookies. You can change this any time in Privacy.</p><div class="row"><button class="btn go small" type="button" data-metrics="yes">Allow</button><button class="btn small" type="button" data-metrics="no">No thanks</button></div>`;
  document.body.append(el);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !b.dataset.metrics) return;
  LS.set('rx-metrics', b.dataset.metrics); LS.set('rx-metrics-on', todayKey()); const c = b.closest('.metricsbar'); if (c) c.remove();
  if (b.dataset.metrics === 'yes') { track('consent'); toast('Thank you. Only anonymous counts are shared.'); } else toast('Nothing will be shared.');
  const pv = $('#metricsPref'); if (pv) renderMetricsPref();
});
function renderMetricsPref() {
  const host = $('#metricsPref'); if (!host) return; const v = LS.get('rx-metrics');
  host.innerHTML = `<h2>Usage measurement</h2>
    <p>${METRICS.endpoint ? 'Exercise Prescriptor can count, anonymously, how it is used: pages opened, plans made, reports downloaded and which campaign link brought you here. It never sends client information, names, device identifiers or cookies, and client views never send anything.' : 'Usage measurement is switched off in this version: nothing about your use is sent anywhere.'}</p>
    ${METRICS.endpoint ? `<p class="mini">Legal basis: your consent, asked once and recorded on this device${LS.get('rx-metrics-on') ? ' on ' + esc(LS.get('rx-metrics-on')) : ''}. You can withdraw it at any time; withdrawing is as easy as giving it.</p>
    <div class="opts">${[['yes', 'Share anonymous counts'], ['no', 'Do not share']].map(([k, l]) => `<button type="button" data-metrics="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>` : ''}`;
}


/* ---------- Today's session: the physio treats in the client's home; the app tracks and suggests ----------
   Start: send the prescription. During: sets done, effort and pain for each exercise, with a rest timer.
   End: the engine suggests progress / keep / ease for each exercise at the next visit (pain-monitoring model:
   pain during exercise up to 5/10 is acceptable if it settles by the next morning). The physio decides. */
const sess = { n: '', p: null, sets: {}, eff: {}, pd: {}, notes: {}, next: {}, pain: '', note: '', sentStart: false, last: null };
const EFF = [['easy', 'Easy', 'Could do many more'], ['right', 'Just right', '2–3 reps left'], ['hard', 'Hard', 'Struggled at the end']];
const NEXT = { progress: ['Progress', 'Add 2–3 reps or 1 set, or about 5–10% more load. Move to the harder version if form stays clean.', 'step it up a little'], keep: ['Keep', 'Same dose. Aim for cleaner form and slower lowering.', 'keep the same'], ease: ['Ease', 'Drop 1 set or reduce range or load. Check pain the next morning.', 'make it a little easier'] };
function savedPlan(c) { return Rx.buildPlan({ ...c.f, timeMin: Number(c.f.timeMin), visits: (c.f.visitDays || []).length }, allLib(), { pinned: [], removed: [], levelShift: 0, countShift: 0, ...(c.opts || {}) }); }
const sessDone = i => (sess.sets[i] || 0) > 0;
function suggest(i) {
  const e = sess.p.exercises[i], target = setsOf(e.dose), done = sess.sets[i] || 0, eff = sess.eff[i], pd = sess.pd[i];
  if (!done && pd === undefined && !eff) return null;
  if ((pd !== undefined && pd !== '' && Number(pd) > 5) || (done && done < Math.ceil(target / 2))) return 'ease';
  if (!eff) return null;
  if (eff === 'hard' || (pd !== undefined && pd !== '' && Number(pd) >= 4)) return 'keep';
  if (eff === 'easy' && done >= target && (pd === undefined || pd === '' || Number(pd) <= 3)) return 'progress';
  return 'keep';
}
const why = k => ({ progress: 'All sets done, felt easy, pain low.', keep: 'Right level of challenge for now.', ease: 'Pain above 5/10 or fewer than half the sets done.' })[k] || '';
function openSession(n) {
  const c = store.get()[n]; if (!c) return;
  if (!c.confirmedBy) { toast('Confirm this client’s plan first: open the plan, review it and confirm.'); return; }
  const today = todayKey(), list = c.sessions || [], prev = list.find(x => x.d === today), before = list.filter(x => x.d !== today).slice(-1)[0] || null;
  Object.assign(sess, { n, p: savedPlan(c), sets: {}, eff: {}, pd: {}, notes: {}, next: {}, pain: '', note: '', sentStart: false, last: before });
  if (prev) {
    Object.assign(sess.sets, prev.sets || {}); (prev.done || []).forEach(k => { if (!sess.sets[k]) sess.sets[k] = 1; });
    Object.assign(sess.eff, prev.eff || {}); Object.assign(sess.pd, prev.pd || {}); Object.assign(sess.notes, prev.notes || {}); Object.assign(sess.next, prev.next || {});
    sess.pain = prev.pain ?? ''; sess.note = prev.note || '';
  }
  drawSession();
}
function sxCard(i) {
  const e = sess.p.exercises[i], target = setsOf(e.dose), done = sess.sets[i] || 0, sug = suggest(i), pick = sess.next[i] || sug, lastNext = sess.last && sess.last.next && sess.last.next[i];
  return `<li class="sx ${done ? 'on' : ''}" data-sx="${i}">
    <div class="sxtop"><div class="sxname"><b>${esc(e.name)}</b><small>${esc(e.dose)}</small>${lastNext ? `<span class="sxlast">Last visit: ${NEXT[lastNext][0].toLowerCase()}</span>` : ''}</div>
      <div class="sxsets" role="group" aria-label="Sets done for ${esc(e.name)}"><button type="button" class="sxb" data-sxset="${i}:-1" aria-label="One set fewer">−</button><span><span class="sxn"><b>${done}</b>/${target}</span><small>sets</small></span><button type="button" class="sxb" data-sxset="${i}:1" aria-label="One more set">+</button></div></div>
    <div class="sxeff" role="group" aria-label="Effort">${EFF.map(([k, l, t]) => `<button type="button" data-sxeff="${i}:${k}" aria-pressed="${sess.eff[i] === k}" title="${t}">${l}</button>`).join('')}</div>
    <div class="sxrow"><label class="sxpain">Pain during<select data-sxpd="${i}" aria-label="Pain during ${esc(e.name)}"><option value="">–</option>${Array.from({ length: 11 }, (_, k) => `<option value="${k}" ${String(sess.pd[i] ?? '') === String(k) ? 'selected' : ''}>${k}/10</option>`).join('')}</select></label>
      <button type="button" class="sxrest" data-sxrest="${i}">Rest 60 s</button></div>
    <input class="field sessnote" type="text" maxlength="120" data-sessnote="${i}" value="${esc(sess.notes[i] || '')}" placeholder="${i ? 'Note (optional)' : 'Note, e.g. knee wobbles on the last reps'}" aria-label="Note for ${esc(e.name)}">
    ${pick ? `<div class="sxnext ${pick}"><span>Next visit</span><div class="sxpick" role="group" aria-label="Next visit for ${esc(e.name)}">${Object.keys(NEXT).map(k => `<button type="button" data-sxnext="${i}:${k}" aria-pressed="${pick === k}">${NEXT[k][0]}</button>`).join('')}</div><p>${esc(NEXT[pick][1])}${sug && !sess.next[i] ? ` <i>Suggested: ${esc(why(sug))}</i>` : sess.next[i] && sess.next[i] !== sug && sug ? ' <i>Your choice.</i>' : ''}</p></div>` : '<p class="mini sxhint">Record sets, effort and pain to get a next-visit suggestion.</p>'}
  </li>`;
}
function sessCount() { return sess.p.exercises.filter((e, i) => sessDone(i)).length; }
function drawSession() {
  const c = store.get()[sess.n], p = sess.p, ph = isPhoneRef(sess.n), count = sessCount();
  const past = (c.sessions || []).slice(-3).reverse();
  openSheet(`${grab}<h2 id="sheetTitle">Session · ${esc(sess.n)}</h2>
    <p class="mini">${ph ? 'WhatsApp opens straight to this client’s chat.' : 'Tip: use the client’s phone number as their reference to open their WhatsApp chat directly.'}</p>
    <section class="sstep"><div class="sshead"><span class="ssnum">1</span><div><h3>Start of session</h3><p class="mini">Send today’s prescription: ${p.exercises.length} exercises, doses, your notes and the pain rule.</p></div></div>
      <button class="btn rx" type="button" data-sessstart>${sess.sentStart ? 'Sent ✓ Send again' : 'Send prescription on WhatsApp'}</button></section>
    <section class="sstep"><div class="sshead"><span class="ssnum">2</span><div><h3>During the session</h3><p class="mini">As you treat: sets done, how hard it felt and pain during. The engine suggests the next visit’s dose; you decide.</p></div></div>
      <ul class="sesslist">${p.exercises.map((e, i) => sxCard(i)).join('')}</ul></section>
    <section class="sstep"><div class="sshead"><span class="ssnum">3</span><div><h3>End of session</h3><p class="mini">Pain after, a note for the day, then send the summary.</p></div></div>
      <div class="sessrow"><label class="ql" for="sessPain">Pain after the session</label><select class="field" id="sessPain"><option value="">Not recorded</option>${Array.from({ length: 11 }, (_, k) => `<option value="${k}" ${String(sess.pain) === String(k) ? 'selected' : ''}>${k} / 10</option>`).join('')}</select></div>
      <label class="ql" for="sessNote">Note for today</label><textarea class="field" id="sessNote" rows="2" maxlength="300" placeholder="What you worked on, what to watch at home">${esc(sess.note)}</textarea>
      <div class="row"><button class="btn go" type="button" data-sessend>${endLabel(count)}</button><button class="btn" type="button" data-sesscopy>Copy notes</button></div></section>
    ${past.length ? `<details class="sesspast"><summary>Earlier sessions</summary><ul>${past.map(x => `<li><b>${esc(x.d)}</b> · ${(x.done || []).length} done${x.pain !== '' && x.pain != null ? ` · pain ${esc(String(x.pain))}/10` : ''}${x.note ? ` · ${esc(x.note)}` : ''}</li>`).join('')}</ul></details>` : ''}
    <p class="guide">Pain during exercise up to 5/10 is acceptable if it settles to the usual level by the next morning (pain-monitoring model). Suggestions follow that rule plus effort and sets completed; they never change the plan by themselves.</p>
    <div class="row"><button class="btn" type="button" data-closesheet>Close</button></div>`);
}
const endLabel = n => n ? `Complete session (${n}/${sess.p.exercises.length}) and send notes` : 'Complete session and send notes';
function redrawEx(i) { const li = document.querySelector(`[data-sx="${i}"]`); if (li) li.outerHTML = sxCard(i); const b = $('[data-sessend]'); if (b) b.textContent = endLabel(sessCount()); }
function sessionWa() {
  const c = store.get()[sess.n], p = sess.p, ph = isPhoneRef(sess.n);
  const L = [`*Today’s session${ph ? '' : ', ' + sess.n}*`, new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), ''];
  p.exercises.forEach((e, i) => {
    const d = sess.sets[i] || 0, t = setsOf(e.dose), nx = sess.next[i] || suggest(i);
    L.push(`${d ? '✅' : '▫️'} *${e.name}*${d ? ` – ${d}/${t} sets` : ''}${sess.notes[i] ? `\n   ${sess.notes[i]}` : ''}${nx ? `\n   Next time: we’ll ${NEXT[nx][2]}` : ''}`);
  });
  if (sess.pain !== '') L.push('', `Pain after the session: ${sess.pain}/10`);
  if (sess.note.trim()) L.push('', `*Note from your physio*`, sess.note.trim());
  L.push('', 'Some discomfort while exercising is fine if it settles by the next morning. If pain is much worse the next day, message your physio before doing more.', '', `${c.confirmedBy}, physiotherapist`);
  return L.join('\n');
}
function saveSession() {
  const all = store.get(), c = all[sess.n]; if (!c) return false;
  const d = todayKey(), done = sess.p.exercises.map((e, i) => i).filter(sessDone), next = {};
  sess.p.exercises.forEach((e, i) => { const k = sess.next[i] || suggest(i); if (k) next[i] = k; });
  c.sessions = (c.sessions || []).filter(x => x.d !== d).concat([{ d, done, sets: { ...sess.sets }, eff: { ...sess.eff }, pd: { ...sess.pd }, next, notes: { ...sess.notes }, pain: sess.pain === '' ? '' : Number(sess.pain), note: sess.note.trim() }]).slice(-60);
  if (sess.pain !== '') { const v = (c.visits || []).filter(x => x.d !== d); c.visits = v.concat([{ d, pain: Number(sess.pain), level: (sess.p || {}).level, n: sess.p.exercises.length }]); }
  c.savedOn = d;
  return store.set(all);
}
let restT = null;
function rest(btn) {
  if (restT) { clearInterval(restT.id); if (restT.btn.isConnected) restT.btn.textContent = 'Rest 60 s'; if (restT.btn === btn) { restT = null; return; } }
  let left = 60; btn.textContent = `Rest ${left} s · stop`; buzz(10);
  restT = { btn, id: setInterval(() => { left--; if (!btn.isConnected) { clearInterval(restT.id); restT = null; return; } btn.textContent = left > 0 ? `Rest ${left} s · stop` : 'Rest 60 s'; if (left <= 0) { clearInterval(restT.id); restT = null; buzz([40, 60, 40]); toast('Rest done. Next set.'); } }, 1000) };
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.session) { if (Vault.locked) { showLock(); return; } openSession(b.dataset.session); return; }
  if (b.dataset.sxset) { const [i, d] = b.dataset.sxset.split(':').map(Number), t = setsOf(sess.p.exercises[i].dose); sess.sets[i] = Math.max(0, Math.min(t + 2, (sess.sets[i] || 0) + d)); buzz(sess.sets[i] >= t && d > 0 ? [12, 40, 24] : 8); redrawEx(i); return; }
  if (b.dataset.sxeff) { const [i, k] = b.dataset.sxeff.split(':'); sess.eff[i] = sess.eff[i] === k ? undefined : k; if (!sess.eff[i]) delete sess.eff[i]; buzz(8); delete sess.next[i]; redrawEx(i); return; }
  if (b.dataset.sxnext) { const [i, k] = b.dataset.sxnext.split(':'); sess.next[i] = k; buzz(10); redrawEx(i); return; }
  if (b.dataset.sxrest !== undefined) { rest(b); return; }
  if (b.hasAttribute('data-sessstart')) { const c = store.get()[sess.n]; sess.sentStart = true; sendWa(planWa(sess.p, sess.n, c.confirmedBy, c.confirmedOn), sess.n, 'plan'); b.textContent = 'Sent ✓ Send again'; return; }
  if (b.hasAttribute('data-sessend')) { if (!sessCount() && !sess.note.trim()) { toast('Record at least one exercise or add a note first.'); return; } saveSession(); buzz([12, 40, 24]); sendWa(sessionWa(), sess.n, 'session'); closeSheet(); if (route === 'clients') renderClients(); return; }
  if (b.hasAttribute('data-sesscopy')) { copy(sessionWa(), 'Session notes copied. Paste them into WhatsApp.'); return; }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.sxpd !== undefined) { const i = t.dataset.sxpd; if (t.value === '') delete sess.pd[i]; else sess.pd[i] = Number(t.value); delete sess.next[i]; buzz(8); redrawEx(i); } else if (t.id === 'sessPain') sess.pain = t.value; });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.sessnote !== undefined) sess.notes[t.dataset.sessnote] = t.value; else if (t.id === 'sessNote') sess.note = t.value; });

/* ---------- Support the tools: a gentle, voluntary UPI contribution ----------
   Shown only after the physio has had real value (3+ plans sent), never more than once every 14 days,
   never during intake, a session, the intro or the lock screen. The app stays fully free either way.
   Payment goes straight from the physio's UPI app to the account below; this app never sees it. */
const SUPPORT = { upi: 'jose496@ybl', payee: 'SYSON JOSE S', shown: 'Syson Jose S, founder of Inclusive.Si', amounts: [99, 199, 499], everyDays: 14, afterPlans: 3 };
const supportOn = () => !!SUPPORT.upi;
const sState = () => { try { return JSON.parse(LS.get('rx-support') || '{}'); } catch { return {}; } };
const sSave = st => LS.set('rx-support', JSON.stringify(st));
let sAmt = 0;
function upiLink(amt) {
  const q = [`pa=${encodeURIComponent(SUPPORT.upi).replace(/%40/g, '@')}`, `pn=${encodeURIComponent(SUPPORT.payee)}`, 'cu=INR', `tn=${encodeURIComponent('Inclusive.Si - Exercise Prescriptor')}`];
  if (amt) q.push(`am=${amt}`);
  return 'upi://pay?' + q.join('&');
}
const ISI_EYE = `<svg class="supeye" viewBox="-200 -110 400 220" aria-hidden="true"><defs><radialGradient id="supP" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#c3c9ff"/><stop offset="1" stop-color="#5560ff"/></radialGradient></defs><path d="M-156 0 C-100 -52 -52 -81 0 -81 C52 -81 100 -52 156 0 C100 52 52 81 0 81 C-52 81 -100 52 -156 0Z" fill="none" stroke="currentColor" stroke-width="34"/><g fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round"><path d="M-11.39 -42.5 A44 44 0 0 1 41.85 13.6"/><path d="M25.86 35.6 A44 44 0 0 1 -29.44 32.7"/><path d="M-43.04 9.15 A44 44 0 0 1 -32.7 -29.44"/></g><circle r="20" fill="url(#supP)"/></svg>`;
const CRICKET_SVG = `<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="34" fill="#121316" stroke="#e3b04b" stroke-width="2"/><circle cx="150" cy="150" r="34" fill="none" stroke="#e3b04b" stroke-width="2" opacity=".5"><animate attributeName="r" values="34;60" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;0" dur="2.4s" repeatCount="indefinite"/></circle><text x="150" y="146" text-anchor="middle" font-size="9" font-weight="700" fill="#e3b04b">PLAYER</text><text x="150" y="160" text-anchor="middle" font-size="9" font-weight="700" fill="#e3b04b">PROFILE</text><g font-size="8.5" letter-spacing="1" fill="#cfc9bd" text-anchor="middle"><circle cx="150" cy="40" r="5" fill="#8f939b"/><text x="150" y="28">MATCH SCORER</text><circle cx="250" cy="95" r="5" fill="#8f939b"/><text x="252" y="82">CHECK-IN</text><circle cx="250" cy="205" r="5" fill="#8f939b"/><text x="250" y="225">NETS</text><circle cx="150" cy="260" r="5" fill="#8f939b"/><text x="150" y="282">BODY TWIN</text><circle cx="50" cy="205" r="5" fill="#8f939b"/><text x="50" y="225">KINETIC CHAIN</text><circle cx="50" cy="95" r="5" fill="#8f939b"/><text x="52" y="82">MUSCLE IQ</text></g><g stroke="#e3b04b" stroke-width="1.2" stroke-dasharray="3 5" opacity=".75"><path d="M150 45V116M246 98 180 136M246 202 180 164M150 255V184M54 202 120 164M54 98 120 136"><animate attributeName="stroke-dashoffset" from="16" to="0" dur="1.2s" repeatCount="indefinite"/></path></g></svg>`;
const POSTURE_SVG = `<svg viewBox="0 0 300 300" aria-hidden="true"><line x1="150" y1="20" x2="150" y2="280" stroke="#e3b04b" stroke-dasharray="4 5" opacity=".8"/><g fill="none" stroke="#cfc9bd" stroke-width="3" stroke-linecap="round"><circle cx="156" cy="52" r="20"/><path d="M155 72v80M118 92h72M118 92l-10 56M190 92l8 56M138 152l-6 60 -2 56M170 152l4 60 2 56M130 152h42"/></g><g fill="#e3b04b"><circle cx="156" cy="52" r="5"/><circle cx="118" cy="92" r="5"/><circle cx="190" cy="92" r="5"/><circle cx="130" cy="152" r="5"/><circle cx="172" cy="152" r="5"/><circle cx="132" cy="212" r="5"/><circle cx="174" cy="212" r="5"/></g><path d="M100 86 L210 98" stroke="#ff6a4d" stroke-width="2"/><text x="214" y="102" font-size="10" fill="#ff6a4d">3.2°</text><path d="M112 148 L190 154" stroke="#5fd39a" stroke-width="2"/><text x="194" y="158" font-size="10" fill="#5fd39a">ALIGNED</text><rect x="0" y="0" width="300" height="3" fill="#f6d88f" opacity=".85"><animate attributeName="y" values="20;280;20" dur="5s" repeatCount="indefinite"/></rect></svg>`;
const BASE = 'https://josesyson-physio.github.io/';
const PROJECTS = [
  { name: 'MotionPlus Pro', tag: 'Live', media: `<div class="pjphone"><img src="brand/projects/pro.webp" alt="MotionPlus Pro home screen" loading="lazy" width="420" height="792"></div>`, line: '39 assessments that score themselves, plus posture, gait and a camera goniometer. Branded reports in minutes, and every assessment counts.', url: '' },
  { name: 'Posture Analysis', tag: 'Live', media: `<div class="pjdark">${POSTURE_SVG}</div>`, line: 'A posture lab from a single photo: landmarks, plumb line and a colour-coded report. No expensive equipment, and the photo never leaves the phone.', url: '' },
  { name: 'Learn Anywhere', tag: 'Live · free', media: `<div class="pjphone"><img src="brand/projects/learn.webp" alt="Learn Anywhere welcome screen" loading="lazy" width="420" height="840"></div>`, line: 'Exam-ready physiotherapy answers that work offline, for every student who can’t afford coaching or books. Free, no ads, forever.', url: BASE + 'learn-anywhere/' },
  { name: 'Physio Pro', tag: 'Coming soon', soon: true, media: `<div class="pjdark pjsoon"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="58" fill="none" stroke="#e3b04b" stroke-width="2" opacity=".9"/><circle cx="150" cy="150" r="58" fill="none" stroke="#e3b04b" stroke-width="2"><animate attributeName="r" values="58;120" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="2.6s" repeatCount="indefinite"/></circle><text x="150" y="146" text-anchor="middle" font-size="16" font-weight="700" letter-spacing="3" fill="#f5f6fa">PHYSIO</text><text x="150" y="168" text-anchor="middle" font-size="16" font-weight="700" letter-spacing="3" fill="#e3b04b">PRO</text></svg></div>`, line: '', url: '' },
  { name: 'Cricket Copilot', tag: 'With teams now', media: `<div class="pjdark">${CRICKET_SVG}</div>`, line: 'Scores, nets, wellness and biomechanics joined into one player profile, so the physio and the coach see the same clear answer. Built to change how physios work in cricket.', url: '' }
];
function projectsHTML() {
  return `<div class="pjwrap"><p class="pjhead">What your support builds</p><p class="pjsub">Real tools, built and running. Each one started as a problem in a physio’s day.</p>
    <div class="pjrail" role="list">${PROJECTS.map(p => `<article class="pj" role="listitem"><div class="pjmedia">${p.media}</div><div class="pjbody"><span class="pjtag ${p.tag.startsWith('Live') ? 'live' : p.soon ? 'soon' : ''}">${esc(p.tag)}</span><h4>${esc(p.name)}</h4>${p.line ? `<p>${esc(p.line)}</p>` : ''}${p.url ? `<a class="pjlink" href="${p.url}" target="_blank" rel="noopener">Open ${esc(p.name)}</a>` : ''}</div></article>`).join('')}</div>
    <p class="pjnote">Swipe to see all five. Your contribution goes into these and the next tools for physios.</p></div>`;
}
const SUP_TIERS = { 99: 'Say thank you', 199: 'Back the next tool', 499: 'Founding supporter' };
function supportHTML(compact) {
  const phone = matchMedia('(pointer: coarse)').matches, sent = sState().plans || 0;
  return `<div class="sup ${compact ? 'compact' : ''}">
    <div class="supbrand">${ISI_EYE}<span>Inclusive<i>.</i><b>Si</b></span></div>
    ${sent >= 2 ? `<p class="supcount">You’ve sent <b>${sent} home plans</b> with Exercise Prescriptor. Free. No ads. No catch.</p>` : ''}
    <h3 class="suptitle">Built by one physio, for every physio.</h3>
    <p class="supstory">This app began with a ₹7 lakh quote from a developer that I couldn’t justify for one clinic. So I built it myself, at night, after seeing patients. Today it’s free for every physiotherapist, and it will stay free.</p>
    <p class="supstory">Inclusive.Si builds tools for the people technology usually forgets: physios in small towns, students, and patients held back by money, distance or disability. If this app has given you back even one evening, help us build the next one.</p>
    <p class="supsign">Dr. Syson Jose S<span>Founder, Inclusive.Si</span></p>
    ${projectsHTML()}
    <div class="supamt" role="group" aria-label="Choose an amount">${SUPPORT.amounts.map(a => `<button type="button" data-supamt="${a}" aria-pressed="${sAmt === a}"><b>₹${a}</b><small>${SUP_TIERS[a] || ''}</small></button>`).join('')}<button type="button" data-supamt="0" aria-pressed="${!sAmt}"><b>Your amount</b><small>Any amount helps</small></button></div>
    ${phone ? `<a class="btn go supgo" href="${esc(upiLink(sAmt))}" data-suppay>${sAmt ? `Back it with ₹${sAmt} on UPI` : 'Back it on UPI'}</a>` : ''}
    <div class="supqr">${window.EP_QR ? window.EP_QR.svg(upiLink(sAmt), { size: 176 }) : ''}<div class="supqrtxt"><b>${sAmt ? '₹' + sAmt : 'Scan with any UPI app'}</b><span>${esc(SUPPORT.shown)}</span><span class="upiid">${esc(SUPPORT.upi)}</span><button type="button" class="linkbtn" data-supcopy>Copy UPI ID</button></div></div>
    <p class="mini supfine">Voluntary and one-time. It unlocks nothing: every feature stays free for everyone. Paid by UPI to ${esc(SUPPORT.shown)}. Not tax-deductible. This app never sees your payment.</p>
    ${compact ? '<div class="row"><button type="button" class="btn" data-supdone>I’ve backed it</button><button type="button" class="btn" data-supnot>Maybe later</button></div>' : ''}
  </div>`;
}
function maybeSupport() {
  if (!supportOn() || Vault.locked || route === 'intake' || document.querySelector('.ix') || !$('#sheet').hidden) return;
  const st = sState(); st.plans = (st.plans || 0) + 1; sSave(st);
  const now = Date.now(), gap = (st.done ? 180 : SUPPORT.everyDays) * 864e5;
  if (st.plans < SUPPORT.afterPlans || (st.last && now - st.last < gap)) return;
  st.last = now; sSave(st);
  setTimeout(() => { if (!$('#sheet').hidden) return; sAmt = 0; openSheet(`${grab}<h2 id="sheetTitle" class="sr">Back Inclusive.Si</h2>${supportHTML(true)}`); track('support-shown'); }, 2500);
}
function renderSupportCard() { const h = $('#supportCard'), t = $('#support'); if (!h) return; h.hidden = t.hidden = !supportOn(); h.innerHTML = supportOn() ? supportHTML(false) : ''; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-supamt],[data-supcopy],[data-supdone],[data-supnot],[data-suppay]'); if (!b) return;
  if (b.dataset.supamt !== undefined) { sAmt = Number(b.dataset.supamt); buzz(8); const box = b.closest('.sup'), compact = box.classList.contains('compact'); box.outerHTML = supportHTML(compact); return; }
  if (b.hasAttribute('data-supcopy')) { copy(SUPPORT.upi, 'UPI ID copied.'); return; }
  if (b.hasAttribute('data-suppay')) { track('support-tap'); return; }
  if (b.hasAttribute('data-supdone')) { const st = sState(); st.done = Date.now(); st.last = Date.now(); sSave(st); closeSheet(); buzz([12, 40, 24]); toast('Thank you. You’re part of what we build next.'); track('support-thanks'); return; }
  if (b.hasAttribute('data-supnot')) { closeSheet(); return; }
});

const boot = d => { start(d); showRoute(); const clientView = route === 'home'; if (!clientView && !role) showRole(); else if (!clientView && role === 'physio') { if (!ackInfo()) showAck(); else if (!Vault.enabled() && !LS.get('rx-acct-later')) showAcct('create'); if (Vault.locked) showLock(); else armAutoLock(); }
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {} } };
const kickMetrics = () => setTimeout(metricsBanner, 2500);
const kick = () => (window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {}));
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => { kick(); kickMetrics(); }) : (kick(), kickMetrics());
}
