// ============================
//  Skincare & Body Discipline JS
// ============================
if (!requireProfile()) {}
const profile = FT.getProfile();

const DISCIPLINE_ITEMS = [
  { id:'wake6', icon:'⏰', name:'Wake up 6 AM', time:'6:00 AM' },
  { id:'water_wake', icon:'💧', name:'Warm water on waking', time:'6:00 AM' },
  { id:'exercise_morning', icon:'🏃', name:'Morning exercise', time:'6:30 AM' },
  { id:'morning_skincare', icon:'🌸', name:'Morning skincare', time:'7:30 AM' },
  { id:'sunscreen', icon:'☀️', name:'Apply sunscreen SPF50+', time:'7:45 AM' },
  { id:'healthy_breakfast', icon:'🥣', name:'Healthy breakfast', time:'8:00 AM' },
  { id:'water_8', icon:'💧', name:'8 glasses water target', time:'All day' },
  { id:'steps_goal', icon:'👟', name:'Step goal achieved', time:'All day' },
  { id:'lunch_balanced', icon:'🍱', name:'Balanced lunch', time:'1:00 PM' },
  { id:'evening_exercise', icon:'💪', name:'Evening workout', time:'6:00 PM' },
  { id:'no_junk', icon:'🚫', name:'No junk food today', time:'All day' },
  { id:'hair_oil', icon:'💆', name:'Hair oiling (3x/week)', time:'Evening' },
  { id:'evening_skincare', icon:'🌙', name:'Evening skincare', time:'9:00 PM' },
  { id:'no_screen', icon:'📵', name:'Screen-free by 9:30 PM', time:'9:30 PM' },
  { id:'meditation', icon:'🧘', name:'5-min meditation', time:'Anytime' },
  { id:'sleep_10', icon:'💤', name:'Sleep by 10 PM', time:'10:00 PM' },
];

