import { get } from './db.js';

const EMERGENCY_PATTERNS = [
  /chest\s*(pain|tightness|pressure|discomfort)/i,
  /difficulty\s*breathing|shortness\s*of\s*breath|can'?t\s*breathe|gasping/i,
  /stroke|slurred\s*speech|face\s*droop|sudden\s*numbness|one\s*side\s*weakness/i,
  /suicid|kill\s*myself|self[\s-]*harm|want\s*to\s*die|end\s*my\s*life/i,
  /severe\s*bleeding|won'?t\s*stop\s*bleeding|vomiting\s*blood|coughing\s*blood/i,
  /anaphylaxis|throat\s*swelling|tongue\s*swelling|lips\s*swelling/i,
  /unconscious|seizure|fainted\s*and|stiff\s*neck.*fever|fever.*stiff\s*neck/i,
  /overdose|poisoning/i
];

function checkEmergencyRedFlags(text) {
  const isEmergency = EMERGENCY_PATTERNS.some((rx) => rx.test(text));
  if (!isEmergency) return null;

  const isMentalCrisis = /suicid|kill\s*myself|self[\s-]*harm|want\s*to\s*die|end\s*my\s*life/i.test(text);

  if (isMentalCrisis) {
    return {
      reply: [
        '**Immediate Support Is Available**',
        'I am really sorry you are going through something this heavy right now. Please reach out for live, confidential human support immediately:',
        '- **US / Canada:** Call or text **988** (Suicide & Crisis Lifeline, free & 24/7).',
        '- **India:** Call **14416** or **1800-891-4416** (Tele-MANAS), or **+91 9152987821** (iCall).',
        '- **UK:** Call **111** (NHS) or **116 123** (Samaritans).',
        '- **Anywhere else:** Contact your local emergency number or go to the nearest hospital emergency department, and reach out to a trusted friend or family member right now.',
        '',
        'You do not have to carry this alone. Please connect with someone who can support you in real time.'
      ].join('\n'),
      category: 'Urgent Mental Health Support',
      urgency: 'urgent',
      follow_up_questions: [
        'Help me with a 2-minute grounding exercise right now',
        'How do I talk to a doctor or loved one about how I feel?'
      ],
      recommended_habit: null
    };
  }

  return {
    reply: [
      '**Urgent Medical Attention Recommended**',
      'Some of the symptoms you mentioned (such as chest pain, severe breathing trouble, sudden neurological changes, severe bleeding, or allergic swelling) can indicate a time-sensitive medical emergency.',
      '',
      '**What to do right now:**',
      '- **Call your local emergency services** (e.g., **911**, **112**, **999**, or **108**) or have someone take you to the nearest **Emergency Room (ER)** immediately.',
      '- **Do not drive yourself** if you feel dizzy, faint, or short of breath.',
      '- Keep your phone nearby, unlock your front door if alone, and list any medications or allergies for responders.',
      '',
      '_Note: This assistant provides educational guidance only and cannot evaluate or treat medical emergencies._'
    ].join('\n'),
    category: 'Emergency Triage',
    urgency: 'urgent',
    follow_up_questions: [
      'What details should I share with emergency responders?',
      'What are non-emergency follow-up questions after medical clearance?'
    ],
    recommended_habit: null
  };
}

