// ============================
//  Dashboard JS
// ============================
if (!requireProfile()) {}

let currentDate = FT.todayStr();
const profile = FT.getProfile();

// ---- Init ----
function init() {
  renderDateNav();
  renderGreeting();
  renderUserChip();
  renderStats();
  renderRings();
  renderFoodLog();
  renderWaterDots();
  renderRoutineTimeline();
  renderChecklist();
  renderBurnInfo();
}

function renderUserChip() {
  const el = document.getElementById('userNameDisplay');
  if (el) el.textContent = profile.name;
}

// ---- Date Navigation ----
function renderDateNav() {
  const today = FT.todayStr();
  document.getElementById('dateValue').textContent = FT.formatDate(currentDate);
  document.getElementById('dateLabel').textContent = currentDate === today ? 'Today' : currentDate === FT.shiftDate(today,-1) ? 'Yesterday' : 'Past Day';
  const nextBtn = document.getElementById('nextDateBtn');
  if (nextBtn) nextBtn.disabled = currentDate >= today;
}

function shiftDate(delta) {
  const today = FT.todayStr();
  const candidate = FT.shiftDate(currentDate, delta);
  if (candidate > today) return;
  currentDate = candidate;
  init();
}

function goToday() {
  currentDate = FT.todayStr();
  init();
}

// ---- Greeting ----
function renderGreeting() {
  const hour = new Date().getHours();
  let greeting, emoji;
  if (hour < 12) { greeting = `Good Morning, ${profile.name}!`; emoji = '🌅'; }
  else if (hour < 17) { greeting = `Good Afternoon, ${profile.name}!`; emoji = '☀️'; }
  else if (hour < 21) { greeting = `Good Evening, ${profile.name}!`; emoji = '🌆'; }
  else { greeting = `Rest Well, ${profile.name}!`; emoji = '🌙'; }

  const dayData = FT.getDay(currentDate);
  const goal = FT.calcBMR(profile);
  const cals = dayData.foods.reduce((s,f)=>s+f.cal,0);
  let sub = "Let's crush today's goals 💪";
  if (dayData.dayComplete) sub = "Day complete! Amazing work ✦";
  else if (cals > goal * 0.8) sub = "You're nailing your nutrition today! 🥗";
  else if (dayData.steps >= profile.stepGoal) sub = "Step goal achieved! 🎉";

  document.getElementById('greetingText').textContent = greeting;
  document.getElementById('greetingSubtext').textContent = sub;
  document.getElementById('greetingEmoji').textContent = emoji;
}

// ---- Stats ----
function renderStats() {
  const dayData = FT.getDay(currentDate);
  const goal = FT.calcBMR(profile);
  const cals = dayData.foods.reduce((s,f)=>s+f.cal,0);
  const stepGoal = profile.stepGoal || 8000;

  // Weight
  const wEl = document.getElementById('currentWeightStat');
  if (wEl) wEl.textContent = dayData.weight || profile.weight;
  const tEl = document.getElementById('targetWeightStat');
  if (tEl) tEl.textContent = profile.target;

  // Weight delta (vs start)
  const delta = dayData.weight ? (dayData.weight - profile.startWeight).toFixed(1) : null;
  const dEl = document.getElementById('weightDelta');
  if (dEl && delta !== null) {
    dEl.textContent = delta > 0 ? `+${delta} kg from start` : `${delta} kg lost`;
    dEl.className = 'stat-delta ' + (delta <= 0 ? 'positive' : 'negative');
  }

  // Target progress
  const tp = document.getElementById('targetProgress');
  const curW = dayData.weight || profile.weight;
  const toGo = (curW - profile.target).toFixed(1);
  if (tp) {
    tp.textContent = toGo > 0 ? `${toGo} kg to go` : '🎉 Goal reached!';
    tp.className = 'stat-delta ' + (toGo <= 0 ? 'positive' : '');
  }

  // Calories
  const cEl = document.getElementById('calorieStat');
  if (cEl) cEl.textContent = cals;
  const cgEl = document.getElementById('calorieGoal');
  if (cgEl) cgEl.textContent = goal;
  const cdEl = document.getElementById('calorieDelta');
  if (cdEl) {
    const rem = goal - cals;
    cdEl.textContent = rem > 0 ? `${rem} kcal remaining` : `${Math.abs(rem)} kcal over`;
    cdEl.className = 'stat-delta ' + (rem >= 0 ? '' : 'negative');
  }

  // Steps
  const sEl = document.getElementById('stepStat');
  if (sEl) sEl.textContent = (dayData.steps||0).toLocaleString();
  const sgEl = document.getElementById('stepGoalDisplay');
  if (sgEl) sgEl.textContent = stepGoal.toLocaleString();
  const spEl = document.getElementById('stepPercent');
  if (spEl) {
    const pct = Math.round((dayData.steps||0)/stepGoal*100);
    spEl.textContent = `${pct}% of goal`;
    spEl.className = 'stat-delta ' + (pct >= 100 ? 'positive' : '');
  }
}