const GUIDE_DATA = {
  morning: [
    { time:'5:45 AM', icon:'💧', title:'Wake Up + Warm Water', desc:'Drink 1 glass warm water with lemon. Flushes toxins, kick-starts metabolism.' },
    { time:'6:00 AM', icon:'🧘', title:'Oil Pulling (optional)', desc:'1 tbsp coconut oil, swish 10–15 mins. Good for oral health and skin glow.' },
    { time:'6:15 AM', icon:'🏃', title:'Cardio / Walk', desc:'30 mins brisk walk, jog, or dance. Best time to burn fat (fasted state).' },
    { time:'7:00 AM', icon:'🚿', title:'Cool Shower', desc:'End with 30 seconds cold water — boosts circulation and reduces inflammation.' },
    { time:'7:15 AM', icon:'🌸', title:'Morning Skincare', desc:'Cleanser → Toner → Vitamin C serum → Moisturizer → SPF 50+ (non-negotiable!)' },
    { time:'7:45 AM', icon:'🥣', title:'Breakfast', desc:'High protein: eggs, paneer, sprouts, oats. Avoid maida, sugar, fried foods.' },
    { time:'8:30 AM', icon:'💊', title:'Vitamins / Supplements', desc:'Iron, B12, Vitamin D if prescribed. Take with food.' },
  ],
  afternoon: [
    { time:'10:00 AM', icon:'🍎', title:'Mid-Morning Snack', desc:'1 fruit + 5 almonds. Keeps blood sugar stable and reduces overeating at lunch.' },
    { time:'12:00 PM', icon:'☀️', title:'Sunscreen Reapply', desc:'If outdoors, reapply SPF every 2 hours. Sun damage causes premature aging.' },
    { time:'1:00 PM', icon:'🍱', title:'Balanced Lunch', desc:'Half plate veggies + quarter protein (dal, chicken, tofu) + quarter carbs (rice/roti).' },
    { time:'2:00 PM', icon:'🚶', title:'Post-Lunch Walk', desc:'10-min slow walk. Helps digestion and reduces blood sugar spike.' },
    { time:'3:30 PM', icon:'☕', title:'Green Tea / Lemon Water', desc:'Antioxidants, boosts metabolism. Avoid coffee after 2 PM.' },
    { time:'4:00 PM', icon:'🌿', title:'Light Snack', desc:'Roasted chana, cucumber, carrot sticks, or fox nuts (makhana).' },
  ],
  evening: [
    { time:'5:30 PM', icon:'🌆', title:'Evening Walk / Steps', desc:'Hit your step goal. Even 20 mins of walking counts for calorie burn.' },
    { time:'6:00 PM', icon:'💪', title:'Strength Training', desc:'3x/week: squats, lunges, planks, push-ups. Builds lean muscle, burns more at rest.' },
    { time:'7:30 PM', icon:'🌙', title:'Light Dinner', desc:'Eat by 7:30 PM max. Soup, salad, grilled protein. No heavy carbs at night.' },
    { time:'8:30 PM', icon:'🛁', title:'Relaxing Bath', desc:'Warm bath with epsom salt 2x/week. Reduces cortisol (stress hormone).' },
    { time:'9:00 PM', icon:'✨', title:'Evening Skincare', desc:'Double cleanse → Toner → Retinol or Niacinamide serum → Heavy moisturizer.' },
    { time:'9:30 PM', icon:'📵', title:'Digital Detox', desc:'No phone/screen. Blue light disrupts melatonin. Read a book instead.' },
    { time:'10:00 PM', icon:'💤', title:'Sleep', desc:'7–8 hours is non-negotiable for weight loss. Sleep deprivation increases hunger hormones.' },
  ],
  skin: [
    { time:'Morning', icon:'🧴', title:'Cleanser', desc:'Gentle foam or gel cleanser. Never skip — removes overnight sebum and bacteria.' },
    { time:'Morning', icon:'💦', title:'Toner', desc:'Hydrating toner (rose water or niacinamide). Preps skin to absorb serums better.' },
    { time:'Morning', icon:'🍊', title:'Vitamin C Serum', desc:'Brightens skin, fights hyperpigmentation, boosts collagen. Apply before moisturizer.' },
    { time:'Morning', icon:'💧', title:'Moisturizer', desc:'Even oily skin needs moisture! Gel-based for oily, cream for dry.' },
    { time:'Morning', icon:'☀️', title:'SPF 50+ Sunscreen', desc:'THE most anti-aging product ever. Apply daily, rain or shine, indoors or out.' },
    { time:'Evening', icon:'🌿', title:'Oil Cleanse / Micellar Water', desc:'Remove sunscreen and makeup first. Massage with cleansing oil for 60 seconds.' },
    { time:'Evening', icon:'🫧', title:'Second Cleanse', desc:'Foam cleanser removes remaining impurities. "Double cleanse" is the K-beauty secret.' },
    { time:'Evening', icon:'🌙', title:'Treatment Serum', desc:'Retinol (anti-aging), Niacinamide (pores, oil control), or Salicylic acid (acne). Pick ONE.' },
    { time:'Evening', icon:'🛡️', title:'Heavy Night Cream', desc:'Skin repairs at night. Rich moisturizer or sleeping mask locks in all actives.' },
    { time:'Weekly', icon:'✨', title:'Exfoliation (2x/week)', desc:'AHA/BHA chemical exfoliant or gentle scrub. Removes dead skin, reveals glow.' },
    { time:'Weekly', icon:'🍯', title:'Face Mask (1–2x/week)', desc:'Clay mask for oily skin, sheet mask or honey mask for dry/dull skin.' },
  ],
  hair: [
    { time:'3x/week', icon:'🫙', title:'Hair Oiling', desc:'Coconut oil + castor oil mix. Apply 2 hours before wash or leave overnight. Promotes growth.' },
    { time:'Wash days', icon:'🚿', title:'Scalp Massage', desc:'5 minutes of scalp massage increases blood flow and stimulates hair follicles.' },
    { time:'Post wash', icon:'🌬️', title:'Air Dry First', desc:'Let hair air dry 80% before using heat tools. Always use heat protectant.' },
    { time:'Weekly', icon:'🧴', title:'Deep Conditioning', desc:'Hair mask or conditioner 5–10 minutes. Focus on ends, not roots.' },
    { time:'Daily', icon:'💧', title:'Hydration for Hair', desc:'Drinking 8 glasses of water directly affects hair moisture and growth.' },
    { time:'Diet', icon:'🥚', title:'Protein Intake', desc:'Hair is 95% protein. Eat eggs, lentils, paneer, nuts for strong hair.' },
    { time:'Avoid', icon:'🚫', title:'Habits to Quit', desc:'Tight hairstyles daily, hot showers, skipping trims, rubbing wet hair with towel.' },
  ],
  mental: [
    { time:'6:00 AM', icon:'🧘', title:'Morning Meditation', desc:'5–10 mins breathing or guided meditation. Sets a calm tone for the day.' },
    { time:'Anytime', icon:'📓', title:'Gratitude Journal', desc:'Write 3 things you\'re grateful for. Shifts mindset from lack to abundance.' },
    { time:'Anytime', icon:'🎵', title:'Music / Movement', desc:'Dance, sing, listen to your favorite songs. Instant mood booster.' },
    { time:'Daily', icon:'📵', title:'Social Media Limits', desc:'Max 30 mins/day of scrolling. Set app timers. Comparison kills motivation.' },
    { time:'Weekly', icon:'🌿', title:'Nature Time', desc:'Walk in a park or green space. Studies show 20 mins reduces cortisol significantly.' },
    { time:'Daily', icon:'💬', title:'Positive Self-Talk', desc:'Replace "I can\'t" with "I\'m learning to." Progress over perfection.' },
    { time:'Weekly', icon:'👯', title:'Social Connection', desc:'Talk to friends/family. Loneliness increases cortisol and emotional eating.' },
    { time:'Evening', icon:'📚', title:'Read Before Sleep', desc:'10–20 pages of a book. Better than scrolling — reduces anxiety, improves sleep.' },
  ]
};