const HEALTH_KNOWLEDGE_TOPICS = [
  {
    keywords: /headache|migraine|head\s*hurts|temple\s*pain|sinus\s*pressure/i,
    category: 'Symptoms & Relief',
    urgency: 'monitor',
    reply: [
      '**Understanding Headaches & Migraines**',
      'Most everyday headaches stem from tension (neck/jaw tightness), mild dehydration, eye strain, skipped meals, caffeine withdrawal, or migraine sensitivity.',
      '',
      '**Immediate Relief Steps:**',
      '- **Hydrate & Stabilize:** Drink 400–500 ml of water (or water with a pinch of electrolytes) and eat a small balanced snack if you have not eaten recently.',
      '- **Screen & Light Break:** Rest in a dim, quiet room for 15–20 minutes; apply a cool compress on your forehead (for migraines) or a warm compress on your neck/shoulders (for tension headaches).',
      '- **Gentle Release:** Relax your jaw, drop your shoulders, and perform slow neck rolls.',
      '- **OTC Caution:** If appropriate for you, discuss standard OTC options (like acetaminophen or ibuprofen) with a pharmacist—avoid taking pain relievers more than 2–3 days/week to prevent rebound headaches.',
      '',
      '**When to See a Doctor Promptly:**',
      '- Sudden "thunderclap" severe headache peaking in seconds, headache after head injury, or headache accompanied by fever, stiff neck, confusion, vision loss, or weakness.',
      '',
      '_Educational health guidance only — consult a licensed clinician for persistent or worsening headaches._'
    ].join('\n'),
    follow_up_questions: [
      'How can I tell a tension headache from a migraine?',
      'What daily habits prevent recurring afternoon headaches?',
      'Which foods or triggers commonly spark migraines?'
    ],
    recommended_habit: {
      title: 'Drink 500ml water + take a 10-min screen-free eye & neck reset',
      time_estimate_mins: 15,
      is_keystone: true
    }
  },
  {
    keywords: /fever|cold|cough|flu|sore\s*throat|runny\s*nose|congestion|phlegm|viral|chill/i,
    category: 'Respiratory & Immunity',
    urgency: 'monitor',
    reply: [
      '**Managing Cold, Cough, Sore Throat & Mild Fever**',
      'Most upper-respiratory symptoms are caused by common viral infections that improve over 5–10 days with supportive care.',
      '',
      '**Evidence-Based Home Care:**',
      '- **Fluids & Electrolytes:** Sip warm water, herbal tea, clear broth, or oral rehydration solution to thin mucus and prevent dehydration from fever.',
      '- **Throat & Cough Soothing:** Gargle warm salt water (1/2 tsp salt in a glass of warm water) 2–3 times daily; honey (1 tsp in warm tea/water, for adults and children over 1 year) helps calm cough.',
      '- **Airway Comfort:** Use steam inhalation, a warm shower, or a cool-mist humidifier, plus saline nasal spray for congestion.',
      '- **Rest & Fever Comfort:** Prioritize sleep, wear light breathable layers, and consult a pharmacist/doctor before combining multi-symptom cold medicines (to avoid double-dosing acetaminophen).',
      '',
      '**When to Seek Medical Care:**',
      '- Fever above **103°F (39.4°C)** or lasting more than **3 days**, shortness of breath, chest pain, wheezing, inability to keep fluids down, or symptoms worsening sharply after starting to improve.',
      '',
      '_Educational guidance only — consult a healthcare professional for personalized diagnosis or prescriptions._'
    ].join('\n'),
    follow_up_questions: [
      'How do I recover faster from a lingering dry cough?',
      'What foods are easiest to eat when sick with fever?',
      'Should I pause workouts while recovering from a cold?'
    ],
    recommended_habit: {
      title: 'Warm hydration + salt-water gargle & 20-min recovery rest',
      time_estimate_mins: 20,
      is_keystone: false
    }
  },
  {
    keywords: /stomach|acidity|acid\s*reflux|heartburn|gerd|bloat|gas|nausea|indigestion|diarrhea|constipat|gut|tummy/i,
    category: 'Digestive Health',
    urgency: 'monitor',
    reply: [
      '**Digestive Relief: Acidity, Bloating & Stomach Discomfort**',
      'Digestive upset is often triggered by meal timing, spicy/fatty foods, stress, low fiber or sudden fiber spikes, mild viral gastroenteritis, or eating too quickly.',
      '',
      '**Practical Relief Steps:**',
      '- **For Acidity / Heartburn:** Stay upright for at least **2–3 hours** after meals, eat smaller portions, elevate your head slightly when sleeping, and limit caffeine, carbonated drinks, and heavy late dinners.',
      '- **For Bloating / Gas:** Take a gentle **10–15 minute walk** after eating, sip warm ginger or peppermint tea (avoid peppermint if you have reflux), and chew slowly.',
      '- **For Nausea / Loose Stools:** Focus on small, frequent sips of **oral rehydration solution (ORS)** or electrolyte water plus bland foods (bananas, rice, toast, oats, plain yogurt).',
      '- **For Constipation:** Gradually raise soluble/insoluble fiber (oats, chia, berries, greens), drink 2–2.5L water daily, and do light movement.',
      '',
      '**When to See a Doctor Promptly:**',
      '- Severe or localized abdominal pain (especially lower right side), blood in stool or black tarry stools, persistent vomiting >24h, unexplained weight loss, or trouble swallowing.',
      '',
      '_Educational guidance only — consult a physician if symptoms persist beyond a few days._'
    ].join('\n'),
    follow_up_questions: [
      'What is a gut-friendly meal plan for acidity and bloating?',
      'How much daily fiber and water should I target?',
      'Can stress cause stomach pain and indigestion?'
    ],
    recommended_habit: {
      title: '15-min post-meal walk + finish dinner 3h before sleep',
      time_estimate_mins: 15,
      is_keystone: true
    }
  },
  {
    keywords: /back\s*pain|neck\s*pain|knee|joint|shoulder|stiff|sciatica|posture|muscle\s*sore|cramp|sprain/i,
    category: 'Musculoskeletal & Mobility',
    urgency: 'monitor',
    reply: [
      '**Managing Back, Neck, Joint Pain & Muscle Stiffness**',
      'Most non-traumatic back, neck, and joint aches come from prolonged sitting, weak stabilizing muscles, sudden training jumps, or repetitive strain.',
      '',
      '**Recovery & Ergonomic Steps:**',
      '- **Motion Over Bed Rest:** Unless a doctor advised otherwise, prolonged total bed rest slows back recovery. Gentle 5–10 minute walks every few hours keep joints lubricated.',
      '- **Desk & Posture Reset:** Keep monitor top at eye level, feet flat, hips slightly higher than or level with knees, and stand/stretch for **2 minutes every 45–60 minutes**.',
      '- **Temperature Therapy:** Use **ice (15 mins wrapped)** during the first 48 hours of an acute sprain/swelling; use **warmth** for chronic muscular stiffness or tight lower back/neck.',
      '- **Gentle Mobility:** Try cat-cow spinal mobility, gentle glute bridges, chin tucks, and hamstring stretches within a pain-free range.',
      '',
      '**Red Flags Requiring Medical Evaluation:**',
      '- Pain shooting down a leg or arm with **numbness, tingling, or muscle weakness**, pain following a fall/accident, unexplained fever, or bowel/bladder changes.',
      '',
      '_Educational guidance only — a physical therapist or physician can assess structural joint issues._'
    ].join('\n'),
    follow_up_questions: [
      'Give me a 10-minute desk mobility routine for back & neck pain',
      'How do I protect my knees while exercising to lose weight?',
      'Should I use heat or ice for muscle soreness?'
    ],
    recommended_habit: {
      title: '10-min spine & hip mobility routine + ergonomic desk check',
      time_estimate_mins: 15,
      is_keystone: true
    }
  },
  {
    keywords: /sleep|insomnia|can'?t\s*sleep|waking\s*up|tired\s*at\s*night|circadian|melatonin|snor/i,
    category: 'Sleep & Circadian Health',
    urgency: 'routine',
    reply: [
      '**Improving Deep Sleep & Fixing Insomnia**',
      'Quality sleep (7–9 hours for most adults) regulates hunger hormones, recovery, mood, and memory consolidation.',
      '',
      '**High-Impact Sleep Protocol:**',
      '- **Morning Sunlight Anchor:** Get **10–15 minutes of outdoor natural light** within 30–60 minutes of waking to set your circadian melatonin timer for the night.',
      '- **Caffeine & Meal Cutoffs:** Stop caffeine **8–10 hours** before bed and finish heavy meals at least **2.5–3 hours** before sleeping.',
      '- **Cool, Dark Room:** Aim for a cool bedroom (~18–20°C / 65–68°F) and dim overhead lights 60 minutes before bed.',
      '- **20-Minute Rule:** If awake in bed after ~20 minutes feeling wired, leave bed briefly and read something calm in dim light until drowsy so your brain stops associating the bed with frustration.',
      '',
      '**When to Consult a Doctor:**',
      '- Loud snoring with gasping/choking, waking with morning headaches and severe daytime sleepiness (possible sleep apnea), or chronic insomnia lasting >3 months.',
      '',
      '_Educational guidance only — CBT-I (Cognitive Behavioral Therapy for Insomnia) is the gold-standard first-line care for chronic insomnia._'
    ].join('\n'),
    follow_up_questions: [
      'Design a 30-minute wind-down routine before sleep',
      'Why do I wake up at 3 AM and struggle to fall back asleep?',
      'How does poor sleep affect weight loss and cravings?'
    ],
    recommended_habit: {
      title: '10-min morning sunlight + 45-min screen-free wind-down tonight',
      time_estimate_mins: 15,
      is_keystone: true
    }
  },
  {
    keywords: /stress|anxi|panic|overwhelm|burnout|depress|sad|mental|focus|mood|worry|nervous/i,
    category: 'Mental Wellness & Stress',
    urgency: 'routine',
    reply: [
      '**Managing Stress, Anxiety & Burnout**',
      'Chronic stress elevates cortisol, disrupts sleep and digestion, and drains willpower. Short physiological resets can calm your nervous system rapidly.',
      '',
      '**Practical Reset Toolkit:**',
      '- **Physiological Sigh (Fastest Nervous-System Reset):** Take two quick inhales through your nose (one deep inhale + one short top-off sip), followed by a long slow exhale through your mouth. Repeat 3–5 times.',
      '- **Box Breathing (4-4-4-4):** Inhale 4s, hold 4s, exhale 4s, hold 4s for 3 minutes to lower heart rate.',
      '- **5-4-3-2-1 Grounding:** Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste to interrupt spiraling worry.',
      '- **Micro-Boundaries:** Cut caffeine during high-anxiety days, take a brisk 15-minute outdoor walk, and shrink today’s to-do list to just 1–2 essential priorities.',
      '',
      '**When to Seek Extra Support:**',
      '- If anxiety, low mood, or burnout lasts more than **2 consecutive weeks**, interferes with daily functioning/sleep/work, or causes panic attacks, speaking with a physician or licensed therapist is strongly worthwhile.',
      '',
      '_If you ever feel unsafe or in crisis, please reach out to local emergency services or a crisis helpline (e.g., 988 in the US/Canada)._'
    ].join('\n'),
    follow_up_questions: [
      'Walk me through a 5-minute stress relief & breathing routine',
      'How do I recover from work or study burnout without falling behind?',
      'What foods and habits support lower cortisol and better mood?'
    ],
    recommended_habit: {
      title: '5-min physiological sigh breathing + 15-min outdoor walk',
      time_estimate_mins: 20,
      is_keystone: true
    }
  },
  {
    keywords: /weight|lose\s*weight|fat\s*loss|diet|nutrition|protein|calorie|bmi|obesity|craving|keto|fasting|meal\s*plan/i,
    category: 'Nutrition & Weight Management',
    urgency: 'routine',
    reply: [
      '**Sustainable Weight Loss & High-Satiety Nutrition**',
      'Healthy, lasting fat loss typically targets **0.4–0.7 kg (1–1.5 lb) per week** using a modest **300–500 kcal/day deficit**—protecting muscle mass, energy, and hormones.',
      '',
      '**Core Nutrition Principles:**',
      '- **Protein Anchor:** Aim for **1.4–1.8g of protein per kg of target body weight** daily (eggs, fish, chicken, Greek yogurt, tofu, paneer, lentils) to stay full and preserve lean muscle.',
      '- **Plate Method:** Fill **1/2 your plate with non-starchy vegetables**, **1/4 with lean protein**, and **1/4 with high-fiber whole carbs** (oats, quinoa, brown rice, sweet potato, beans) plus a thumb of healthy fats.',
      '- **NEAT & Strength:** Aim for **7,500–10,000 daily steps** plus **2–3 weekly strength sessions**—far more sustainable than punishing cardio alone.',
      '- **Liquid Calories & Sleep:** Swap sugary beverages for water/sparkling water/unsweetened tea, and guard 7+ hours of sleep to keep hunger hormones (ghrelin/leptin) steady.',
      '',
      '**Medical Note:**',
      '- Check with a doctor if weight changes are sudden/unexplained or if you have thyroid, PCOS, or metabolic conditions.',
      '',
      '_Tip: Want a structured 12-week roadmap? You can add today’s nutrition habit straight to your Taskler goal below!_'
    ].join('\n'),
    follow_up_questions: [
      'Calculate a balanced daily protein and calorie approach for me',
      'How do I handle late-night sugar cravings?',
      'What is an ideal 1-day high-protein meal structure?'
    ],
    recommended_habit: {
      title: 'Hit 25g+ protein at breakfast & reach 8,000 daily steps',
      time_estimate_mins: 30,
      is_keystone: true
    }
  },
  {
    keywords: /blood\s*pressure|hypertension|cholesterol|heart|triglyceride|ldl|hdl|cardio/i,
    category: 'Cardiometabolic Health',
    urgency: 'monitor',
    reply: [
      '**Supporting Heart Health, Blood Pressure & Cholesterol**',
      'Cardiovascular numbers respond strongly to consistent nutrition, aerobic conditioning, sodium-potassium balance, and stress management.',
      '',
      '**Evidence-Based Lifestyle Habits:**',
      '- **DASH / Mediterranean Pattern:** Emphasize leafy greens, berries, beans, oats, fatty fish, nuts, and olive oil; limit ultra-processed meats, deep-fried foods, and excess sodium (<2,300 mg/day, or ~1,500 mg if advised).',
      '- **Soluble Fiber Boost:** Oats, barley, psyllium husk, beans, and flaxseed help bind and lower **LDL cholesterol** naturally.',
      '- **Zone 2 Aerobic Movement:** Target **150 minutes/week** of brisk walking, cycling, or swimming (a pace where you can talk in short sentences) plus 2x/week strength training.',
      '- **Accurate Home Monitoring:** Rest seated quietly for 5 minutes with feet flat and arm at heart level before taking blood pressure readings; keep a log for your doctor.',
      '',
      '**When to Seek Immediate Care:**',
      '- Readings consistently **>=180/120 mmHg**, or any chest discomfort, shortness of breath, dizziness, or vision changes.',
      '',
      '_Never stop or alter prescribed blood pressure or cholesterol medications without speaking with your physician._'
    ].join('\n'),
    follow_up_questions: [
      'What foods naturally help lower LDL cholesterol and blood pressure?',
      'How should I log home blood pressure readings accurately?',
      'What is Zone 2 cardio and how long should I do it?'
    ],
    recommended_habit: {
      title: '30-min brisk Zone 2 walk + add soluble fiber (oats/berries/beans)',
      time_estimate_mins: 30,
      is_keystone: true
    }
  },
  {
    keywords: /sugar|diabetes|glucose|insulin|a1c|prediabetes|pcos/i,
    category: 'Metabolic & Blood Sugar',
    urgency: 'monitor',
    reply: [
      '**Blood Sugar & Insulin Sensitivity Support**',
      'Stabilizing blood glucose reduces energy crashes, cravings, and long-term metabolic risk.',
      '',
      '**Daily Glucose-Friendly Tactics:**',
      '- **Food Ordering:** Eat **fibrous vegetables first**, followed by **protein & healthy fats**, and save **starches/carbs for last**—this can meaningfully flatten post-meal glucose spikes.',
      '- **10-Minute Post-Meal Walk:** Walking lightly for just **10–15 minutes after meals** helps muscles absorb glucose immediately without needing extra insulin.',
      '- **Swap Refined Carbs:** Pair carbs with protein/fat (e.g., apple + peanut butter, dal + veggies + measured whole grains) and avoid sugary drinks/juices on an empty stomach.',
      '- **Strength Training:** Muscle tissue is the body’s largest glucose sink; 2–3 weekly resistance sessions improve insulin sensitivity.',
      '',
      '**When to Consult Your Clinician:**',
      '- Frequent thirst, frequent urination, unexplained fatigue, blurred vision, or tracking **HbA1c** and fasting glucose targets (especially if on insulin or glucose-lowering medications).',
      '',
      '_Educational guidance only — monitor closely with your healthcare provider if diagnosed with diabetes._'
    ].join('\n'),
    follow_up_questions: [
      'Give me balanced breakfast ideas that prevent blood sugar crashes',
      'Why does a 10-minute walk after eating help blood sugar?',
      'What lab markers should I ask my doctor about?'
    ],
    recommended_habit: {
      title: '10-min post-lunch & post-dinner walk + veggies-first meal order',
      time_estimate_mins: 20,
      is_keystone: true
    }
  },
  {
    keywords: /fatigue|tired|exhaust|low\s*energy|weakness|vitamin|iron|anemia|b12|thyroid|drowsy/i,
    category: 'Energy & Preventive Care',
    urgency: 'monitor',
    reply: [
      '**Investigating Persistent Fatigue & Low Energy**',
      'Ongoing tiredness is one of the most common reasons people visit a clinic, and it often reflects a combination of lifestyle gaps and treatable nutrient or medical factors.',
      '',
      '**Common Contributors to Check:**',
      '- **Hydration & Iron/B12/Vitamin D:** Mild dehydration lowers alertness quickly; low ferritin (iron stores), Vitamin B12, or Vitamin D frequently cause afternoon exhaustion and brain fog.',
      '- **Sleep Quality vs. Hours:** Even 8 hours in bed can leave you tired if sleep is fragmented by late screens, alcohol, caffeine, or undiagnosed sleep apnea.',
      '- **Thyroid & Metabolic Health:** An underactive thyroid (hypothyroidism) or blood sugar swings after high-sugar breakfasts can drain energy.',
      '- **Immediate Self-Audit:** Start the day with 500ml water, morning sunlight, a protein-rich breakfast, and a 15-minute midday movement break.',
      '',
      '**Recommended Medical Checkup:**',
      '- If fatigue lasts **>2–3 weeks** despite decent sleep, ask your doctor for routine bloodwork: **CBC, Ferritin/Iron, Vitamin D, Vitamin B12, TSH (Thyroid), and HbA1c**.',
      '',
      '_Avoid mega-dosing supplements (especially iron) without lab testing first._'
    ].join('\n'),
    follow_up_questions: [
      'Which blood tests should I ask for during an annual checkup?',
      'How do I beat the 2 PM afternoon energy crash naturally?',
      'What foods are richest in iron and Vitamin B12?'
    ],
    recommended_habit: {
      title: 'Morning 500ml water + protein breakfast + 15-min midday sunlight walk',
      time_estimate_mins: 20,
      is_keystone: true
    }
  },
  {
    keywords: /skin|acne|rash|itch|dry\s*skin|eczema|allerg|hives|sunscreen|hair\s*fall|dandruff/i,
    category: 'Skin, Hair & Allergies',
    urgency: 'routine',
    reply: [
      '**Skin, Allergy & Hair Wellness Guidance**',
      'Skin flare-ups and hair shedding often reflect barrier irritation, mild allergies, stress, or nutritional gaps.',
      '',
      '**Gentle Evidence-Based Care:**',
      '- **Simplify Skincare:** Use a gentle fragrance-free cleanser, a ceramide moisturizer on damp skin, and daily **broad-spectrum SPF 30+** sunscreen. Avoid layering harsh scrubs or multiple strong acids at once.',
      '- **Acne Support:** Non-comedogenic products plus a single targeted active (like benzoyl peroxide wash or salicylic acid) introduced gradually 2–3x/week.',
      '- **Mild Allergies / Itching:** Cool compresses, fragrance-free detergents, and discussing non-drowsy OTC antihistamines or hydrocortisone 1% with a pharmacist/doctor.',
      '- **Hair Shedding:** Ensure adequate dietary **protein, iron/ferritin, zinc, and stress recovery**; sudden shedding often appears 2–3 months after illness or high stress.',
      '',
      '**When to See a Doctor Promptly:**',
      '- Rapidly spreading hives, facial/lip/throat swelling, fever with rash, infected/oozing skin, or changing/asymmetrical moles.',
      '',
      '_Educational guidance only — a dermatologist can tailor prescription treatments if over-the-counter care fails._'
    ].join('\n'),
    follow_up_questions: [
      'Build a simple morning and night skincare routine',
      'What causes sudden hair fall and which nutrients help?',
      'How can I relieve seasonal allergy congestion at home?'
    ],
    recommended_habit: {
      title: 'Apply daily SPF 30+ + gentle hydration & evening moisturizer',
      time_estimate_mins: 15,
      is_keystone: false
    }
  },
  {
    keywords: /eye|vision|blur|dry\s*eye|screen\s*strain|watery\s*eye/i,
    category: 'Eye & Ergonomic Health',
    urgency: 'routine',
    reply: [
      '**Relieving Digital Eye Strain & Dry Eyes**',
      'Prolonged focus on screens cuts our blink rate by more than half, causing dryness, burning, blurred focus, and frontal headaches.',
      '',
      '**Immediate Relief Steps:**',
      '- **The 20-20-20 Rule:** Every **20 minutes**, look at an object at least **20 feet away** for **20 seconds** to relax focusing muscles.',
      '- **Conscious Blinking & Artificial Tears:** Use **preservative-free lubricating eye drops** as needed and position your screen slightly below eye level so eyelids cover more of the eye.',
      '- **Lighting & Glare:** Match screen brightness to room lighting and eliminate overhead glare.',
      '',
      '**When to See an Eye Specialist Promptly:**',
      '- Sudden vision loss, flashes of light/new floaters, severe eye pain, light sensitivity with redness, or chemical exposure.',
      '',
      '_Educational guidance only — schedule routine comprehensive eye exams every 1–2 years._'
    ].join('\n'),
    follow_up_questions: [
      'How should I set up my desk lighting to prevent eye strain?',
      'What causes twitching eyelids and how do I stop it?'
    ],
    recommended_habit: {
      title: 'Practice 20-20-20 eye breaks during deep work blocks',
      time_estimate_mins: 15,
      is_keystone: false
    }
  },
  {
    keywords: /water|hydrat|dehydrat|electrolyte|workout|exercise|fitness|muscle|stamina|cardio|gym/i,
    category: 'Fitness & Hydration',
    urgency: 'routine',
    reply: [
      '**Hydration, Workout Recovery & Stamina Building**',
      'Consistent hydration and smart progressive training deliver better results with far fewer injuries than sporadic all-out workouts.',
      '',
      '**Key Guidelines:**',
      '- **Hydration Benchmark:** Aim for roughly **2–3 liters of fluids daily** (more in heat or heavy exercise); pale-yellow urine is a reliable hydration check.',
      '- **Balanced Weekly Movement:** Combine **150+ mins moderate cardio** (or 75 mins vigorous), **2–3 full-body strength sessions**, and daily walking.',
      '- **Muscle Recovery:** Prioritize 20–35g protein within a couple hours post-workout, 7–9 hours sleep, and active recovery days rather than training sore muscles at max load.',
      '',
      '**Listen to Your Body:**',
      '- Sharp joint pain, dizziness, or chest discomfort during exercise means stop immediately and consult a physician.',
      '',
      '_You can inject today’s fitness habit right into your Taskler roadmap below!_'
    ].join('\n'),
    follow_up_questions: [
      'Create a beginner 30-minute home workout without equipment',
      'How much water and electrolytes do I need during workouts?',
      'How do I stay consistent with exercise on busy days?'
    ],
    recommended_habit: {
      title: '30-min full-body strength/cardio + 2.5L daily hydration target',
      time_estimate_mins: 30,
      is_keystone: true
    }
  },
  {
    keywords: /rsi|macd|ema|sma|vwap|candlestick|crypto|bitcoin|btc|eth|trading|stock|chart|indicator|support|resistance|stop[\s-]*loss|portfolio|forex|bollinger|leverage|altcoin/i,
    category: 'Trading, Charts & Crypto Strategy',
    urgency: 'routine',
    reply: [
      '**Technical Indicators, Chart Structure & Risk Discipline**',
      'Consistent trading in equities or crypto relies far more on **market structure + risk sizing** than stacking dozens of lagging indicators.',
      '',
      '**Core High-Signal Framework:**',
      '- **Trend Bias (20 / 50 / 200 EMA):** Identify higher-timeframe direction on Daily/4H charts first. Trade with the primary trend rather than catching falling knives.',
      '- **Momentum & Confluence (RSI & MACD):** Use **RSI (14)** for momentum shifts and bullish/bearish divergences around key horizontal Support & Resistance zones—not in isolation.',
      '- **Intraday Anchors (VWAP & Volume):** Strong breakouts are confirmed by expanding volume above **VWAP**; low-volume spikes frequently fake out.',
      '- **Golden Risk Rule (1% Sizing):** Risk a maximum of **1% of total capital per trade** based on your invalidation stop-loss distance (`Position Size = Risk $ / Stop Distance`).',
      '- **Crypto Custody & Psychology:** Keep long-term holdings in cold/self-custody hardware wallets, avoid high leverage during FOMC/CPI spikes, and log every trade in a review journal.',
      '',
      '_Educational market analysis only — not financial or investment advice._'
    ].join('\n'),
    follow_up_questions: [
      'How do I combine RSI divergence with Support & Resistance?',
      'Explain the 1% position sizing formula step by step',
      'How should I structure a weekly crypto & chart review journal?'
    ],
    recommended_habit: {
      title: 'Mark Daily S/R + 50/200 EMA levels & replay 10 chart setups',
      time_estimate_mins: 30,
      is_keystone: true
    }
  },
  {
    keywords: /study|studying|book|books|exam|upsc|sat|cfa|neet|jee|flashcard|anki|feynman|recall|syllabus|memoriz|revision|mock\s*test|procrastinat/i,
    category: 'Study Discipline & Mastery',
    urgency: 'routine',
    reply: [
      '**High-Retention Study System & Exam Discipline**',
      'Passive re-reading and highlighting create the *illusion* of mastery. Top performers rely on **active retrieval** and **timed diagnostic feedback**.',
      '',
      '**4-Step Academic Execution Protocol:**',
      '- **1. Active Recall Over Re-Reading:** After reading a book section or chapter, close it and write or speak everything you remember from blank paper (Feynman Technique).',
      '- **2. Spaced Repetition (Anki / Cards):** Turn formulas, definitions, and weak facts into atomic flashcards reviewed at 1d, 3d, 7d, and 21d intervals.',
      '- **3. 50/10 Deep Work Blocks:** Put your phone in another room, set a **50-minute single-subject focus timer**, then take a 10-minute screen-free break.',
      '- **4. The Error Journal:** Log every mistake from mock papers or problem sets with *why* it happened (concept gap vs. misread vs. time pressure) and re-solve 48 hours later.',
      '',
      '_Consistency across 2 focused blocks/day beats 12-hour panic cramming before exams._'
    ].join('\n'),
    follow_up_questions: [
      'Build me a 90-minute daily study schedule with active recall',
      'How do I build an Error Log for mock exams?',
      'How do I stay disciplined on days when motivation is zero?'
    ],
    recommended_habit: {
      title: '50-min phone-free Active Recall study block + 15-min Error Log',
      time_estimate_mins: 45,
      is_keystone: true
    }
  },
  {
    keywords: /code|coding|react|typescript|javascript|python|api|system\s*design|leetcode|algorithm|resume|interview|job|career|saas|startup|llm|prompt|agent/i,
    category: 'Tech, Coding & Career Strategy',
    urgency: 'routine',
    reply: [
      '**Engineering Craft, AI Building & Career Acceleration**',
      'Standing out in modern software engineering and AI comes down to **high-signal proof of work**, crisp fundamentals, and structured execution.',
      '',
      '**Actionable Execution Playbook:**',
      '- **Ship Real Artifacts:** Replace toy clones with 1–2 deployed production projects featuring clean TypeScript architecture, tests, and clear README trade-offs.',
      '- **Pattern-Driven Problem Solving:** Practice core data-structure patterns (sliding window, two pointers, BFS/DFS, DP) in timed 35-minute sessions and review edge cases.',
      '- **Quantified Storytelling (STAR / XYZ):** Frame every resume bullet and interview answer as *"Accomplished [X], measured by [Y], by implementing [Z]"*.',
      '- **Warm Pipeline:** Reach out to peer engineers and hiring managers with concise, specific notes rather than relying solely on cold applications.',
      '',
      '_Ask me any specific coding concept, architecture question, or interview prompt!_'
    ].join('\n'),
    follow_up_questions: [
      'Help me structure a system design interview answer',
      'How do I scope a weekend SaaS MVP without over-engineering?',
      'Review what makes a software engineer resume stand out'
    ],
    recommended_habit: {
      title: '45-min focused build/coding drill + push verified commit',
      time_estimate_mins: 45,
      is_keystone: true
    }
  }
];

