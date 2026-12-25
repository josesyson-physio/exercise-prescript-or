# Exercise Prescriptor by MotionPlus Physio

A decision-support tool for physiotherapists. The physio taps through the 23 factors that shape exercise prescription, and the engine builds a dosed, explainable home exercise plan they can edit, copy to WhatsApp, or paste into clinical notes.

The factor framework comes from Cooper S, Ghanem C, Yamali M, Anderson J, Gillis H, Wong JJ, Kowalski K. *Factors That Inform Clinical Reasoning for Therapeutic Exercise and Physical Activity Prescription in Musculoskeletal Physical Therapy: A Scoping Review of Qualitative Studies.* JOSPT Open 2026;4(4):395-419. doi:10.2519/josptopen.2026.0240

## How a physio uses it

1. Tap the body region on the body map, or pick a typical case. Every factor already has a sensible default.
2. Move through five short steps (Client, Body, Mind & life, Goals, You & care), changing only what differs. The ring shows how many of the 23 factors you have set; you can prescribe at any step.
3. The plan updates live: level (Protect, Build, Load), exercises with sets, reps, holds and frequency, daily activity, pain rule, progression, precautions, patient education and review date.
4. Adjust: Easier or Harder, Keep, Swap (next best option), Remove, or add from the suggestions.
5. Send the plan on WhatsApp (a plain message with the exercises, doses, your notes and the pain rule), copy clinical notes, or save the client on this device.

Only the physiotherapist uses the app. It is not a two-way app: clients receive their plan, your notes and any assessment PDF on WhatsApp and never need to open it. **Who it is for.** The physiotherapist treating the client in person, usually in the client's home. It is not video therapy and never replaces the physio: it makes dosing, tracking and follow-up precise. Orthopaedic (joints, spine, soft tissue) and sports conditions in adults only.

**Sessions.** On the Clients page, **Session** opens today's session for a saved client. Start: send the prescription on WhatsApp. During: for each exercise record sets done (− / +), effort (Easy, Just right, Hard) and pain during (0–10), with a 60-second rest timer. The engine then suggests **Progress, Keep or Ease** for the next visit: ease if pain during is above 5/10 or fewer than half the sets were done; progress if all sets were done, it felt easy and pain was 3/10 or less; otherwise keep (pain-monitoring model: pain up to 5/10 during exercise is acceptable if it settles by the next morning). The physio accepts or changes each one. End: pain after, a note for the day, then **Complete session** saves it on the device and sends the summary, including what happens next time, on WhatsApp. The next session shows last visit's decision on each exercise.

**Guides and motion.** Every page ends with a short "How this page works" guide in small text. Pages glide in and cards open with a power-on style reveal; all motion is switched off for people who set reduced motion. If the client reference is their phone number (for example 98765 43210), WhatsApp opens straight to their chat; otherwise the message is shared or copied for you to paste.