function init() {
  document.getElementById('userNameDisplay').textContent = profile.name;
  renderMorningRoutine();
  renderEveningRoutine();
  renderDisciplineGrid();
  showGuide('morning');
  renderSkinLogHistory();
}

function renderMorningRoutine() {
  const steps = FT.getSkinRoutineSteps();
  const today = FT.todayStr();
  const dayData = FT.getDay(today);
  const checks = dayData.checklist || {};
  const el = document.getElementById('morningRoutine');
  if (!el) return;
  el.innerHTML = steps.morning.map((step,i) => `
    <div class="routine-check-item ${checks[`sk_m_${i}`]?'done':''}" id="skcm_${i}">
      <input type="checkbox" id="skm_${i}" ${checks[`sk_m_${i}`]?'checked':''} onchange="toggleSkinCheck('morning',${i})" />
      <label for="skm_${i}">${step}</label>
      <button class="routine-check-del" onclick="deleteRoutineStep('morning',${i})">✕</button>
    </div>
  `).join('') || '<div class="empty-state">Add your morning steps</div>';
}

function renderEveningRoutine() {
  const steps = FT.getSkinRoutineSteps();
  const today = FT.todayStr();
  const dayData = FT.getDay(today);
  const checks = dayData.checklist || {};
  const el = document.getElementById('eveningRoutine');
  if (!el) return;
  el.innerHTML = steps.evening.map((step,i) => `
    <div class="routine-check-item ${checks[`sk_e_${i}`]?'done':''}" id="skce_${i}">
      <input type="checkbox" id="ske_${i}" ${checks[`sk_e_${i}`]?'checked':''} onchange="toggleSkinCheck('evening',${i})" />
      <label for="ske_${i}">${step}</label>
      <button class="routine-check-del" onclick="deleteRoutineStep('evening',${i})">✕</button>
    </div>
  `).join('') || '<div class="empty-state">Add your evening steps</div>';
}

function toggleSkinCheck(type, idx) {
  const today = FT.todayStr();
  const dayData = FT.getDay(today);
  if (!dayData.checklist) dayData.checklist = {};
  const key = `sk_${type[0]}_${idx}`;
  dayData.checklist[key] = !dayData.checklist[key];
  FT.saveDay(today, dayData);
  type === 'morning' ? renderMorningRoutine() : renderEveningRoutine();
}