// ---- Rings ----
function renderRings() {
  const dayData = FT.getDay(currentDate);
  const goal = FT.calcBMR(profile);
  const cals = dayData.foods.reduce((s,f)=>s+f.cal,0);
  const steps = dayData.steps || 0;
  const water = dayData.water || 0;
  const stepGoal = profile.stepGoal || 8000;

  setRing('calorieRing', 'caloriePct', Math.min(cals/goal*100, 100));
  setRing('stepRing', 'stepPct', Math.min(steps/stepGoal*100, 100));
  setRing('waterRing', 'waterPct', Math.min(water/8*100, 100));

  // Overall daily %
  const checks = [
    dayData.weight !== null,
    cals >= goal * 0.5,
    steps >= stepGoal * 0.5,
    water >= 4
  ];
  const goalPct = (checks.filter(Boolean).length / checks.length) * 100;
  setRing('goalRing', 'goalPct', goalPct);
}

function setRing(ringId, pctId, pct) {
  const circ = 251.2;
  const ring = document.getElementById(ringId);
  const pctEl = document.getElementById(pctId);
  if (ring) ring.setAttribute('stroke-dasharray', `${circ * pct / 100} ${circ}`);
  if (pctEl) pctEl.textContent = `${Math.round(pct)}%`;
}

// ---- Food Log ----
function logFood() {
  const name = document.getElementById('foodName').value.trim();
  const cal = parseInt(document.getElementById('foodCal').value);
  const meal = document.getElementById('foodMeal').value;
  if (!name || !cal || cal < 0) { FT.showToast('Enter food name & calories', '#eb5757'); return; }

  const dayData = FT.getDay(currentDate);
  dayData.foods.push({ id: Date.now(), name, cal, meal });
  FT.saveDay(currentDate, dayData);

  document.getElementById('foodName').value = '';
  document.getElementById('foodCal').value = '';
  FT.showToast(`${name} added — ${cal} kcal 🥗`);
  renderFoodLog(); renderStats(); renderRings(); renderBurnInfo();
}

function renderFoodLog() {
  const dayData = FT.getDay(currentDate);
  const list = document.getElementById('foodLogList');
  if (!list) return;

  if (!dayData.foods.length) {
    list.innerHTML = '<div class="empty-state">No food logged yet. Add your meals above! 🥗</div>';
  } else {
    list.innerHTML = dayData.foods.map(f => `
      <div class="food-log-item">
        <span class="food-log-name">${f.name}</span>
        <div class="food-log-meta">
          <span class="food-log-meal">${{breakfast:'☀️',lunch:'🌞',snack:'🌿',dinner:'🌙'}[f.meal]||''} ${f.meal}</span>
          <span class="food-log-cal">${f.cal} kcal</span>
          <button class="food-log-del" onclick="deleteFood(${f.id})">✕</button>
        </div>
      </div>
    `).join('');
  }

  const totalCal = dayData.foods.reduce((s,f)=>s+f.cal,0);
  const exBurn = (dayData.exercises||[]).reduce((s,e)=>s+FT.exMinsToCalories(e.mins||0),0);
  const stepBurn = FT.stepsToCalories(dayData.steps||0);
  const totalBurn = exBurn + stepBurn;
  const net = totalCal - totalBurn;

  const tcEl = document.getElementById('totalCalDisplay');
  const tbEl = document.getElementById('totalBurnDisplay');
  const nbEl = document.getElementById('netCalDisplay');
  if (tcEl) tcEl.textContent = totalCal;
  if (tbEl) tbEl.textContent = totalBurn;
  if (nbEl) { nbEl.textContent = net; nbEl.style.color = net > FT.calcBMR(profile) ? 'var(--accent4)' : 'var(--green)'; }
}

function deleteFood(id) {
  const dayData = FT.getDay(currentDate);
  dayData.foods = dayData.foods.filter(f => f.id !== id);
  FT.saveDay(currentDate, dayData);
  FT.showToast('Food removed');
  renderFoodLog(); renderStats(); renderRings(); renderBurnInfo();
}

// ---- Weight ----
function logWeight() {
  const w = parseFloat(document.getElementById('weightInput').value);
  if (!w || w < 20 || w > 300) { FT.showToast('Enter a valid weight', '#eb5757'); return; }
  const dayData = FT.getDay(currentDate);
  dayData.weight = w;
  FT.saveDay(currentDate, dayData);
  // Also update profile current weight
  const p = FT.getProfile();
  p.weight = w;
  FT.saveProfile(p);
  document.getElementById('weightInput').value = '';
  FT.showToast(`Weight logged: ${w} kg ⚖️`);
  renderStats(); renderRings(); renderBurnInfo();
}