The quick intake (15 questions in the client's language) is done together in the session, on the physio's phone.

## Practice tools (Studio 13)

The **Practice** page (Home › Practice, or `#practice`) and the **Practice tools** card on every patient's progress page add six tools. Everything is made on the phone; nothing is uploaded.

1. **Your brand everywhere.** Profile now holds phone, services line, UPI ID, Google review link, default visit fee and a brand colour. The logo, name, qualification, registration number and phone head every image card; the WhatsApp sign-off includes the phone; the assessment PDF uses the physio's own practice name. The message preview has a **Branded plan card** (PNG of the approved plan), and Profile has a **Digital visiting card** with a WhatsApp QR code.
2. **Billing and packages.** Per patient: visit fee, visits, packages (for example 10 visits for ₹6,000, then visits count down), payments by UPI, cash, card or bank transfer, and a statement. Home care rarely needs receipts, so none is made automatically; an optional numbered receipt (R-0001…) is still available from the payment history. The Practice page shows money collected this month and today, pending dues and visits. Billing is stored in the encrypted vault and included in backups.
   **Payment request with QR:** a professional message (sessions since the last payment, fee, previous balance, amount due, how to pay and a request to share the payment screenshot; addressed to the parent for paediatric patients) plus a branded card with the payment QR. *Share message + QR* sends both to WhatsApp in one step on a phone (the message is also copied). In Profile the physio can upload their PhonePe, Google Pay or Paytm QR (on phones that support it, the UPI ID is read from the QR and the code is cropped automatically) and choose what the card shows: a QR with the amount filled in (from the UPI ID) or their uploaded QR. The weekly report can be shared the same way.
3. **Record and send.** The camera records up to 30 s with the exercise name and dose burned into the video and a face-out-of-frame guide. The camera opens only after the consent box is ticked; the consent date is saved to the patient record. Client videos are never stored by the app: share or save, and they are gone. **My demo videos** are the physio's own recordings (no patients), kept in this browser's IndexedDB and not in encrypted backups.
4. **Progress card.** An image comparing first and latest values of the chosen measures (pain, range of motion, function scores), marked improved, changed or no change. The patient ID is never printed.
5. **Return to sport.** Single, triple, crossover and 6 m timed hop tests plus quadriceps and hamstring strength, with the limb symmetry index (involved ÷ other side; timed hop inverted), colour-coded against 90%. A seven-item readiness checklist (two items ticked from the tests), copy for notes, save to progress, and a result card. References: Noyes 1991, Grindem 2016, Kyritsis 2016, Webster 2008. Decision support only.
6. **WhatsApp messages.** Exercise and appointment reminders, missed visit check-in, payment reminder (amount and UPI ID filled in from billing), Google review request and discharge thank-you. The physio edits the text, ticks the check box, then copies it or opens the client's WhatsApp chat (when the client ID is a phone number). Messages are in English for now; Kannada, Hindi, Telugu, Tamil and Malayalam versions are written but hidden (`PX_LANGS_ON` in index.html) until a native speaker has checked them.

## Day Counter for long-term care (Studio 13)

For paediatric and other long-term cases the Day Counter works without any exercise list:

- **Course & today:** length of care (number of visits, until a date, or long-term), how often (daily Mon–Sat, daily, alternate days, 3 or 2 times a week, weekly), and today's attendance: *Session done*, *Missed* or *Leave / holiday* with a reason (unwell, festival, family function, exams, travel, other). That is all a daily update needs.
- **Short daily message:** "Aarav · Day 23 · long-term care · Session done", the date and place, and the next session. Exercises ticked and a note are added only if entered. *Detailed report* switches back to the full report.
- **Missed and leave days** do not use up a treatment day, and remove that day's billing visit.
- **Billing:** a done session can be added to the patient's billing (visit fee or package) when it is saved.
- **Weekly report:** sessions done (of planned, with the days), missed, leave, sessions this month, treatment days so far, exercises practised, notes, the therapist's comment, next week's plan, and an optional polite payment request (amount due from billing, or sessions × fee, with the UPI ID). Open it from the Day Counter or the patient's Practice tools.
- **Storage:** attendance is kept compactly per day. When a weekly report is marked sent, the physio can delete that week's daily entries; monthly session counts and the report summary are kept.


## Trial and licence (Studio 13.4)

- Anyone with the link can try every tool. Saving (patients, plans, billing) asks for a licence code.
- Codes come from the Licence maker. The link `https://rx.motionplusphysio.in/#unlock=<code>` activates the licence on that phone; the code can also be pasted in the "Trial version" sheet or in Profile.
- Profile shows "Licensed to <name> · <plan> · EP-0001".
- Phones that already had a passcode account before this version keep saving ("early access").
- To cancel a licence, add its number to `revoked.json`, e.g. `{"cancelled":["EP-0007"]}`. Saving pauses on that phone the next time it opens online; its data and backups stay.
- Codes are checked on the phone with the Licence maker's public key. This stops casual sharing of the link; it is not unbreakable copy protection.

## My patients list and one-tap daily update (Studio 13.3)

- Day Counter opens with **My patients**: every saved patient with their next treatment day, plan, last session and "Due today" / "Done today".
- **✓ Session done** saves today's session, moves the day count on, adds the visit to billing (if billing is set up for that patient) and shows the short WhatsApp message ready to copy. **Undo this save** is shown right after.
- Consent to store is confirmed once per patient and remembered (patients saved earlier are asked once on their next one-tap save).
- **Open** loads the patient for a detailed entry, a missed visit or leave. **Weekly report** is on every card. Search appears when there are more than six patients.
- If the passcode account is not set up, Day Counter says plainly that patients are not being saved and offers **Set up passcode**.

### Long-term reliability fixes
- Saving broke once a physio's saved data grew past about 125 KB on Android (about 64 KB on iPhone): the data encoder passed every byte as a separate argument. It now works in chunks. A logo plus an uploaded payment QR could reach that size on day one.
- Saved data is compressed before it is encrypted. A test year of heavy use (40 patients, 400 daily entries each, 300 billed visits each, logo and QR) is 3.1 MB of data and stores in 0.4 MB of the browser's ~5 MB. Save about 0.1 s, unlock about 0.2 s, one-tap save about 0.2 s.
- Saves now run one after another, so an older copy can never overwrite a newer one.
- Profile shows storage used; a warning appears at 80% full, and a full-storage save failure says what to do (backup, archive finished patients).

## Assess with your client

The Assess screen makes the phone a visible clinical instrument during the session: a posture photo with tap-to-place landmarks (head position, plumb line, shoulder and pelvic level), the phone as an inclinometer goniometer for seven movements (with manual entry as fallback), a 30-second sit-to-stand counter, single-leg balance timer, and a 0–10 pain scale the client taps themselves. Measurements can suggest examination findings (the physio confirms), appear in the plan and notes, compare with the last visit, and can be shown to the client on a clean results screen. Photos are never stored.

## Assessment report (PDF)

From Assess, the physio downloads or shares a visual report for the client: page 1 has the movement index, plain-language findings, a body map with focus (pain) and weak zones, a pain meter and up to four key measurements. Pages 2–3 (optional) explain how the main body area works mechanically, with lever, pulley, spring, guy-rope or pressure-cylinder diagrams, a load-and-capacity chart and plain-language "why it hurts and what changes it", for neck, shoulder, elbow and hand, low back, hip, knee, and ankle and foot. It contains no exercise plan. The PDF is built on the device (report.js, no libraries) and carries its own measurements, so uploading it later turns the next download into a Session Progress Report with before-and-after changes.

## Usage measurement (opt-in)

Off by default. To turn it on: create a privacy-friendly counter (for example GoatCounter; check its terms for commercial use), set `METRICS.endpoint` in app.js to its count URL, and add that host to `img-src` in the Content-Security-Policy in index.html. Physios are then asked once for consent; only anonymous counts are sent (page opened, plan made, report downloaded, account created, pre-visit link sent) with the campaign source from links such as `?src=instagram`. No client data, names, device identifiers or cookies; client views never send anything. Consent can be withdrawn on the Privacy page.

## Accounts and backup key

Creating an account encrypts all client records on the device with a random data key, wrapped by the passcode and by a 24-character backup key shown once. Sign in with either. Encrypted backups (.epx) restore on a new phone from the Create account screen.

## Clinical review

The Clinical review page lets an expert panel rate 321 content items (special tests, exercises, guidance, avoid rules, measures, biomechanics pages, translations) from 1 to 4, export their ratings and combine them to compute the Content Validity Index. Update `REVIEW_STATUS` in app.js after sign-off.

## Special tests

The handbook has a Special tests tab with 63 orthopaedic tests across neck, shoulder, elbow and hand, low back and SIJ, hip, knee, and ankle and foot. Each test gives the position, numbered steps, what counts as positive, what it suggests and whether it is better for ruling in or ruling out. The floating Handbook & tests button opens them on every page. For physiotherapists, a test linked to a condition offers "Prescribe for this", which sets the region and condition and opens the assessment for review. Tests support, never replace, a full assessment.

## Physiotherapist and Student modes

On first open the app asks who is using it. The choice is stored on the device only (there are no accounts or servers).

- **Physiotherapist**: the full prescribing tool, after the professional acknowledgement.
- **Student**: a Learn page with two games, Prescription Bingo (match clinical cases to the right prescription) and Factor Sort (sort the 23 factors into their four groups). Prescribing and client records are hidden, and every page carries the notice that students are not permitted to use the tool to prescribe for real clients.

## First-open intro

The first time the app opens on a device, a short power-on intro plays (about 25 seconds, skippable at any moment): Will AI replace physiotherapists? No. But it will replace physiotherapists who don't bring it into their work. Human capability + Artificial intelligence = Super intelligence. Then the Inclusive.Si eye opens, and Exercise Prescriptor powers on, signed by the MotionPlus Physio logo. The cinematic score (deep bass, a slow pad, a "braam" on "No.", a rise into a major-chord lift on "Super intelligence" and a final impact with a long hall tail) is synthesised on the device with no audio files, and can be muted, and phones that support it give a light vibration. With reduced motion turned on, one calm still card is shown instead. It never shows on client links or intake forms. Replay it from About › Watch the intro. Code: `intro.js`, styles at the end of `styles.css`.

## Support the tools (voluntary UPI)

Contributions go to Inclusive.Si's founder by UPI (`SUPPORT` in app.js; set `upi` to '' to switch it off). A small card with a UPI QR code (drawn on the device by `qr.js`, no image file) and a "Pay with a UPI app" button appears only after the physio has sent 3 plans, at most once every 14 days (180 days after "I've contributed"), never during intake, a session, the intro or the lock screen. It is voluntary and unlocks nothing. The card also shows what the support builds: MotionPlus Pro, Posture Analysis, Learn Anywhere (the only one with a link), Physio Pro (coming soon) and Cricket Copilot (with teams now), with screenshots in `brand/projects/` and animated graphics. It is also always available under About › Support the tools.

## Brand

The Exercise Prescriptor mark is **Rx with a person in it**: the x is a small figure jumping for joy, so the prescription physios write ends in a person moving again. Motion red and plus yellow come from the MotionPlus Physio logo, which signs every lockup as the parent brand and is used unchanged.

- `icon.svg`: app icon (navy), used in the header and About page
- `logo.svg`, `brand/logo-mark.svg`: the Rx mark alone
- `brand/logo-horizontal.svg` / `.png`, `brand/logo-horizontal-reverse.*`, `brand/logo-stacked.svg`: full logo with "by" and the MotionPlus Physio logo
- `brand/app-icon-red.svg`: red icon variant
- `brand/motionplus-physio.png`: the original MotionPlus Physio logo
- `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`: home-screen icons; `og-image.png`: link preview

## The 23 factors and how the engine uses them

| Category | Factor | Effect on the plan |
|---|---|---|
| Patient: health status | 1. Health and injury profile (region, condition, stage, age, comorbidities, red flags) | Exercise pool, level caps, precautions, guideline basis; red flags stop the plan |
| | 2. Cognitive factors | Fewer exercises, seated options, carer involvement |
| | 3. Examination impairments | Weights mobility, strength, balance, control and endurance work |
| | 4. Pain and symptoms (pain score, irritability) | Starting level and pain rule |
| Patient: psychological | 5. Motivation | Number of exercises, adherence tactics |
| | 6. Emotional state | Education and reassurance points |
| | 7. Beliefs about exercise* | Graded exposure, functional bias |
| Patient: lifestyle | 8. Time available | Number of exercises |
| | 9. Current activity | Daily activity prescription |
| | 10. Social context | Family or group involvement |
| Patient: preferences | 11. Preferences and dislikes | Equipment, setting, excluded exercises |
| | 12. Goals and functional demands | Ranks task-specific exercises, wording of the plan |
| | 13. Expectations of recovery* | Timeline education |
| Physio | 14. Clinical experience | Safety checklist for juniors |
| | 15. Knowledge of the condition | Checklist when basic |
| | 16. Confidence | Caps level at 2 when low |
| | 17. Preferred approach | Weights loading, motor control or graded activity |
| | 18. Expected adherence | Fewer exercises, sooner review |
| Exercise | 19. Classifications and guidelines | Dosing mode and evidence note |
| | 20. Response-based prescription | Progress or regress one level from last response |
| Care context | 21. Interprofessional factors | Referral restrictions shown as precautions |
| | 22. Patient–provider relationship | First visit keeps the plan short |
| | 23. Access to resources | Equipment filter, clinic visits per week |

\* The paper's full factor table could not be retrieved; factors 7 and 13 are the closest reading of the published abstract and partial tables. Check them against Table 2 of the paper and rename if needed.

## Web app pages

Prescribe, Library, Clients, Resources, References, Security, Ethics, Privacy and About, routed by URL hash (for example `#security`). Installable as a web app (manifest and offline service worker) when served over HTTPS.

## Files

- `index.html`: the app shell and the static pages
- `styles.css`, `app.js`: interface and behaviour (no inline scripts, so a strict Content-Security-Policy works)
- `sw.js`, `manifest.webmanifest`, `icon.svg`: installable, offline-capable web app
- `_headers`: production security headers (Netlify or Cloudflare Pages format)
- `SECURITY.md`: security review, controls and launch requirements
- `engine.js`: the rules engine (`buildPlan(factors, library, options)`), works in the browser and Node
- `library.js`: 181 standard rehabilitation exercises in our own words, tagged by region, type, level, equipment, position, goals and the conditions they suit
- `test.js`: sanity checks across regions (`node test.js`)

## Sports injuries

A dedicated sports injuries group: hamstring strain, groin or adductor strain, ACL reconstruction rehab, meniscus injury, runner's knee (patellofemoral pain), IT band pain, shin splints, plantar heel pain, shoulder impingement or cuff pain, shoulder instability or dislocation, and hip impingement (FAI). Each has its own guidance, avoid rules and tagged exercises (13 new sports exercises, including Nordic progressions, Copenhagen planks, high-load plantar fascia raises, walk–run and change-of-direction drills). A return-to-sport stage (Protect, Restore movement, Strength and control, Running and drills, Back to sport) caps plan intensity and unlocks running and agility drills only in the later stages.

## Handbook (built in)

A Handbook page with 156 topics from Learn Anywhere (musculoskeletal and sports conditions, exercise therapy, pain science, and conditions such as osteoporosis, hypertension and diabetes), stored in `handbook.js` and loaded only when opened. Each topic shows the clinical flow, red flags, assessment and management sections, evidence with certainty, outcome measures, recent evidence, a case example and references. Exam-only fields are left out.

Every page has a small Handbook button that opens the topic matching the current client plus principles to check against; the plan's Evidence basis links there too. Where the handbook has no dedicated topic yet (IT band pain, shin splints, hip impingement), it says so.

Handbook content: Learn Anywhere contributors, licensed CC BY-NC-SA 4.0. It may be used only in a free, non-commercial app with credit, and changes to it must be shared under the same licence.

## The physio decides

Exercise Prescriptor is a supportive tool: it suggests, the physiotherapist decides and prescribes.
- First use: each user agrees they are a qualified physiotherapist (or supervised student) who reviews and owns every decision.
- Every output is labelled as a suggestion and is fully editable.
- Nothing can be copied or sent to a client until the physio confirms the plan in their own name; any later change cancels the confirmation.
- Shared plans and notes name the physiotherapist as the prescriber, not the app. Saved records show draft or confirmed, by whom and when.

## Plan features

- Avoid corner: condition- and region-specific advice on what to avoid (for example hip replacement precautions, reactive patellar tendon, ACL early phase, osteoporosis). Exercises on the avoid list are held back from the plan automatically; caution exercises are flagged.
- Library: search and filter all exercises by region, type and equipment, with a switch to show only exercises that suit this client's condition. Badges show "For this condition", "Caution", "Avoid" and "Harder level".
- My library, evidence-gated: physios add their own exercises only through a full template: target structure, clinical purpose, step-by-step technique, sets, reps or hold, rest, days a week, progression, regression, contraindications, evidence level (systematic review, RCT or clinical guideline only) and a reference with a DOI, PMID or a link to PubMed, a journal or a guideline body, plus the physio's name. A live checklist shows 18 checks; the exercise is approved instantly when all pass. Non-clinical claims (detox, toning, cure, fat burn and similar) and duplicates of built-in exercises are rejected. Imports go through the same checks; failures are listed with reasons. Stored on the device.
- Favourites, reorder (up and down), tap a dose to edit dose, frequency and a patient note.

The exercise descriptions are written for Exercise Prescriptor. Commercial libraries (Physitrack, Rehab Guru, MedBridge, TherEx Anywhere) were used only as a benchmark for features; none of their text, images or videos are copied.

## Sharing: GitHub Pages only

1. Push this repository to GitHub.
2. In the repository, open Settings, then Pages. Under Build and deployment choose "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
3. Keep "Enforce HTTPS" ticked.
4. Share the address GitHub shows, `https://<owner>.github.io/<repository>/`. That is the only link physios need; it installs on phones and works offline.

Contact: josh@findphysio.org

## Safety

This is decision support, not a substitute for clinical judgement. Dosing rules are general musculoskeletal principles and should be reviewed by your clinical lead before use with patients.