function addRoutineStep(type) {
  const inp = document.getElementById(`new${type.charAt(0).toUpperCase()+type.slice(1)}Step`);
  const val = inp.value.trim();
  if (!val) return;
  const steps = FT.getSkinRoutineSteps();
  steps[type].push(val);
  FT.saveSkinRoutineSteps(steps);
  inp.value = '';
  type === 'morning' ? renderMorningRoutine() : renderEveningRoutine();
  FT.showToast('Step added ✨');
}

function deleteRoutineStep(type, idx) {
  const steps = FT.getSkinRoutineSteps();
  steps[type].splice(idx, 1);
  FT.saveSkinRoutineSteps(steps);
  type === 'morning' ? renderMorningRoutine() : renderEveningRoutine();
}

function renderDisciplineGrid() {
  const today = FT.todayStr();
  const dayData = FT.getDay(today);
  const checks = dayData.checklist || {};
  const el = document.getElementById('disciplineGrid');
  if (!el) return;
  el.innerHTML = DISCIPLINE_ITEMS.map(item => `
    <div class="discipline-item ${checks[item.id]?'done':''}" onclick="toggleDiscipline('${item.id}')">
      <span class="disc-icon">${item.icon}</span>
      <span class="disc-name">${item.name}</span>
      <span class="disc-time">${item.time}</span>
      <div class="disc-check">${checks[item.id]?'✓':''}</div>
    </div>
  `).join('');
}

function toggleDiscipline(id) {
  const today = FT.todayStr();
  const dayData = FT.getDay(today);
  if (!dayData.checklist) dayData.checklist = {};
  dayData.checklist[id] = !dayData.checklist[id];
  FT.saveDay(today, dayData);
  renderDisciplineGrid();
  FT.showToast(dayData.checklist[id] ? '✅ Done!' : 'Unchecked');
}

function showGuide(section) {
  document.querySelectorAll('.guide-tab').forEach(t=>t.classList.remove('active'));
  event.target.classList.add('active');
  const data = GUIDE_DATA[section] || [];
  const el = document.getElementById('guideContent');
  if (!el) return;
  el.innerHTML = `<div class="guide-section active">` +
    data.map(e=>`
      <div class="guide-entry">
        <span class="guide-time">${e.time}</span>
        <span class="guide-icon">${e.icon}</span>
        <div class="guide-info">
          <div class="guide-title">${e.title}</div>
          <div class="guide-desc">${e.desc}</div>
        </div>
      </div>
    `).join('') +
  `</div>`;
}

function saveSkinLog() {
  const mood = document.querySelector('input[name="skinMood"]:checked')?.value || 'normal';
  const note = document.getElementById('skinNote').value.trim();
  const today = FT.todayStr();
  const dayData = FT.getDay(today);
  dayData.skinLog = { mood, note, date: today };
  FT.saveDay(today, dayData);
  document.getElementById('skinNote').value = '';
  FT.showToast('Skin log saved 🌸');
  renderSkinLogHistory();
}

function renderSkinLogHistory() {
  const el = document.getElementById('skinLogHistory');
  if (!el) return;
  const days = FT.getAllDays().filter(d=>d.skinLog).reverse().slice(0,10);
  if (!days.length) { el.innerHTML='<div class="empty-state">No skin logs yet. Start tracking your skin journey! 🌸</div>'; return; }
  const moodEmoji = { glowing:'✨', normal:'😊', dull:'😕', breakout:'😰', oily:'💧', dry:'🏜️' };
  el.innerHTML = days.map(d=>`
    <div class="skin-log-entry">
      <div class="skin-log-date">📅 ${FT.formatDate(d.date)}</div>
      <div class="skin-log-mood">${moodEmoji[d.skinLog.mood]||''} ${d.skinLog.mood}</div>
      ${d.skinLog.note ? `<div class="skin-log-note">${d.skinLog.note}</div>` : ''}
    </div>
  `).join('');
}

init();