// ---- Steps ----
function logSteps() {
  const s = parseInt(document.getElementById('stepsInput').value);
  if (!s || s < 0) { FT.showToast('Enter valid steps', '#eb5757'); return; }
  const dayData = FT.getDay(currentDate);
  dayData.steps = s;
  FT.saveDay(currentDate, dayData);
  document.getElementById('stepsInput').value = '';
  FT.showToast(`${s.toLocaleString()} steps logged 👟`);
  renderStats(); renderRings(); renderBurnInfo();
}

// ---- Water ----
function renderWaterDots() {
  const dayData = FT.getDay(currentDate);
  const water = dayData.water || 0;
  const wrap = document.getElementById('waterDots');
  if (!wrap) return;
  wrap.innerHTML = '';
  for (let i = 1; i <= 8; i++) {
    const dot = document.createElement('div');
    dot.className = 'water-dot' + (i <= water ? ' filled' : '');
    dot.innerHTML = '💧';
    dot.onclick = () => setWater(i);
    wrap.appendChild(dot);
  }
}

function setWater(count) {
  const dayData = FT.getDay(currentDate);
  dayData.water = dayData.water === count ? count - 1 : count;
  FT.saveDay(currentDate, dayData);
  renderWaterDots(); renderRings();
  FT.showToast(`💧 ${dayData.water} glasses logged`);
}

// ---- Exercise ----
function logExercise() {
  const name = document.getElementById('exerciseName').value.trim();
  const mins = parseInt(document.getElementById('exerciseMins').value);
  if (!name || !mins) { FT.showToast('Enter exercise & duration', '#eb5757'); return; }
  const dayData = FT.getDay(currentDate);
  if (!dayData.exercises) dayData.exercises = [];
  dayData.exercises.push({ id: Date.now(), name, mins, cal: FT.exMinsToCalories(mins) });
  FT.saveDay(currentDate, dayData);
  document.getElementById('exerciseName').value = '';
  document.getElementById('exerciseMins').value = '';
  FT.showToast(`${name} — ${mins} mins logged 🏋️`);
  renderBurnInfo(); renderFoodLog(); renderStats(); renderRings();
}

// ---- Measurements ----
function logMeasurements() {
  const waist = parseFloat(document.getElementById('measureWaist').value);
  const hip = parseFloat(document.getElementById('measureHip').value);
  const chest = parseFloat(document.getElementById('measureChest').value);
  const dayData = FT.getDay(currentDate);
  if (!dayData.measurements) dayData.measurements = {};
  if (waist) dayData.measurements.waist = waist;
  if (hip) dayData.measurements.hip = hip;
  if (chest) dayData.measurements.chest = chest;
  FT.saveDay(currentDate, dayData);
  FT.showToast('Measurements saved 📐');
  document.getElementById('measureWaist').value = '';
  document.getElementById('measureHip').value = '';
  document.getElementById('measureChest').value = '';
}

// ---- Burn Info ----
function renderBurnInfo() {
  const dayData = FT.getDay(currentDate);
  const bmr = FT.calcBMR(profile);
  const exBurn = (dayData.exercises||[]).reduce((s,e)=>s+FT.exMinsToCalories(e.mins||0),0);
  const stepBurn = FT.stepsToCalories(dayData.steps||0);
  const totalBurn = bmr + exBurn + stepBurn;

  const set = (id, val) => { const el=document.getElementById(id); if(el) el.textContent=val; };
  set('bmrVal', `${bmr} kcal/day`);
  set('exerciseBurnVal', `${exBurn} kcal`);
  set('stepBurnVal', `${stepBurn} kcal`);
  set('totalBurnVal', `${totalBurn} kcal`);

  // Days to goal
  const curW = dayData.weight || profile.weight;
  const deficit = totalBurn - dayData.foods.reduce((s,f)=>s+f.cal,0);
  if (deficit > 0 && curW > profile.target) {
    const kgToLose = curW - profile.target;
    const days = Math.round((kgToLose * 7700) / deficit);
    set('daysToGoal', `~${days} days`);
  } else if (curW <= profile.target) {
    set('daysToGoal', '🎉 Goal achieved!');
  } else {
    set('daysToGoal', 'Log meals & steps to estimate');
  }
}

