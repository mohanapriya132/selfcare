// ============================
//  Diet Plan — AI Integration
// ============================
if (!requireProfile()) {}

const profile = FT.getProfile();

function init() {
  document.getElementById('userNameDisplay').textContent = profile.name;
  renderSavedPlans();
  checkApiKey();
}

function checkApiKey() {
  const p = FT.getProfile();
  if (!p.apiKey) {
    document.getElementById('apiKeyWarning').classList.remove('hidden');
  }
}

async function generateDietPlan() {
  const p = FT.getProfile();
  if (!p.apiKey) {
    FT.showToast('Please add your Anthropic API key in Settings', '#eb5757');
    document.getElementById('apiKeyWarning').classList.remove('hidden');
    return;
  }

  const mood = document.querySelector('input[name="mood"]:checked')?.value || 'normal';
  const prefs = document.getElementById('dietPrefs').value.trim();
  const special = document.getElementById('specialNote').value.trim();
  const todayWeight = parseFloat(document.getElementById('todayWeightDiet').value) || p.weight;

  const bmr = FT.calcBMR(p);
  const bmi = FT.calcBMI(todayWeight, p.height);

  const prompt = `You are a professional nutritionist and wellness coach. Create a detailed DAILY PLAN for the following person.

PERSON PROFILE:
- Name: ${p.name}
- Age: ${p.age}, Gender: ${p.gender}
- Height: ${p.height} cm, Current Weight: ${todayWeight} kg, Target Weight: ${p.target} kg
- BMI: ${bmi}, Activity Level: ${p.activity}
- Daily Calorie Goal: ${bmr} kcal
- Step Goal: ${p.stepGoal || 8000} steps
- Today's Mood: ${mood}
- Food Preferences: ${prefs || 'None specified — prefer Indian food'}
- Special Notes: ${special || 'None'}

Create a comprehensive, time-based DAILY DISCIPLINE PLAN with the following sections, formatted in Markdown:

## 🌅 Morning Routine (5:45 AM – 9:00 AM)
- Time | Activity | Duration/Details

## 🥣 Breakfast Plan
- Specific foods with exact quantities and calories
- Total breakfast calories

## 🌞 Mid-Morning (9 AM – 12 PM)
- Hydration, snack timing, productivity tips

## 🍱 Lunch Plan
- Specific foods with quantities and calories
- Total lunch calories

## 🌿 Afternoon Routine (12 PM – 5 PM)
- Snack, hydration, light activity

## 💪 Evening Exercise
- Specific exercises with reps/sets/duration
- Estimated calories burned

## 🌙 Dinner Plan
- Specific light dinner with quantities and calories
- Total dinner calories

## ✨ Skincare & Body Care
- Morning skincare steps (with product types)
- Evening skincare routine
- Body care tips for weight loss (dry brushing, massage, etc.)

## 💧 Hydration Schedule
- What to drink and when

## 📊 Daily Calorie Summary
| Meal | Calories |
Show a table with all meals and total

## 💡 Today's Wellness Tips
- 3 personalized tips based on mood (${mood}) and goals

## ⏰ Quick Reference Timeline
A compact hour-by-hour schedule for the full day

Make it specific, actionable, and motivating. Include Indian food options where possible. Be warm and encouraging!`;

  // Show loading
  const btn = document.getElementById('genBtn');
  const loading = document.getElementById('aiLoading');
  const output = document.getElementById('aiPlanOutput');
  btn.disabled = true;
  loading.classList.remove('hidden');
  output.innerHTML = '';

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': p.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'API error');
    }

    const data = await response.json();
    const text = data.content[0]?.text || '';

    // Render markdown
    const html = markdownToHtml(text);
    output.innerHTML = `
      <div class="ai-plan-inner">${html}</div>
      <button class="save-plan-btn" onclick="savePlan(\`${escapeBacktick(text)}\`)">💾 Save This Plan</button>
    `;

    loading.classList.add('hidden');
    btn.disabled = false;
    FT.showToast('Diet plan generated! 🎉');

    // Save today weight if provided
    if (document.getElementById('todayWeightDiet').value) {
      const today = FT.todayStr();
      const dayData = FT.getDay(today);
      dayData.weight = todayWeight;
      FT.saveDay(today, dayData);
      const updatedP = FT.getProfile();
      updatedP.weight = todayWeight;
      FT.saveProfile(updatedP);
    }

  } catch(e) {
    loading.classList.add('hidden');
    btn.disabled = false;
    output.innerHTML = `<div style="color:var(--accent4);padding:1rem;">❌ Error: ${e.message}<br/><small>Check your API key and try again.</small></div>`;
    FT.showToast('API error — check your key', '#eb5757');
  }
}

function escapeBacktick(str) {
  return str.replace(/`/g,'\\`').replace(/\$/g,'\\$');
}

function savePlan(text) {
  FT.saveDietPlan({ text, date: FT.todayStr(), savedAt: new Date().toISOString() });
  FT.showToast('Plan saved! 💾');
  renderSavedPlans();
}

function renderSavedPlans() {
  const plans = FT.getDietPlans();
  const list = document.getElementById('savedPlansList');
  if (!list) return;
  if (!plans.length) {
    list.innerHTML = '<div class="empty-state">No saved plans yet.</div>';
    return;
  }
  list.innerHTML = plans.map((p,i) => `
    <div class="saved-plan-item" onclick="viewPlan(${i})">
      <div>
        <div class="saved-plan-date">📅 ${FT.formatDate(p.date)}</div>
        <div class="saved-plan-preview">${p.text.substring(0,80)}...</div>
      </div>
      <button class="saved-plan-del" onclick="event.stopPropagation();deletePlan(${i})">✕</button>
    </div>
  `).join('');
}

function viewPlan(idx) {
  const plans = FT.getDietPlans();
  const plan = plans[idx];
  if (!plan) return;
  document.getElementById('aiPlanOutput').innerHTML = `
    <div class="ai-plan-inner">${markdownToHtml(plan.text)}</div>
  `;
  document.getElementById('aiOutputPanel').scrollIntoView({ behavior: 'smooth' });
}

function deletePlan(idx) {
  FT.deleteDietPlan(idx);
  renderSavedPlans();
  FT.showToast('Plan deleted');
}

// Simple markdown renderer
function markdownToHtml(md) {
  return md
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/^### (.+)$/gm,'<h3>$1</h3>')
    .replace(/^## (.+)$/gm,'<h2>$1</h2>')
    .replace(/^# (.+)$/gm,'<h2>$1</h2>')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/^---$/gm,'<hr/>')
    .replace(/^\| (.+) \|$/gm, (line) => {
      const cells = line.split('|').filter(c=>c.trim() && !c.match(/^[-\s]+$/));
      return '<tr>' + cells.map(c=>`<td>${c.trim()}</td>`).join('') + '</tr>';
    })
    .replace(/(<tr>.*<\/tr>\n?)+/gs, m => `<table>${m}</table>`)
    .replace(/^- (.+)$/gm,'<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/gs, m=>`<ul>${m}</ul>`)
    .replace(/\n\n/g,'</p><p>')
    .replace(/^(?!<[hHuUtT])(.+)$/gm,'<p>$1</p>')
    .replace(/<p><\/p>/g,'');
}

init();