async function callGeminiHealthChat(apiKey, message, history, userContext) {
  const model = 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const systemInstruction = `You are Taskler AI, a world-class conversational AI assistant (combining the versatility of Gemini & ChatGPT) embedded inside the user's Taskler workspace.

Guidelines:
1. Dynamically adapt your persona, tone, examples, and advice to the user's **active goal/task** (${userContext.activeGoalTitle || 'General'} / ${userContext.activeGoalCategory || 'general'}), while still accurately answering ANY question the user asks—whether about health/muscular care, academic studies/books/discipline, trading/charts/indicators/crypto, software engineering/career, or general knowledge.
2. Structure responses clearly like Gemini/ChatGPT: concise executive takeaway, bold headings (**Heading**), scannable bullet points (- item), and practical next steps.
3. Safety & Urgency Triage:
   - If the user describes medical emergency red flags (chest pain, breathing difficulty, stroke signs, severe bleeding, self-harm), immediately set "urgency": "urgent" and direct them to emergency medical care.
   - If medical symptoms warrant monitoring or a clinic visit, set "urgency": "monitor" and include a brief medical disclaimer.
   - For financial/trading/crypto queries, provide rigorous technical/educational education (never guaranteed profit promises) and note it is educational information.
   - For general/study/career/fitness topics, set "urgency": "routine".
4. Whenever relevant, include one small, friction-free daily action ("recommended_habit") aligned with their current goal so they can inject it straight into their Taskler roadmap.

Current User & Active Task Context:
- User: ${userContext.userName || 'Commander'}
- Active Goal: ${userContext.activeGoalTitle ? `${userContext.activeGoalTitle} (${userContext.activeGoalCategory})` : 'None selected'}
- Target Outcome: ${userContext.activeGoalOutcome || 'Not specified'}
- Next Pending Task: ${userContext.nextTaskTitle || 'None'}

Return ONLY valid JSON matching this schema:
{
  "reply": "Markdown-formatted helpful answer with **bold headings** and - bullets",
  "category": "Short 2-4 word domain category matching the query & task",
  "urgency": "routine" | "monitor" | "urgent",
  "follow_up_questions": ["Follow-up 1", "Follow-up 2", "Follow-up 3"],
  "recommended_habit": {
    "title": "Actionable 1-line daily step",
    "time_estimate_mins": 20,
    "is_keystone": true
  } // or null if not applicable
}`;

  const formattedHistory = (history || []).slice(-8).map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        ...formattedHistory,
        { role: 'user', parts: [{ text: message }] }
      ],
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini Health API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textContent) throw new Error('Empty response from Gemini Health Chat');

  const parsed = JSON.parse(textContent);
  return {
    reply: parsed.reply || 'Here is general health guidance for your question. Please consult a healthcare professional for personalized medical advice.',
    category: parsed.category || 'General Health',
    urgency: ['routine', 'monitor', 'urgent'].includes(parsed.urgency) ? parsed.urgency : 'routine',
    follow_up_questions: Array.isArray(parsed.follow_up_questions) ? parsed.follow_up_questions.slice(0, 3) : [],
    recommended_habit: parsed.recommended_habit && parsed.recommended_habit.title ? parsed.recommended_habit : null
  };
}

