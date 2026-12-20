/* Exercise Prescriptor library: standard, evidence-based rehabilitation exercises,
   described in our own words. One row per exercise:
   id | name | regions | type | level | equipment | position | goals | conditions | cue
   type: mob, iso, str, mc (motor control), bal, func, aer
   level: 1 protect, 2 build, 3 load
   equipment: none, band, weights, step, ball, roller, cushion, gym
   conditions: * = general; otherwise condition keys it is indicated for.
               sportonly = only offered when the goal is sport or the client trains for sport. */
(function (root) {
  const ROWS = `
desk-toes|Seated toe lift|ankle|mc|1|none|sit|walk|*|Sit with both heels grounded. Lift the forefeet together, then lower slowly.
desk-heel|Seated heel lift without weight|ankle|mc|1|none|sit|walk|*|Keep both forefeet down. Lift the heels together, then settle them softly.
desk-heelout|Seated heel reach|knee|mob|1|none|sit|walk|*|Slide one heel forward to a comfortable reach. Draw it back below the knee.
desk-thumb|Thumb to fingertip taps|elbowhand|mc|1|none|sit|desk|*|Touch the thumb to each fingertip in turn. Keep the wrist relaxed.
desk-elbow|Supported elbow bend|elbowhand|mob|1|none|sit|lift|*|Rest the upper arm against the trunk. Bring the hand towards the shoulder and lower within the agreed range.
desk-wrist|Supported wrist side glide|elbowhand|mob|1|none|sit|desk|*|Rest the forearm palm down on a table. Slide the hand sideways each way without turning the forearm.
neck-rot|Neck rotation in pain-free range|neck|mob|1|none|sit|desk|*|Turn slowly to each side within comfort; breathe out at the end.
neck-side|Neck side bending|neck|mob|1|none|sit|desk|*|Ear towards shoulder without lifting the shoulder; alternate sides.
neck-nod|Neck flexion and extension nods|neck|mob|1|none|sit|desk|*|Small, slow nods up and down, staying where it is comfortable.
chin-tuck|Chin tucks|neck|mc|1|none|sit|desk|*|Glide the chin straight back with eyes level; hold 5 s.
dnf-nod|Lying deep neck flexor nods|neck|mc|1|none|lie|desk|*|Lying on your back, nod gently as if saying yes; feel the front of the neck work.
iso-neck|Four-way neck isometrics|neck|iso|1|none|sit|desk|*|Hand on forehead, side and back of head in turn; push gently without moving.
dnf-hold|Deep neck flexor head-lift hold|neck|iso|2|none|lie|desk|nonspecific,radicular|Nod, then lift the head 1 cm; hold without the chin poking.
band-neck|Band-resisted neck isometrics|neck|iso|2|band|sit|sport|nonspecific,strain|Band around the head; hold steady as you step away to add tension.
trap-stretch|Upper trapezius stretch|neck|mob|1|none|sit|desk,sleep|nonspecific,strain|Ear to shoulder, hand under the thigh on the stretched side; hold 30 s.
levator-stretch|Levator scapulae stretch|neck|mob|1|none|sit|desk|nonspecific,strain|Turn nose towards armpit and look down; hold 30 s.
scap-set|Scapular setting|neck,shoulder|mc|1|none|sit|desk|*|Draw shoulder blades gently back and down; hold 10 s, breathe.
quad-neck-ext|Hands-and-knees neck extension|neck|mc|2|none|lie|desk|nonspecific|On hands and knees, look up slowly from the upper neck, then return.
prone-ext|Prone neck extension lift|neck|str|3|none|lie|desk,sport|nonspecific|Face down, chin tucked, lift the head level with the body.
median-slider|Median nerve slider|neck,elbowhand|mob|1|none|sit|desk|radicular|Arm out to the side; bend the wrist back as you tilt the head towards it, then reverse.
ulnar-slider|Ulnar nerve slider|neck,elbowhand|mob|1|none|sit|desk|radicular|Make an OK sign, bring it towards the eye like a mask, then return slowly.
shrug|Loaded shrugs|neck,shoulder|str|2|weights|stand|lift|*|Lift shoulders to ears, pause 2 s, lower slowly.
face-pull|Band face pulls|neck,shoulder|str|3|band|stand|desk,sport|nonspecific,tendon|Pull the band towards the face, elbows high, squeeze shoulder blades.
open-book|Open book rotation|neck,shoulder,back|mob|1|none|lie|desk,sleep|*|Side-lying, knees bent, open the top arm across and follow it with your eyes.
seat-thor-ext|Seated upper back extension over chair|neck,back|mob|1|none|sit|desk|nonspecific|Hands behind head, lean back over the top of the chair backrest.
roller-thoracic|Upper back extension over foam roller|neck,shoulder,back|mob|1|roller|lie|desk,reach|*|Hands behind head, extend over the roller; move it up one segment at a time.
wall-angel|Wall angels|neck,shoulder,back|mob|2|none|stand|desk,reach|nonspecific,tendon|Back to the wall, slide arms up and down keeping contact where you can.
pendulum|Pendulum swings|shoulder|mob|1|none|stand|sleep,reach|*|Lean on a table, let the arm hang, draw small circles.
table-slide|Table slides|shoulder|mob|1|none|sit|reach|*|Slide the hand forward on a towel by bending from the hips.
wand-flex|Stick-assisted shoulder flexion|shoulder|mob|1|none|lie|reach|frozen,postop,nonspecific|Lying, hold a stick with both hands; the good arm lifts the sore one overhead.
wand-er|Stick-assisted external rotation|shoulder|mob|1|none|lie|reach|frozen,postop|Elbow tucked at the side; push the stick to rotate the sore arm outward.
wall-walk|Wall finger walks|shoulder|mob|1|none|stand|reach|frozen,postop|Walk fingers up the wall, a little higher each time.
cross-body|Cross-body shoulder stretch|shoulder|mob|1|none|stand|reach|nonspecific,frozen|Pull the arm across the chest at shoulder height; hold 30 s.
towel-ir|Towel stretch behind the back|shoulder|mob|2|none|stand|reach|frozen|Hold a towel behind the back; the top hand gently pulls the lower one up.
sleeper|Sleeper stretch|shoulder|mob|2|none|lie|sport|tendon,nonspecific|Lie on the sore side, elbow at 90 degrees; ease the forearm down with the other hand.
iso-er|Isometric external rotation at wall|shoulder|iso|1|none|stand|reach,sleep|*|Elbow at side, press back of hand into the wall with steady effort.
iso-ir|Isometric internal rotation at door frame|shoulder|iso|1|none|stand|reach|*|Elbow at side, press palm into the door frame without moving.
iso-abd|Isometric shoulder abduction at wall|shoulder|iso|1|none|stand|reach|tendon,nonspecific|Side to wall, press the outside of the elbow into it.
sl-er|Side-lying external rotation|shoulder|str|2|weights|lie|reach,sport|*|Towel under elbow; rotate the forearm up, 3 s down.
band-er|Band external rotation|shoulder|str|2|band|stand|reach,sport|*|Elbow tucked, rotate out against the band; control the return.
band-ir|Band internal rotation|shoulder|str|2|band|stand|reach,sport|*|Elbow tucked, rotate the forearm in across the body.
band-er90|Band external rotation at 90 degrees|shoulder|str|3|band|stand|sport|tendon,sportonly|Arm out at shoulder height, elbow bent; rotate up against the band.
scaption|Scaption raise|shoulder|str|2|weights|stand|reach|*|Thumbs up, raise in a V to shoulder height; lower over 3 s.
side-raise|Lateral raise to shoulder height|shoulder|str|2|weights|stand|reach|nonspecific,tendon|Raise arms out to the side, no higher than shoulders.
prone-row|Prone row|shoulder,back|str|2|weights|lie|lift,desk|*|Face down on a bed edge, row the weight up, squeeze the shoulder blade.
band-apart|Band pull-aparts|shoulder,neck|str|2|band|stand|desk|*|Arms straight in front, pull the band apart to the chest.
prone-yt|Prone Y and T raises|shoulder,neck|str|3|none|lie|sport,desk|*|Face down, lift arms into a Y then a T, shoulder blades back.
wall-pushup|Wall push-up plus|shoulder|mc|2|none|stand|lift,sport|*|At the top, push the wall away to round the upper back slightly.
knee-pushup|Push-up plus on knees|shoulder|str|3|none|lie|lift,sport|*|Knees down, lower the chest, then push up and spread the shoulder blades.
serratus-slide|Serratus wall slides|shoulder|mc|2|none|stand|reach|tendon,nonspecific|Forearms on the wall, slide up while pushing gently into it.
ball-circles|Ball circles on the wall|shoulder|mc|2|ball|stand|reach|*|Hand on a ball against the wall; draw small circles both ways.
oh-press|Overhead press|shoulder|str|3|weights|stand|reach,lift,sport|*|Ribs down, press up in line with the ear.
lat-pull|Lat pulldown|shoulder,back|str|3|gym|sit|lift,sport|*|Pull the bar to the upper chest, elbows down and back.
farmer|Farmer carry|elbowhand,shoulder,back|func|3|weights|stand|lift,sport|*|Stand tall and walk 20 m holding the load at your sides.
wrist-arom|Wrist and finger range of motion|elbowhand|mob|1|none|sit|desk|*|Bend, straighten and circle the wrist; make and open a fist.
elbow-arom|Elbow bend and straighten|elbowhand|mob|1|none|sit|lift|postop,fracture,nonspecific|Slowly bend and straighten the elbow fully, palm up then palm down.
tendon-glides|Hand tendon glides|elbowhand|mob|1|none|sit|desk|postop,fracture,nonspecific|Move through straight hand, hook fist, flat fist and full fist.
thumb-opp|Thumb opposition|elbowhand|mob|1|none|sit|desk|*|Touch the thumb to each fingertip in turn.
wext-stretch|Wrist extensor stretch|elbowhand|mob|1|none|stand|desk|nonspecific,tendon|Elbow straight, palm down, gently bend the wrist down with the other hand.
wflex-stretch|Wrist flexor stretch|elbowhand|mob|1|none|stand|desk|nonspecific|Elbow straight, palm up, gently bend the wrist back.
iso-wext|Isometric wrist extension|elbowhand|iso|1|none|sit|desk,lift|*|Forearm on table, press the back of the hand up into the other hand.
iso-wflex|Isometric wrist flexion|elbowhand|iso|1|none|sit|lift|*|Forearm on table, press the palm up into the other hand.
grip|Grip squeeze with soft ball|elbowhand|str|1|none|sit|lift,desk|*|Squeeze for 3 s, relax fully between reps.
finger-ext|Finger extension against a rubber band|elbowhand|str|1|band|sit|desk|*|Band around the fingertips; spread and open the fingers.
ecc-wext|Slow wrist extension with weight|elbowhand|str|2|weights|sit|lift,desk|tendon,nonspecific|Use the other hand to lift; lower slowly over 4 s.
wflex-str|Wrist flexion with weight|elbowhand|str|2|weights|sit|lift|*|Forearm on thigh palm up; curl the wrist up and lower slowly.
radial-dev|Radial deviation with a hammer|elbowhand|str|2|weights|sit|lift|*|Hold a hammer upright; tilt it forward and back from the wrist.
pro-sup|Pronation and supination with weight|elbowhand|str|2|weights|sit|lift|*|Elbow at 90 degrees; rotate the palm up and down slowly.
towel-wring|Towel wringing|elbowhand|str|2|none|sit|lift|tendon,nonspecific|Wring a rolled towel in both directions, slow and controlled.
biceps-curl|Biceps curl|elbowhand,shoulder|str|2|weights|stand|lift|*|Elbows at the side, curl up and lower over 3 s.
triceps-ext|Overhead triceps extension|elbowhand,shoulder|str|2|weights|sit|lift,reach|*|Hold the weight behind the head; straighten the elbows.
hand-wb|Weight-bearing through hands on a table|elbowhand|func|2|none|stand|lift|fracture,postop|Lean onto the hands on a table, shifting weight gradually.
knee-rock|Knee rocking in lying|back|mob|1|none|lie|sleep|*|Knees bent, rock both knees side to side, small and easy.
cat-camel|Cat–camel|back,neck|mob|1|none|lie|desk|*|On hands and knees, round then gently arch the back.
knee-chest|Single knee to chest|back,hip|mob|1|none|lie|sleep|nonspecific,oa|Lying on your back, hug one knee towards the chest.
child-pose|Child’s pose|back|mob|1|none|lie|sleep|nonspecific|Sit back towards the heels with arms stretched forward.
press-up|Prone press-ups|back|mob|1|none|lie|desk,sleep|radicular,nonspecific|Lying face down, push the chest up with the arms, hips stay down.
prone-elbows|Lying on elbows|back|mob|1|none|lie|sleep|radicular|Face down, prop on elbows and relax the back for 1–2 min.
rock-back|Hands-and-knees rock back|back,hip|mob|1|none|lie|desk|*|On hands and knees, rock the hips back towards the heels.
sciatic-slider|Sciatic nerve slider|back,hip|mob|1|none|sit|walk|radicular|Seated, straighten the knee as you look up; bend it as you look down.
pelvic-tilt|Pelvic tilts|back|mc|1|none|lie|sleep,desk|*|Flatten then lift the low back gently, breathing normally.
abd-brace|Abdominal bracing|back|mc|1|none|lie|lift|*|Gently tighten the tummy as if bracing for a light poke; breathe.
dead-bug|Dead bug|back|mc|2|none|lie|lift,sport|*|Lower opposite arm and leg slowly, keeping the low back still.
bird-dog|Bird dog|back|mc|2|none|lie|lift,sport|*|Reach opposite arm and leg, keep the pelvis level.
hip-hinge|Hip hinge with stick|back|mc|2|none|stand|lift|*|Stick touches head, upper back and tailbone as you bow forward.
pallof|Pallof press|back|mc|2|band|stand|lift,sport|*|Band from the side; press it straight out without letting the trunk turn.
bridge|Bridge|back,hip,knee|str|2|none|lie|stairs,lift,walk|*|Push through the heels and lift hips to a straight line; hold 2 s.
bridge-march|Bridge with march|back,hip|str|3|none|lie|sport,walk|*|Hold the bridge and lift one foot at a time without the hips dropping.
mcgill-curl|McGill curl-up|back|str|2|none|lie|lift|nonspecific|One knee bent, hands under the low back; lift head and shoulders a little.
side-plank-k|Side plank from knees|back,hip|str|2|none|lie|lift,sport|*|Elbow under shoulder, hips forward, breathe.
side-plank|Side plank|back,hip|str|3|none|lie|sport|*|From the feet, body in a straight line; hold.
plank-k|Front plank from knees|back|str|2|none|lie|lift|*|Forearms and knees down, body straight from head to knees.
plank|Front plank|back|str|3|none|lie|sport,lift|*|Forearms and toes, body straight; do not hold your breath.
back-ext|Prone back extension, small range|back|str|2|none|lie|lift|nonspecific|Face down, lift the chest a little with the arms by the sides.
box-squat|Sit to box squat|back,hip,knee|func|2|none|stand|sit2stand,lift|*|Sit back to touch a chair lightly, then stand without rocking.
kb-deadlift|Kettlebell deadlift|back,hip|str|3|weights|stand|lift,sport|*|Hinge, keep the load close, stand by driving the hips forward.
suitcase|Suitcase carry|back,hip|func|3|weights|stand|lift|*|Load in one hand, walk tall without leaning.
lift-practice|Floor-to-waist lift practice|back|func|3|weights|stand|lift|*|Practise the lift you need at work with good hinge and a braced trunk.
hip-flex-str|Kneeling hip flexor stretch|back,hip|mob|2|none|lie|walk,desk|*|Half kneeling, tuck the pelvis and shift forward; hold 30 s.
ham-stretch|Hamstring stretch|back,hip,knee|mob|1|none|lie|walk|*|Lying, straighten the leg up holding behind the thigh; hold 30 s.
figure4|Figure-4 buttock stretch|back,hip|mob|1|none|lie|sleep|nonspecific|Ankle over the opposite knee, pull the thigh towards you.
ball-roll|Seated pelvic rolls on Swiss ball|back,hip|mob|1|ball|sit|desk,sleep|*|Sit tall, roll the pelvis forward, back and in circles.
ball-bridge|Bridge with feet on Swiss ball|back,hip|str|3|ball|lie|sport,lift|*|Heels on the ball, lift the hips and keep the ball still.
heel-slide|Heel slides|hip,knee|mob|1|none|lie|walk,sit2stand|*|Slide the heel towards the buttock, return slowly.
glute-set|Buttock squeezes|hip|iso|1|none|lie|walk|*|Squeeze the buttocks together, hold 5 s.
iso-hip-abd|Isometric hip abduction with belt|hip|iso|1|band|lie|walk|*|Belt around the knees; push out and hold.
adductor-squeeze|Adductor squeeze with pillow|hip|iso|1|none|lie|sport|strain,tendon|Knees bent, squeeze a pillow between the knees and hold.
hip-march|Seated hip marching|hip|str|1|none|sit|walk|*|Sitting tall, lift one knee a few centimetres, lower slowly.
stand-abd|Standing hip abduction|hip|str|1|none|stand|walk,balance|*|Hold a counter; lift the leg out to the side, toes forward.
stand-ext|Standing hip extension|hip|str|1|none|stand|walk|*|Hold a counter; take the straight leg back without arching.
sl-abd|Side-lying hip abduction|hip|str|2|none|lie|walk,balance|*|Toes forward, lift the top leg slightly behind you.
sl-add|Side-lying hip adduction|hip|str|2|none|lie|sport|strain|Lift the bottom leg up towards the top one.
clam|Clams with band|hip,knee|str|2|band|lie|walk,stairs|*|Feet together, open the top knee, keep the pelvis still.
seat-hip-er|Seated hip rotation with band|hip|str|2|band|sit|walk|*|Band around the ankle; turn the foot inward to rotate the hip out.
hip-hike|Hip hitch on a step|hip|mc|2|step|stand|walk|*|Stand on one leg on a step; drop and lift the other side of the pelvis.
sl-bridge|Single-leg bridge|hip,back|str|3|none|lie|sport,stairs|*|One foot down, lift the hips level, lower slowly.
band-walk|Lateral band walks|hip,knee|str|3|band|stand|sport,balance|*|Mini squat; step sideways keeping tension in the band.
split-squat|Split squat|hip,knee|str|3|none|stand|stairs,sport|*|Front knee over mid-foot; lower straight down.
sl-rdl|Single-leg Romanian deadlift|hip,back|str|3|weights|stand|sport,balance|strain,nonspecific|Hinge on one leg, the other leg reaching back; keep the hips square.
copenhagen|Short-lever Copenhagen plank|hip|str|3|none|lie|sport|strain,tendon,sportonly|Side plank with the top knee on a chair; hold.
step-up|Step-ups|hip,knee,ankle|func|2|step|stand|stairs,walk|*|Whole foot on the step, push through the heel.
lat-step-up|Lateral step-ups|hip,knee|func|2|step|stand|stairs|*|Step up sideways, knee in line with the toes.
sit-stand|Sit to stand|back,hip,knee|func|1|none|sit|sit2stand,walk,stairs|*|Feet back, lean forward, stand without hands if able.
quad-set|Quad sets|knee|iso|1|none|lie|walk|*|Press the back of the knee into a towel; hold 5–10 s.
heel-prop|Heel prop for knee straightening|knee|mob|1|none|lie|walk|postop,fracture|Heel on a rolled towel, let the knee sag straight for 5 min.
knee-flex-slide|Seated knee bend slides|knee|mob|1|none|sit|sit2stand,stairs|postop,fracture,oa|Slide the foot back under the chair, hold, then forward.
prone-kflex|Prone knee bends|knee|mob|1|none|lie|stairs|postop,oa|Face down, bend the knee towards the buttock and lower.
slr|Straight leg raise|knee,hip|str|1|none|lie|walk,stairs|*|Tighten the thigh first, lift to the height of the other knee.
short-arc|Short arc quads|knee|str|1|none|lie|walk|oa,postop|Towel roll under the knee; straighten the lower leg and hold.
seated-kext|Seated knee extension|knee|str|1|none|sit|sit2stand,walk|oa,nonspecific|Sitting, straighten the knee fully and hold 3 s.
kext-weight|Seated knee extension with ankle weight|knee|str|2|weights|sit|stairs|oa,nonspecific|As above with a light ankle weight; lower slowly.
ham-curl|Standing hamstring curl|knee|str|1|none|stand|walk|*|Hold a counter, bend the knee to bring the heel up.
mini-squat|Mini squats|knee,hip|str|1|none|stand|sit2stand|*|Hold a counter; small squat, knees over toes.
wall-sit|Wall sit hold|knee|iso|2|none|stand|stairs,sport|*|Slide down to a comfortable depth and hold steady.
spanish-sq|Spanish squat hold|knee|iso|2|band|stand|stairs,sport|tendon,nonspecific|Band behind the knees, sit back with shins vertical.
tke|Terminal knee extension with band|knee|str|2|band|stand|walk|*|Band behind the knee; straighten fully against it.
ball-wall-squat|Wall squat with Swiss ball|knee,hip|str|2|ball|stand|sit2stand,stairs|*|Ball between back and wall; roll down to a comfortable depth.
goblet-sq|Goblet squat|knee,hip|str|3|weights|stand|sit2stand,lift,sport|*|Hold a weight at the chest, sit between the heels.
leg-press|Leg press|knee,hip|str|3|gym|sit|stairs,sport|*|Feet hip-width; lower to a comfortable depth and press.
rev-lunge|Reverse lunge|knee,hip|str|3|none|stand|stairs,sport|*|Step back and lower, front knee steady over the foot.
sl-box-squat|Single-leg sit to box|knee,hip|str|3|none|stand|stairs,sport|*|On one leg, lower to touch a chair and stand back up.
decline-sq|Decline squat|knee|str|3|step|stand|sport|tendon,sportonly|Heels raised on a board or step; squat on one leg slowly.
step-down|Slow step-down|knee,hip|mc|3|step|stand|stairs,sport|*|Knee tracks over the second toe; tap the heel and return.
nordic|Nordic hamstring lowers|knee,hip|str|3|none|lie|sport|strain,sportonly|Kneeling with ankles held, lower the body forward slowly.
jump-land|Jump and land drills|knee,ankle|func|3|none|stand|sport|ligament,sportonly|Small jump, land softly with knees over toes; hold the landing.
single-hop|Single-leg hop and hold|knee,ankle|func|3|none|stand|sport|ligament,sprain,sportonly|Hop forward on one leg and stick the landing for 2 s.
ankle-pump|Ankle pumps|ankle|mob|1|none|lie|walk|postop,fracture,sprain|Point and pull the foot briskly up and down.
ankle-alpha|Ankle alphabet|ankle|mob|1|none|sit|walk|*|Trace letters with the big toe; keep the knee still.
knee-wall|Knee-to-wall dorsiflexion|ankle|mob|2|none|stand|stairs,sport|*|Heel down, drive the knee towards the wall.
calf-stretch|Wall calf stretch, straight knee|ankle,knee|mob|1|none|stand|walk|*|Back leg straight, heel down, lean into the wall; hold 30 s.
soleus-stretch|Wall calf stretch, bent knee|ankle|mob|1|none|stand|walk|*|As above with the back knee bent.
pf-stretch|Plantar fascia stretch|ankle|mob|1|none|sit|walk|nonspecific|Pull the toes back towards the shin; feel the arch stretch.
roller-calf|Foam roller calf release|ankle,knee|mob|1|roller|sit|walk|*|Roll slowly from ankle to below the knee for 60 s.
iso-calf|Seated isometric calf press|ankle|iso|1|none|sit|walk|*|Press the ball of the foot down and hold.
towel-scrunch|Towel scrunches|ankle|str|1|none|sit|walk|nonspecific|Scrunch a towel towards you with the toes.
short-foot|Short foot exercise|ankle|mc|1|none|sit|balance|*|Lift the arch without curling the toes; hold 5 s.
band-pf|Band plantarflexion|ankle|str|1|band|sit|walk|*|Press the foot down against the band, slow return.
band-df|Band dorsiflexion|ankle|str|2|band|sit|walk|*|Pull the foot up towards you against the band.
band-ev|Band eversion and inversion|ankle|str|2|band|sit|sport,walk|*|Turn the foot out and in against the band; slow return.
calf-2|Double-leg calf raise|ankle,knee|str|2|none|stand|walk,stairs|*|Rise up evenly, lower over 3 s.
seat-calf|Seated calf raise with weight|ankle|str|2|weights|sit|walk|tendon|Weight on the knees; lift the heels high and lower slowly.
calf-1|Single-leg calf raise|ankle|str|3|step|stand|sport,walk|*|Full height; the heel drops below the step on the way down.
ecc-heel-drop|Slow heel drops off a step|ankle|str|3|step|stand|sport,walk|tendon|Rise on two feet, lower on the sore leg over 3 s.
heel-walk|Heel walking|ankle|func|2|none|stand|walk|*|Walk 10 m on the heels with toes lifted.
toe-walk|Toe walking|ankle|func|2|none|stand|walk|*|Walk 10 m high on the toes.
hop|Low hops in place|ankle,knee|func|3|none|stand|sport|sportonly|Quiet, springy landings; stop if pain rises.
lat-hop|Lateral hops|ankle,knee|func|3|none|stand|sport|sprain,ligament,sportonly|Hop side to side over a line and land softly.
sls|Single-leg stance near support|hip,knee,ankle,back|bal|1|none|stand|balance,walk|*|Fingertips on a counter; stand on one leg.
tandem|Tandem stance|hip,knee,ankle,back|bal|2|none|stand|balance,walk|*|Heel to toe near a wall; look ahead.
cushion-stance|Two-leg stance on balance cushion|ankle,knee,hip|bal|2|cushion|stand|balance,sport|*|Stand on the cushion near a counter, knees soft.
bal-ec|Single-leg balance on a pillow|ankle,knee,hip|bal|3|none|stand|sport,balance|*|On a pillow; progress to eyes closed with support nearby.
star-reach|Star excursion reaches|ankle,knee,hip|bal|3|none|stand|sport|sprain,ligament|On one leg, reach the other foot forward, side and back.
ham-bridge-long|Long-lever bridge|hip,knee,back|str|2|none|lie|sport,walk|hamstring,strain|Heels far from the buttocks, lift the hips and hold; feel the back of the thighs.
ham-slider|Hamstring sliders|hip,knee|str|3|none|lie|sport|hamstring,strain,sportonly|In a bridge with heels on a towel, slide the heels out slowly and pull them back.
hip-thrust|Single-leg hip thrust from a chair|hip,back|str|3|none|lie|sport,stairs|hamstring,groin,fai|Upper back on a chair edge, drive one heel down and lift the hips level.
tib-raise|Tibialis wall raises|ankle|str|2|none|stand|walk,sport|mtss|Back against a wall, feet forward, lift the toes and forefoot up and lower slowly.
soleus-raise|Bent-knee calf raise|ankle,knee|str|2|none|stand|walk,sport|mtss,tendon|Knees bent about 30 degrees, rise up on the toes and lower over 3 s.
rathleff|High-load plantar fascia raise|ankle|str|3|step|stand|walk,sport|plantar|Towel rolled under the toes on a step edge; rise up 3 s, hold 2 s, lower 3 s.
shoulder-stab|Rhythmic stabilisation on a ball against the wall|shoulder|mc|2|ball|stand|sport,reach|instability,sapain|Press the ball to the wall at shoulder height and hold steady while you shift your weight.
er-abd-iso|Isometric rotation at 45 degrees of elevation|shoulder|iso|2|none|stand|sport|instability,sapain|Elbow out to 45 degrees, press the forearm into a door frame without moving.
copenhagen-short|Short-lever adductor side plank|hip|str|2|none|lie|sport|groin|Side-lying with the top knee on a low step; lift the hips and hold.
lat-lunge|Lateral lunge|hip,knee|str|3|none|stand|sport|groin,fai,pfp|Step wide to the side, sit back into the hip, keep the other leg straight.
walk-run|Walk–run return to running programme|knee,ankle,hip|func|3|none|stand|sport|mtss,pfp,itb,plantar,hamstring,tendon,acl,sportonly|Alternate 1 min easy running with 1 min walking; add running time only if pain stays within the rule the next day.
cutting|Planned change-of-direction drills|knee,ankle,hip|func|3|none|stand|sport|acl,ligament,sprain,groin,hamstring,sportonly|Jog, plant and change direction at 45 degrees, then 90 degrees, staying low and controlled.
skater|Skater bounds|knee,ankle,hip|func|3|none|stand|sport|acl,ligament,sprain,groin,sportonly|Bound sideways from one leg to the other and stick each landing for 2 s.
walk|Walking programme|back,hip,knee,ankle|aer|1|none|stand|walk|*|Brisk enough to breathe faster but still talk.
cycle|Stationary cycling|hip,knee,back|aer|1|gym|sit|walk|oa,postop,nonspecific|Seat high enough for a slight knee bend at the bottom.
`;
  /* Extra condition tags for sports injuries, applied to existing exercises. */
  const TAGS = {
    nordic: ['hamstring'], 'sl-rdl': ['hamstring'], 'bridge-march': ['hamstring'], 'sl-bridge': ['hamstring', 'pfp', 'itb'], 'ham-curl': ['hamstring'],
    'adductor-squeeze': ['groin'], 'sl-add': ['groin'], copenhagen: ['groin'], 'hip-flex-str': ['groin', 'fai'], 'side-plank-k': ['groin'],
    'spanish-sq': ['pfp'], 'wall-sit': ['pfp'], 'step-down': ['pfp', 'itb', 'acl'], clam: ['pfp', 'itb'], 'sl-abd': ['pfp', 'itb'], 'band-walk': ['pfp', 'itb', 'fai'], 'seated-kext': ['pfp'], 'box-squat': ['pfp', 'meniscus'], 'lat-step-up': ['pfp', 'itb'], 'hip-hike': ['itb', 'pfp'],
    'calf-2': ['mtss', 'plantar'], 'calf-1': ['mtss', 'plantar'], 'short-foot': ['mtss', 'plantar'], 'towel-scrunch': ['plantar'], 'pf-stretch': ['plantar'], 'calf-stretch': ['plantar'], 'soleus-stretch': ['plantar', 'mtss'], 'bal-ec': ['mtss'],
    'iso-er': ['sapain', 'instability'], 'band-er': ['sapain', 'instability'], 'band-ir': ['instability'], 'sl-er': ['sapain'], scaption: ['sapain'], 'serratus-slide': ['sapain'], 'wall-pushup': ['instability', 'sapain'], 'prone-yt': ['sapain', 'instability'], 'ball-circles': ['instability'], 'band-er90': ['instability'], 'face-pull': ['sapain'],
    'quad-set': ['acl', 'meniscus'], slr: ['acl', 'meniscus'], 'heel-slide': ['acl', 'meniscus'], tke: ['acl', 'meniscus'], 'mini-squat': ['acl', 'meniscus'], 'leg-press': ['acl', 'meniscus'], 'goblet-sq': ['acl'], 'rev-lunge': ['acl'], 'single-hop': ['acl'], 'jump-land': ['acl'], 'star-reach': ['acl'], 'sls': ['acl', 'meniscus'], 'heel-prop': ['acl'],
    'glute-set': ['fai'], 'iso-hip-abd': ['fai'], 'stand-ext': ['fai'], 'seat-hip-er': ['fai'], 'dead-bug': ['fai'],
  };
  const L = ROWS.trim().split('\n').map(line => {
    const [id, name, r, type, lvl, eq, pos, goals, cond, cue] = line.split('|');
    const c = cond.split(',');
    return { manualOnly: id.startsWith("desk-"), id, name, r: r.split(','), type, lvl: Number(lvl), eq, pos, goals: goals.split(','),
      cond: c.filter(x => x !== 'sportonly').concat(TAGS[id] || []).filter((x, i, a) => !(x === '*' && (TAGS[id] || []).length && a.length > 1) || i === a.indexOf(x)), sportOnly: c.includes('sportonly'), cue, src: 'prescriptor' };
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  else root.EX_LIBRARY = L;
})(this);