// ---- Routine Timeline ----
const DAILY_ROUTINE = [
  { time:'6:00 AM', icon:'⏰', title:'Wake Up', desc:'Drink a glass of warm water', done: false },
  { time:'6:15 AM', icon:'🧘', title:'Morning Stretch / Yoga', desc:'10–15 mins light stretching', done: false },
  { time:'6:30 AM', icon:'🏃', title:'Cardio / Walk', desc:'30 mins brisk walk or run', done: false },
  { time:'7:15 AM', icon:'🚿', title:'Shower & Skincare', desc:'Morning skincare routine', done: false },
  { time:'7:45 AM', icon:'🥣', title:'Breakfast', desc:'High-protein, low-carb meal', done: false },
  { time:'10:00 AM', icon:'🍎', title:'Morning Snack', desc:'Fruit or nuts (150–200 kcal)', done: false },
  { time:'1:00 PM', icon:'🍱', title:'Lunch', desc:'Balanced meal with proteins & veggies', done: false },
  { time:'4:00 PM', icon:'☕', title:'Evening Snack', desc:'Green tea + light snack', done: false },
  { time:'6:00 PM', icon:'💪', title:'Strength Training', desc:'Optional — 30 mins workout', done: false },
  { time:'8:00 PM', icon:'🌙', title:'Dinner', desc:'Light, protein-rich dinner', done: false },
  { time:'9:30 PM', icon:'📵', title:'Screen-free Wind Down', desc:'No screens, relaxation time', done: false },
  { time:'10:00 PM', icon:'💤', title:'Bedtime', desc:'7–8 hours of quality sleep', done: false },
];

function renderRoutineTimeline() {
  const tl = document.getElementById('routineTimeline');
  if (!tl) return;
  const dayData = FT.getDay(currentDate);
  const checks = dayData.checklist || {};
  const hour = currentDate === FT.todayStr() ? new Date().getHours() : -1;
  const timeToHour = t => {
    const [h,m] = t.split(':'); const [hh] = m.split(' ');
    const h24 = t.includes('PM') && parseInt(h)!==12 ? parseInt(h)+12 : parseInt(h);
    return h24;
  };
  tl.innerHTML = DAILY_ROUTINE.slice(0,7).map((item,i) => {
    const done = checks[`routine_${i}`] || (hour > timeToHour(item.time));
    return `<div class="timeline-item">
      <span class="tl-time">${item.time}</span>
      <div class="tl-dot ${done?'done':''}"></div>
      <div class="tl-content">
        <div class="tl-title">${item.icon} ${item.title}</div>
        <div class="tl-desc">${item.desc}</div>
      </div>
    </div>`;
  }).join('');
}

// ---- Checklist ----
const CHECKLIST_ITEMS = [
  { id:'wakeup', label:'⏰ Wake up by 6 AM' },
  { id:'water_morning', label:'💧 Drink water on waking' },
  { id:'exercise', label:'🏃 Completed workout / walk' },
  { id:'breakfast', label:'🥣 Ate healthy breakfast' },
  { id:'steps', label:'👟 Reached step goal' },
  { id:'water_day', label:'💧 Drank 8 glasses water' },
  { id:'dinner_light', label:'🌙 Ate light dinner' },
  { id:'skincare', label:'✨ Completed skincare routine' },
  { id:'screen_off', label:'📵 Screens off by 9:30 PM' },
  { id:'sleep', label:'💤 In bed by 10 PM' },
];

function renderChecklist() {
  const cl = document.getElementById('dayChecklist');
  if (!cl) return;
  const dayData = FT.getDay(currentDate);
  const checks = dayData.checklist || {};
  cl.innerHTML = CHECKLIST_ITEMS.map(item => `
    <div class="check-item ${checks[item.id]?'done':''}" id="ci_${item.id}">
      <input type="checkbox" id="chk_${item.id}" ${checks[item.id]?'checked':''} onchange="toggleCheck('${item.id}')" />
      <label for="chk_${item.id}">${item.label}</label>
    </div>
  `).join('');
}

function toggleCheck(id) {
  const dayData = FT.getDay(currentDate);
  if (!dayData.checklist) dayData.checklist = {};
  dayData.checklist[id] = !dayData.checklist[id];
  FT.saveDay(currentDate, dayData);
  renderChecklist(); renderRings();
}

function markDayComplete() {
  const dayData = FT.getDay(currentDate);
  dayData.dayComplete = true;
  CHECKLIST_ITEMS.forEach(item => { dayData.checklist[item.id] = true; });
  FT.saveDay(currentDate, dayData);
  FT.showToast('🎉 Day marked complete! Great job!');
  renderChecklist(); renderRings(); renderGreeting();
}

function resetProfile() {
  if (confirm('Reset all data and go to setup? This cannot be undone.')) {
    // Clear all fittrack data
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('ft_')) keys.push(k);
    }
    keys.forEach(k => localStorage.removeItem(k));
    window.location.href = 'index.html';
  }
  return false;
}

// Run
init();
