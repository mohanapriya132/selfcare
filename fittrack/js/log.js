// ============================
//  Daily Log Page JS
// ============================
if (!requireProfile()) {}
const profile = FT.getProfile();
let currentDate = FT.todayStr();

function init() {
  document.getElementById('userNameDisplay').textContent = profile.name;
  renderDateNav();
  renderSummary();
  renderMealSections();
  renderExerciseLog();
  renderMeasurements();
  loadDayNotes();
}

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

function goToday() { currentDate = FT.todayStr(); init(); }

function renderSummary() {
  const dayData = FT.getDay(currentDate);
  const cals = dayData.foods?.reduce((s,f)=>s+f.cal,0)||0;
  document.getElementById('logWeight').textContent = dayData.weight || '—';
  document.getElementById('logCals').textContent = cals;
  document.getElementById('logSteps').textContent = (dayData.steps||0).toLocaleString();
  document.getElementById('logWater').textContent = dayData.water||0;
}

function renderMealSections() {
  const dayData = FT.getDay(currentDate);
  const meals = { breakfast:'☀️ Breakfast', lunch:'🌞 Lunch', snack:'🌿 Snack', dinner:'🌙 Dinner' };
  const el = document.getElementById('mealSections');
  if (!el) return;
  let html = '';
  for (const [key, label] of Object.entries(meals)) {
    const foods = (dayData.foods||[]).filter(f=>f.meal===key);
    const total = foods.reduce((s,f)=>s+f.cal,0);
    html += `<div class="meal-section">
      <div class="meal-header">${label} ${total>0?`— <span style="color:var(--accent)">${total} kcal</span>`:''}</div>
      ${foods.length ? foods.map(f=>`
        <div class="meal-item">
          <span class="meal-item-name">${f.name}</span>
          <div style="display:flex;gap:0.8rem;align-items:center">
            <span class="meal-item-cal">${f.cal} kcal</span>
            <button class="meal-item-del" onclick="deleteFoodLog(${f.id})">✕</button>
          </div>
        </div>
      `).join('') : '<div style="color:var(--text3);font-size:0.82rem;padding:0.3rem 0">Nothing logged</div>'}
    </div>`;
  }
  el.innerHTML = html;
}

function deleteFoodLog(id) {
  const dayData = FT.getDay(currentDate);
  dayData.foods = (dayData.foods||[]).filter(f=>f.id!==id);
  FT.saveDay(currentDate, dayData);
  renderMealSections(); renderSummary();
  FT.showToast('Food removed');
}

function renderExerciseLog() {
  const dayData = FT.getDay(currentDate);
  const el = document.getElementById('exerciseLog');
  if (!el) return;
  const exs = dayData.exercises||[];
  if (!exs.length) { el.innerHTML='<div class="empty-state">No exercises logged</div>'; return; }
  el.innerHTML = exs.map(e=>`
    <div class="exercise-item">
      <div>
        <div class="exercise-name">💪 ${e.name}</div>
        <div class="exercise-meta">${e.mins} mins · ~${e.cal||FT.exMinsToCalories(e.mins)} kcal burned</div>
      </div>
      <button class="exercise-del" onclick="deleteExercise(${e.id})">✕</button>
    </div>
  `).join('');
}

function deleteExercise(id) {
  const dayData = FT.getDay(currentDate);
  dayData.exercises = (dayData.exercises||[]).filter(e=>e.id!==id);
  FT.saveDay(currentDate, dayData);
  renderExerciseLog();
  FT.showToast('Exercise removed');
}

function renderMeasurements() {
  const dayData = FT.getDay(currentDate);
  const m = dayData.measurements||{};
  const set = (id,val) => { const el=document.getElementById(id); if(el) el.textContent=val||'—'; };
  set('mWaist', m.waist ? m.waist+' cm' : null);
  set('mHip', m.hip ? m.hip+' cm' : null);
  set('mChest', m.chest ? m.chest+' cm' : null);
  set('mArms', m.arms ? m.arms+' cm' : null);
  set('mThighs', m.thighs ? m.thighs+' cm' : null);
}

function loadDayNotes() {
  const dayData = FT.getDay(currentDate);
  const notesEl = document.getElementById('dayNotes');
  if (notesEl) notesEl.value = dayData.notes||'';
  if (dayData.mood) {
    const radio = document.querySelector(`input[name="dayMood"][value="${dayData.mood}"]`);
    if (radio) radio.checked = true;
  }
}

function saveDayNotes() {
  const dayData = FT.getDay(currentDate);
  dayData.notes = document.getElementById('dayNotes').value;
  dayData.mood = document.querySelector('input[name="dayMood"]:checked')?.value||'good';
  FT.saveDay(currentDate, dayData);
  FT.showToast('Notes saved 📝');
}

init();
