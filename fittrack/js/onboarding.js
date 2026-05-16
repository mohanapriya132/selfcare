// Onboarding flow

// If profile exists, go to dashboard
if (FT.getProfile()) window.location.href = 'dashboard.html';

function nextStep(num) {
  if (num === 2) {
    // Validate nothing required on step 1
  }
  if (num === 3) {
    const name = document.getElementById('userName').value.trim();
    const age = parseInt(document.getElementById('userAge').value);
    const height = parseFloat(document.getElementById('userHeight').value);
    const weight = parseFloat(document.getElementById('userWeight').value);
    const target = parseFloat(document.getElementById('targetWeight').value);
    if (!name) { alert('Please enter your name'); return; }
    if (!age || age < 10 || age > 100) { alert('Please enter a valid age'); return; }
    if (!height || height < 100) { alert('Please enter a valid height'); return; }
    if (!weight || weight < 30) { alert('Please enter your current weight'); return; }
    if (!target || target < 30) { alert('Please enter your target weight'); return; }
  }

  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.dot').forEach((d,i) => {
    d.classList.toggle('active', i < num);
  });
  document.getElementById(`step${num}`).classList.add('active');
}

function saveProfile() {
  const name = document.getElementById('userName').value.trim();
  const age = parseInt(document.getElementById('userAge').value);
  const height = parseFloat(document.getElementById('userHeight').value);
  const weight = parseFloat(document.getElementById('userWeight').value);
  const target = parseFloat(document.getElementById('targetWeight').value);
  const gender = document.querySelector('input[name="gender"]:checked')?.value || 'female';
  const activity = document.querySelector('input[name="activity"]:checked')?.value || 'light';
  const stepGoal = parseInt(document.getElementById('stepGoal').value) || 8000;
  const apiKey = document.getElementById('apiKey').value.trim();

  const profile = { name, age, height, weight, target, gender, activity, stepGoal, apiKey, startWeight: weight, createdAt: FT.todayStr() };
  FT.saveProfile(profile);

  // Log starting weight
  const today = FT.todayStr();
  const dayData = FT.getDay(today);
  dayData.weight = weight;
  FT.saveDay(today, dayData);

  window.location.href = 'dashboard.html';
}