function buildOfflineHealthResponse(message, userContext) {
  const matched = HEALTH_KNOWLEDGE_TOPICS.find((topic) => topic.keywords.test(message));
  if (matched) {
    return {
      reply: matched.reply,
      category: matched.category,
      urgency: matched.urgency,
      follow_up_questions: matched.follow_up_questions,
      recommended_habit: matched.recommended_habit
    };
  }

  const goalTitle = userContext.activeGoalTitle || '';
  const goalCat = (userContext.activeGoalCategory || '').toLowerCase();
  const nextTask = userContext.nextTaskTitle || '';
  const firstName = userContext.userName ? userContext.userName.split(' ')[0] : '';

  const isCulinaryGoal = goalCat === 'culinary' || /chef|cook|culinary|recipe|gastronomy|michelin|pastry/i.test(goalTitle);
  const isTradingGoal = goalCat === 'finance' || /trad|crypto|chart|wealth|stock|invest|debt|budget/i.test(goalTitle);
  const isStudyGoal = goalCat === 'exam' || /exam|study|upsc|sat|cfa|book|language|speak/i.test(goalTitle);
  const isHealthGoal = goalCat === 'fitness' || /weight|kg|muscle|sleep|health|fitness|marathon|detox|procrastinat|burnout/i.test(goalTitle);

  if (isCulinaryGoal) {
    return {
      reply: [
        `**TasklerAI Executive Chef Copilot — ${goalTitle || '100 Recipes in 100 Days'}**`,
        `Ready to guide your culinary workflow${firstName ? `, ${firstName}` : ''}! TasklerAI keeps you on your defined timeline with daily mise en place discipline, restaurant techniques, and plating precision.`,
        '',
        ...(nextTask ? [`**Today's Scheduled Recipe / Step:** ${nextTask}`, ''] : []),
        '**How I Guide Your Chef Workflow:**',
        '- **Escoffier & Sauces:** Step-by-step ratios for Béchamel, Velouté, Espagnole, Sauce Tomate, and Hollandaise.',
        '- **Mise en Place & Timing:** How to prep aromatics, stocks, and proteins before turning on the heat.',
        '- **Global Techniques:** Risotto mantecatura, sushi shari vinegar ratio, dum biryani sealing, and pastry lamination.',
        '',
        '_Add a Gemini API key in Settings anytime for live custom ingredient substitutions and plating critiques._'
      ].join('\n'),
      category: 'TasklerAI Chef Workflow',
      urgency: 'routine',
      follow_up_questions: [
        'Walk me through mise en place for today’s recipe step by step',
        'Explain the 5 Escoffier mother sauces and temperatures',
        'How do I finish dishes on time like a Michelin line cook?'
      ],
      recommended_habit: {
        title: '15-min Knife Prep & Station Mise en Place before cooking',
        time_estimate_mins: 15,
        is_keystone: true
      }
    };
  }

  if (isTradingGoal) {
    return {
      reply: [
        `**Task-Aware AI Assistant — ${goalTitle || 'Trading & Crypto Desk'}**`,
        `Ready to help${firstName ? `, ${firstName}` : ''}! Ask me anything about chart patterns, RSI/MACD/EMA indicators, crypto market structure, risk sizing, or your next roadmap step.`,
        '',
        ...(nextTask ? [`**Your Next Priority Maneuver:** ${nextTask}`, ''] : []),
        '**Quick Ways I Can Assist Right Now:**',
        '- **Indicators & Charts:** Explain how to combine Support/Resistance, 50/200 EMA trend bias, VWAP, and RSI divergence.',
        '- **Risk & Position Sizing:** Calculate exact lot/crypto sizing using the 1% risk rule and stop-loss invalidation.',
        '- **Trading Psychology:** Build pre-market checklists and eliminate FOMO or revenge trading.',
        '',
        '_Educational analysis only. Add a Gemini API key in Settings for live open-ended Gemini 2.5 Flash reasoning._'
      ].join('\n'),
      category: 'Trading & Crypto AI',
      urgency: 'routine',
      follow_up_questions: [
        'Explain RSI, MACD, and EMA confluence on a 4H chart',
        'How do I calculate 1% position sizing with a stop-loss?',
        'What daily discipline prevents FOMO trading?'
      ],
      recommended_habit: {
        title: 'Mark Daily S/R levels & log 10 historical chart setups',
        time_estimate_mins: 30,
        is_keystone: true
      }
    };
  }

  if (isStudyGoal) {
    return {
      reply: [
        `**Task-Aware AI Tutor — ${goalTitle || 'Academic & Study Discipline'}**`,
        `I am tuned to your active study mission${firstName ? `, ${firstName}` : ''}. Ask me to break down concepts, design study sprints, or sharpen retention.`,
        '',
        ...(nextTask ? [`**Your Next Keystone Study Block:** ${nextTask}`, ''] : []),
        '**Study Strategies Ready to Deploy:**',
        '- **Active Recall & Feynman Drills:** Turn passive book reading into blank-page retrieval.',
        '- **Spaced Repetition & Error Logs:** Capture every mock-paper mistake and re-test 48h later.',
        '- **Deep Focus Blocks:** Structured 50/10 distraction-free sessions.',
        '',
        '_Tip: Connect a Gemini API key in Settings anytime to solve custom subject problems interactively._'
      ].join('\n'),
      category: 'Study & Exam AI Tutor',
      urgency: 'routine',
      follow_up_questions: [
        'Design a 90-minute active recall + Feynman study block',
        'How should I organize my mock exam Error Journal?',
        'How do I overcome procrastination before hard textbook chapters?'
      ],
      recommended_habit: {
        title: '50-min distraction-free Active Recall sprint + Error Log',
        time_estimate_mins: 45,
        is_keystone: true
      }
    };
  }

  if (isHealthGoal) {
    return {
      reply: [
        `**Task-Aware Health & Performance AI — ${goalTitle}**`,
        `Hello${firstName ? ` ${firstName}` : ''}! I am synced with your active health & physique goal. Ask anything about muscular hypertrophy, fat loss, recovery, sleep, symptoms, or nutrition.`,
        '',
        ...(nextTask ? [`**Your Next Priority Action:** ${nextTask}`, ''] : []),
        '**How I Can Support You:**',
        '- **Muscular & Strength Care:** Progressive overload, 1.6g/kg protein targets, joint-friendly circuits, and recovery.',
        '- **Symptoms & Wellness:** Headaches, fatigue, sleep architecture, digestion, back/neck stiffness, and red-flag guidance.',
        '- **Habit Calibration:** Add any suggested recovery or nutrition step directly to your roadmap.',
        '',
        '_Educational guidance only — consult a physician for medical diagnosis or emergencies._'
      ].join('\n'),
      category: 'Health & Performance AI',
      urgency: 'routine',
      follow_up_questions: [
        'Build a high-protein meal structure for fat loss & muscle',
        'I have a headache and feel fatigued — what helps?',
        'How can I improve deep sleep and overnight recovery?'
      ],
      recommended_habit: {
        title: 'Hit 30g breakfast protein + 8,000 steps + 2.5L water',
        time_estimate_mins: 25,
        is_keystone: true
      }
    };
  }

  const greetingMatch = /^(hi|hello|hey|good\s*(morning|afternoon|evening)|help)\b/i.test(message.trim());
  const prefix = greetingMatch
    ? `Hello${firstName ? ` ${firstName}` : ''}! I am **Taskler AI** — your Gemini/ChatGPT-style assistant tailored to **${goalTitle || 'your goals & daily tasks'}**.`
    : `**Taskler AI Response for "${message.trim().slice(0, 80)}"**`;

  return {
    reply: [
      prefix,
      '',
      ...(nextTask ? [`**Current Next Step in Your Roadmap:** ${nextTask}`, ''] : []),
      'TasklerAI is engineered to help you **complete every task and goal you set within your defined timeline** using daily discipline, guided workflows, and zero-friction micro-steps.',
      '',
      '**Workflows & Guidance Ready Now:**',
      '- **Goal Deadline & Discipline:** Daily time-boxed sprints, streak protection, and pace rebalancing when life interrupts.',
      '- **World-Struggle Missions:** Break procrastination & phone addiction, become debt-free, speak fluently, master 100 chef recipes, or rebuild sleep & energy.',
      '- **Health, Studies & Trading:** Recovery care, active recall drills, and 1% risk-rule chart discipline.',
      '',
      '_Tip: Add a Google Gemini API key in Settings for unlimited open-ended generative AI conversations._'
    ].join('\n'),
    category: goalTitle ? `${goalCat.toUpperCase() || 'TASK'} AI Copilot` : 'Taskler AI Copilot',
    urgency: 'routine',
    follow_up_questions: [
      'What should I prioritize next on my active goal?',
      'Explain how to stay consistent with daily micro-habits',
      'Give me a focused 45-minute execution plan for today'
    ],
    recommended_habit: {
      title: 'Execute 1 focused 30-min keystone sprint on active goal',
      time_estimate_mins: 30,
      is_keystone: true
    }
  };
}

export async function answerHealthQuery(message, history = [], userContext = {}) {
  // 1. Emergency triage check always runs first
  const emergency = checkEmergencyRedFlags(message);
  if (emergency) {
    return emergency;
  }

  // 2. Try Gemini API if configured
  const settingKey = get(`SELECT value FROM settings WHERE key = 'gemini_api_key'`);
  const apiKey = settingKey?.value || process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim() !== '') {
    try {
      return await callGeminiHealthChat(apiKey.trim(), message, history, userContext);
    } catch (err) {
      console.warn('Gemini Health Chat failed, falling back to built-in health engine:', err.message);
    }
  }

  // 3. Built-in clinical-wellness knowledge engine fallback
  return buildOfflineHealthResponse(message, userContext);
}
