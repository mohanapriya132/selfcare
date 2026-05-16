// ============================
//  Progress Page JS
// ============================
if (!requireProfile()) {}

const profile = FT.getProfile();

function init() {
  document.getElementById('userNameDisplay').textContent = profile.name;
  renderSummary();
  renderGoalBar();
  renderWeightChart();
  renderCalorieStepCharts();
  renderHistoryTable();
}

function renderSummary() {
  const days = FT.getAllDays();
  const withWeight = days.filter(d => d.weight);
  const startW = profile.startWeight;
  const latestW = withWeight.length ? withWeight[withWeight.length-1].weight : profile.weight;
  const lost = +(startW - latestW).toFixed(1);
  const toGoal = +(latestW - profile.target).toFixed(1);

  setEl('startWeight', startW);
  setEl('lostSoFar', lost >= 0 ? lost : 0);
  setEl('toGoal', toGoal > 0 ? toGoal : '🎉 Done!');
  setEl('daysTracked', days.length);
}

function renderGoalBar() {
  const days = FT.getAllDays();
  const withWeight = days.filter(d => d.weight);
  const latestW = withWeight.length ? withWeight[withWeight.length-1].weight : profile.weight;
  const startW = profile.startWeight;
  const target = profile.target;

  const totalToLose = startW - target;
  const lost = startW - latestW;
  const pct = totalToLose > 0 ? Math.min(Math.max(lost/totalToLose*100,0),100) : 0;

  setEl('gpStart', `${startW} kg`);
  setEl('gpTarget', `${target} kg`);
  setEl('gpPct', `${Math.round(pct)}%`);
  const fill = document.getElementById('goalBarFill');
  if (fill) fill.style.width = `${pct}%`;
  setEl('goalBarNote', pct >= 100
    ? `🎉 Congratulations ${profile.name}! You've reached your goal weight!`
    : `${lost.toFixed(1)} kg lost of ${totalToLose.toFixed(1)} kg goal — keep going! 💪`
  );
}

function renderWeightChart() {
  const days = FT.getAllDays().filter(d => d.weight);
  const empty = document.getElementById('weightChartEmpty');
  const canvas = document.getElementById('weightChart');
  if (days.length < 2) { if(empty) empty.style.display='block'; if(canvas) canvas.style.display='none'; return; }
  if(empty) empty.style.display='none'; if(canvas) canvas.style.display='block';
  new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: days.map(d => FT.formatShortDate(d.date)),
      datasets: [
        { label: 'Weight (kg)', data: days.map(d=>d.weight), borderColor: '#a8e063', backgroundColor: 'rgba(168,224,99,0.1)', tension: 0.4, fill: true, pointBackgroundColor: '#a8e063', pointRadius: 4 },
        { label: 'Target', data: days.map(()=>profile.target), borderColor: 'rgba(86,204,242,0.4)', borderDash: [5,5], pointRadius: 0, fill: false }
      ]
    },
    options: { responsive:true, plugins:{ legend:{labels:{color:'#8b95a8'}} }, scales:{ x:{ticks:{color:'#8b95a8'},grid:{color:'rgba(255,255,255,0.05)'}}, y:{ticks:{color:'#8b95a8'},grid:{color:'rgba(255,255,255,0.05)'}} } }
  });
}

function renderCalorieStepCharts() {
  const allDays = FT.getAllDays();
  const days = allDays.slice(-14);

  // Calories
  const cc = document.getElementById('calorieChart');
  if (cc) new Chart(cc.getContext('2d'), {
    type: 'bar',
    data: {
      labels: days.map(d=>FT.formatShortDate(d.date)),
      datasets: [
        { label:'Consumed', data: days.map(d=>d.foods?.reduce((s,f)=>s+f.cal,0)||0), backgroundColor:'rgba(168,224,99,0.6)' },
        { label:'Goal', data: days.map(()=>FT.calcBMR(profile)), backgroundColor:'rgba(86,204,242,0.3)', type:'line', borderColor:'#56ccf2', fill:false, tension:0, pointRadius:0 }
      ]
    },
    options: { responsive:true, plugins:{legend:{labels:{color:'#8b95a8'}}}, scales:{ x:{ticks:{color:'#8b95a8'},grid:{color:'rgba(255,255,255,0.05)'}}, y:{ticks:{color:'#8b95a8'},grid:{color:'rgba(255,255,255,0.05)'}} } }
  });

  // Steps
  const sc = document.getElementById('stepChart');
  if (sc) new Chart(sc.getContext('2d'), {
    type: 'bar',
    data: {
      labels: days.map(d=>FT.formatShortDate(d.date)),
      datasets: [
        { label:'Steps', data:days.map(d=>d.steps||0), backgroundColor:'rgba(242,153,74,0.6)' },
        { label:'Goal', data:days.map(()=>profile.stepGoal||8000), type:'line', borderColor:'rgba(242,153,74,0.8)', borderDash:[5,5], fill:false, pointRadius:0 }
      ]
    },
    options: { responsive:true, plugins:{legend:{labels:{color:'#8b95a8'}}}, scales:{ x:{ticks:{color:'#8b95a8'},grid:{color:'rgba(255,255,255,0.05)'}}, y:{ticks:{color:'#8b95a8'},grid:{color:'rgba(255,255,255,0.05)'}} } }
  });
}

function renderHistoryTable() {
  const tbody = document.getElementById('historyBody');
  if (!tbody) return;
  const days = FT.getAllDays().reverse();
  if (!days.length) return;
  tbody.innerHTML = days.map(d => {
    const cals = d.foods?.reduce((s,f)=>s+f.cal,0)||0;
    const bmi = d.weight ? FT.calcBMI(d.weight, profile.height) : '—';
    return `<tr>
      <td>${FT.formatShortDate(d.date)}</td>
      <td>${d.weight||'—'} kg</td>
      <td>${cals||'—'} kcal</td>
      <td>${(d.steps||0).toLocaleString()}</td>
      <td>${d.water||0} 💧</td>
      <td>${d.measurements?.waist||'—'} cm</td>
      <td>${bmi}</td>
    </tr>`;
  }).join('');
}

function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

init();
