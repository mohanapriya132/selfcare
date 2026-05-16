// ============================
//  FitTrack — Storage Utilities
// ============================

const FT = {
  // ---- Profile ----
  getProfile() { return JSON.parse(localStorage.getItem('ft_profile') || 'null'); },
  saveProfile(data) { localStorage.setItem('ft_profile', JSON.stringify(data)); },

  // ---- Day data ----
  _dayKey(dateStr) { return `ft_day_${dateStr}`; },
  getDay(dateStr) {
    return JSON.parse(localStorage.getItem(this._dayKey(dateStr)) || 'null') || {
      date: dateStr, weight: null, foods: [], steps: 0, water: 0,
      exercises: [], measurements: {}, mood: 'good', notes: '',
      skinLog: null, checklist: {}, skinRoutine: { morning: [], evening: [] }, dayComplete: false
    };
  },
  saveDay(dateStr, data) { localStorage.setItem(this._dayKey(dateStr), JSON.stringify(data)); },

  // ---- All days (for progress) ----
  getAllDays() {
    const days = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('ft_day_')) {
        try { days.push(JSON.parse(localStorage.getItem(k))); } catch(e){}
      }
    }
    return days.sort((a,b)=>a.date.localeCompare(b.date));
  },

  // ---- Diet plans ----
  getDietPlans() { return JSON.parse(localStorage.getItem('ft_diet_plans') || '[]'); },
  saveDietPlan(plan) {
    const plans = this.getDietPlans();
    plans.unshift(plan);
    if (plans.length > 20) plans.pop();
    localStorage.setItem('ft_diet_plans', JSON.stringify(plans));
  },
  deleteDietPlan(idx) {
    const plans = this.getDietPlans();
    plans.splice(idx, 1);
    localStorage.setItem('ft_diet_plans', JSON.stringify(plans));
  },

  // ---- Skin routines (persistent steps) ----
  getSkinRoutineSteps() {
    return JSON.parse(localStorage.getItem('ft_skin_routines') || 'null') || {
      morning: ['Cleanser', 'Toner', 'Moisturizer', 'Sunscreen SPF 50+'],
      evening: ['Makeup removal / Oil cleanse', 'Foam cleanser', 'Serum / Treatment', 'Night cream']
    };
  },
  saveSkinRoutineSteps(data) { localStorage.setItem('ft_skin_routines', JSON.stringify(data)); },

  // ---- Helpers ----
  todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  },
  formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
  },
  formatShortDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day:'numeric', month:'short' });
  },
  shiftDate(dateStr, delta) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + delta);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  },

  // ---- BMR / Calories ----
  calcBMR(profile) {
    if (!profile) return 1800;
    const { weight, height, age, gender } = profile;
    // Mifflin-St Jeor
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    if (gender === 'female') bmr -= 161; else bmr += 5;
    const actMap = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };
    return Math.round(bmr * (actMap[profile.activity] || 1.375));
  },
  calcBMI(weight, height) {
    const h = height / 100;
    return (weight / (h * h)).toFixed(1);
  },
  stepsToCalories(steps) { return Math.round(steps * 0.04); },
  exMinsToCalories(mins) { return Math.round(mins * 7); }, // ~avg 7kcal/min

  // ---- Toast ----
  showToast(msg, color) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.style.background = color || 'var(--accent)';
    t.style.color = color ? '#fff' : '#0d0f14';
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
  }
};

// Auth guard — redirect to onboarding if no profile
function requireProfile() {
  if (!FT.getProfile()) { window.location.href = 'index.html'; return false; }
  return true;
}
