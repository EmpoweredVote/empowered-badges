// ==============================
// STATE
// ==============================
let state = {
  totalUnits: 60,
  choice: 'build',
  marketRent: 1400,
  affordRent: 850,
  years: 1,
};

let badges = { c1: false, c2: false, c3: false, c4: false };
let scenariosDone = { 1: false, 2: false, 3: false };

function getAffordCount() { return Math.ceil(state.totalUnits * 0.15); }
function getGap() { return Math.max(0, state.marketRent - state.affordRent); }
function fmtMoney(v) {
  if (v >= 1000000) return '$' + (v / 1000000).toFixed(1) + 'M';
  if (v >= 1000) return '$' + Math.round(v / 1000) + 'K';
  return '$' + v.toLocaleString();
}

// ==============================
// BADGE TRACKER
// ==============================
function updateBadges() {
  let count = 0;
  ['c1','c2','c3','c4'].forEach((k, i) => {
    const dot = document.getElementById('bd' + (i + 1));
    if (badges[k]) { dot.classList.add('earned'); count++; }
  });
  const label = document.getElementById('badgeLabel');
  const tracker = document.getElementById('badgeTracker');
  if (count === 4) {
    label.textContent = 'All challenges complete!';
    tracker.classList.add('complete');
    document.getElementById('badgeEarned').classList.add('show');
  } else {
    label.textContent = count + ' of 4 challenges';
  }
}

// ==============================
// BUILDING VIS
// ==============================
function renderBuilding(id, total, aff, mode) {
  const c = document.getElementById(id);
  c.innerHTML = '';
  const m = total - aff;
  for (let i = 0; i < total; i++) {
    const d = document.createElement('div');
    d.className = 'unit-block ' + (i < m ? 'market' : (mode === 'pay' ? 'pil' : 'affordable'));
    c.appendChild(d);
  }
}

// ==============================
// COINS
// ==============================
function renderCoins() {
  const c = document.getElementById('coinGrid');
  c.innerHTML = '';
  const v99 = getGap() * 12 * 99;
  const cents = Math.max(1, Math.round((50000 / v99) * 100));
  for (let i = 0; i < 100; i++) {
    const d = document.createElement('div');
    d.className = 'coin ' + (i < cents ? 'kept' : 'lost');
    c.appendChild(d);
  }
  document.getElementById('centsText').textContent = cents + ' cent' + (cents !== 1 ? 's' : '');
}

// ==============================
// MAIN UPDATE
// ==============================
function updateAll() {
  const total = state.totalUnits;
  const aff = getAffordCount();
  const gap = getGap();

  renderBuilding('buildingVis', total, aff, 'build');
  document.getElementById('affordCount').textContent = aff;
  document.getElementById('affordCount2').textContent = aff;

  renderBuilding('buildingVis2', total, aff, state.choice);
  const l2 = document.getElementById('legend2');
  const desc = document.getElementById('choiceDesc');
  if (state.choice === 'build') {
    l2.innerHTML = '<span><span class="legend-dot" style="background:var(--border)"></span>Market rate</span><span><span class="legend-dot" style="background:var(--green)"></span>Affordable</span>';
    desc.textContent = 'You build ' + aff + ' affordable units on-site. Families move in alongside market-rate tenants. The units stay affordable for up to 99 years.';
  } else {
    l2.innerHTML = '<span><span class="legend-dot" style="background:var(--border)"></span>Market rate</span><span><span class="legend-dot" style="background:var(--purple)"></span>Fee paid instead</span>';
    desc.textContent = 'You pay ' + fmtMoney(aff * 50000) + ' into the Housing Development Fund. Those ' + aff + ' units become market-rate. The fund uses the money for affordable housing elsewhere.';
  }

  // Rent bars
  const mx = 2200;
  document.getElementById('marketBar').style.width = (state.marketRent / mx * 100) + '%';
  document.getElementById('marketBar').textContent = '$' + state.marketRent.toLocaleString();
  document.getElementById('affordBar').style.width = (state.affordRent / mx * 100) + '%';
  document.getElementById('affordBar').textContent = '$' + state.affordRent.toLocaleString();
  document.getElementById('monthlyGap').textContent = '$' + gap.toLocaleString();

  // Timeline
  const y = state.years;
  const tv = gap * 12 * y;
  const pct = (y / 99) * 100;
  document.getElementById('timelineFill').style.width = Math.max(pct, 1) + '%';
  document.getElementById('timelineLabel').textContent = y <= 60 ? 'Yr ' + y : '';
  document.getElementById('yearsVal').textContent = y + ' yr' + (y > 1 ? 's' : '');
  document.getElementById('yearLabel').textContent = y + ' year' + (y > 1 ? 's' : '');

  // Fee marker line on timeline
  const breakEvenVal = 50000;
  const val99 = gap * 12 * 99;
  const feePct = val99 > 0 ? Math.min((breakEvenVal / val99) * 100, 100) : 100;
  document.getElementById('feeLine').style.left = feePct + '%';

  const mel = document.getElementById('totalValue');
  mel.textContent = fmtMoney(tv);
  mel.style.color = tv > 50000 ? 'var(--accent)' : 'var(--green)';

  // Coins & side
  const v99 = gap * 12 * 99;
  document.getElementById('unitValueSide').textContent = fmtMoney(v99);
  renderCoins();
}

// ==============================
// CHOICE TOGGLE
// ==============================
function setChoice(c) {
  state.choice = c;
  document.getElementById('choiceBuild').className = 'choice-btn' + (c === 'build' ? ' active-green' : '');
  document.getElementById('choicePay').className = 'choice-btn' + (c === 'pay' ? ' active-purple' : '');
  updateAll();
}

// ==============================
// CHALLENGE 1: BREAKEVEN
// ==============================
function checkC1() {
  const ans = parseInt(document.getElementById('c1Answer').value);
  const gap = getGap();
  const actual = Math.ceil(50000 / (gap * 12));
  if (Math.abs(ans - actual) <= 1) {
    document.getElementById('c1Success').classList.add('show');
    if (!badges.c1) { badges.c1 = true; updateBadges(); }
  } else {
    const el = document.getElementById('c1Success');
    el.innerHTML = '<span class="success-icon">🔍</span> Not quite — try using the timeline slider above to find where the green value crosses $50,000, then come back. (Hint: at $' + gap + '/month, it\'s around year ' + actual + '.)';
    el.classList.add('show');
    el.style.background = '#fef3e8';
    el.style.borderColor = 'var(--accent)';
  }
}

// ==============================
// CHALLENGE 2: SCENARIOS
// ==============================
const scenarioData = {
  1: {
    build: '<strong>Build on-site:</strong> A valid choice — affordable housing for students exists. But student housing has high turnover and may not serve the families the affordability incentive is designed for. The units would be income-restricted studios near campus.',
    pay: '<strong>Pay the fee:</strong> Many argue this is the better fit here. Student-oriented developments serve a transient population. The fee sends money to the Housing Development Fund, where it can support family-oriented affordable housing in more appropriate locations. This was part of the reasoning behind Bloomington\'s original UDO, which specifically addressed student housing projects.',
    either: 'This is the kind of scenario where the payment-in-lieu option arguably makes the most sense — the on-site units might not reach the people who need affordable housing most.'
  },
  2: {
    build: '<strong>Build on-site:</strong> This is arguably the strongest case for on-site units. Owner-occupied, family-oriented, in a new subdivision — exactly the mixed-income community the policy envisions. The affordable homes sit alongside market-rate ones. Families build equity and put down roots.',
    pay: '<strong>Pay the fee:</strong> A defensible choice if you believe the fund can stretch further — e.g., if Habitat could build more units per dollar on a different site. But you lose the integration of affordable homes <em>within</em> the neighborhood itself.',
    either: 'Most housing policy experts would lean toward building on-site here. This is the scenario where mixed-income integration works best.'
  },
  3: {
    build: '<strong>Build on-site:</strong> Strong case. Downtown locations near transit and services are exactly where affordable units provide the most benefit — residents can access jobs, groceries, and healthcare without a car. These are high-value locations that the market rarely makes affordable on its own.',
    pay: '<strong>Pay the fee:</strong> You could argue the fund money goes further elsewhere. But downtown affordable units are uniquely valuable precisely because of their location — the fund would have to acquire similarly located land to match that benefit.',
    either: 'Access-rich locations are where on-site affordable units arguably matter most. Paying the fee trades away a high-value placement.'
  }
};

function pickScenario(n, choice) {
  const data = scenarioData[n];
  const el = document.getElementById('sc' + n + 'r');
  el.innerHTML = '<p>' + data[choice] + '</p><p style="margin-top:8px;font-style:italic;color:var(--muted);">' + data.either + '</p>';
  el.classList.add('show');

  document.getElementById('sc' + n + 'a').className = 'choice-btn' + (choice === 'build' ? ' active-green' : '');
  document.getElementById('sc' + n + 'b').className = 'choice-btn' + (choice === 'pay' ? ' active-purple' : '');

  scenariosDone[n] = true;
  if (scenariosDone[1] && scenariosDone[2] && scenariosDone[3]) {
    document.getElementById('c2Success').classList.add('show');
    if (!badges.c2) { badges.c2 = true; updateBadges(); }
  }
}

// ==============================
// CHALLENGE 3: SPOT THE GAP
// ==============================
function updateGap() {
  const y = parseInt(document.getElementById('gapYears').value);
  const gap = getGap();
  const aff = 9; // fixed for this challenge
  const savings = gap * 12 * y * aff;
  const fund = aff * 50000;

  document.getElementById('gapYearsVal').textContent = 'Year ' + y;
  document.getElementById('gapFamiliesA').textContent = y > 0 ? aff : '0';
  document.getElementById('gapSavingsA').textContent = y > 0 ? fmtMoney(savings) : '$0';
  document.getElementById('gapFamiliesB').textContent = '0';
  document.getElementById('gapFundB').textContent = fmtMoney(fund);

  // Bars — scale to the 99-year max
  const max99 = gap * 12 * 99 * aff;
  const aPct = max99 > 0 ? Math.max((savings / max99) * 90, y > 0 ? 2 : 0) : 0;
  const bPct = max99 > 0 ? Math.max((fund / max99) * 90, 3) : 3;
  document.getElementById('gapBarA').style.width = aPct + '%';
  document.getElementById('gapBarALabel').textContent = y > 0 ? fmtMoney(savings) : '';
  document.getElementById('gapBarB').style.width = bPct + '%';
  document.getElementById('gapBarBLabel').textContent = fmtMoney(fund);

  // Check for $1M milestone
  if (savings >= 1000000 && !badges.c3) {
    document.getElementById('c3Success').classList.add('show');
    badges.c3 = true;
    updateBadges();
  }
}

// ==============================
// CHALLENGE 4: SET THE FEE
// ==============================
function updateFee() {
  const fee = parseInt(document.getElementById('feeSlider').value);
  const gap = getGap();
  const v99 = gap * 12 * 99;
  const aff = 9;
  const cents = v99 > 0 ? Math.max(1, Math.round((fee / v99) * 100)) : 0;
  const fundTotal = fee * aff;

  document.getElementById('feeSliderVal').textContent = fmtMoney(fee);
  document.getElementById('feeRatio').textContent = cents + '¢';
  document.getElementById('feeFundTotal').textContent = fmtMoney(fundTotal);

  // Developer decision gauge: rough model
  // At $50K, very easy to pay. At ~$200K+, starts to approach construction cost.
  // Model: needle from 0% (easy to pay) to 100% (cheaper to build)
  // Assume "breakeven" around $250K (rough cost of building one affordable unit)
  const buildCost = 250000;
  const needlePct = Math.min(Math.max((fee / buildCost) * 100, 2), 98);
  document.getElementById('feeNeedle').style.left = needlePct + '%';

  const ann = document.getElementById('feeAnnotation');
  if (fee < 80000) {
    ann.textContent = 'At ' + fmtMoney(fee) + ' per unit, the fee is well below the cost of building an affordable unit. Most developers would choose to pay.';
  } else if (fee < 180000) {
    ann.textContent = 'At ' + fmtMoney(fee) + ' per unit, the fee is starting to get more substantial. Some developers might consider building instead.';
  } else if (fee < 280000) {
    ann.textContent = 'At ' + fmtMoney(fee) + ' per unit, the fee is approaching the construction cost of an affordable unit. Developers might genuinely weigh both options.';
  } else {
    ann.textContent = 'At ' + fmtMoney(fee) + ' per unit, it may be cheaper to just build the affordable units. The fee effectively becomes a mandate to build.';
  }
}

function checkC4() {
  document.getElementById('c4Explain').style.display = 'block';
}

function submitC4() {
  const text = document.getElementById('c4Text').value.trim();
  if (text.length > 5) {
    document.getElementById('c4Success').classList.add('show');
    if (!badges.c4) { badges.c4 = true; updateBadges(); }
  }
}

// ==============================
// LISTENERS
// ==============================
document.getElementById('totalUnits').addEventListener('input', function() {
  state.totalUnits = parseInt(this.value);
  document.getElementById('totalUnitsVal').textContent = this.value;
  updateAll();
});

document.getElementById('marketRent').addEventListener('input', function() {
  state.marketRent = parseInt(this.value);
  document.getElementById('marketRentVal').textContent = '$' + this.value;
  if (state.affordRent >= state.marketRent) {
    state.affordRent = state.marketRent - 50;
    document.getElementById('affordRent').value = state.affordRent;
    document.getElementById('affordRentVal').textContent = '$' + state.affordRent;
  }
  updateAll(); updateFee();
});

document.getElementById('affordRent').addEventListener('input', function() {
  state.affordRent = parseInt(this.value);
  document.getElementById('affordRentVal').textContent = '$' + this.value;
  if (state.affordRent >= state.marketRent) {
    state.affordRent = state.marketRent - 50;
    this.value = state.affordRent;
    document.getElementById('affordRentVal').textContent = '$' + state.affordRent;
  }
  updateAll(); updateFee();
});

document.getElementById('yearsSlider').addEventListener('input', function() {
  state.years = parseInt(this.value);
  updateAll();
});

document.getElementById('c1Answer').addEventListener('input', function() {
  document.getElementById('c1AnswerVal').textContent = 'Year ' + this.value;
});

document.getElementById('gapYears').addEventListener('input', updateGap);
document.getElementById('feeSlider').addEventListener('input', updateFee);

// ==============================
// INIT
// ==============================
updateAll();
updateGap();
updateFee();
updateBadges();

// ==============================
// BUTTONS
// ==============================
// The buttons used onclick= attributes, which the site's Content-Security-Policy blocks
// (security audit F6-03); they are wired here instead, to the same calls.
document.getElementById('choiceBuild').addEventListener('click', () => setChoice('build'));
document.getElementById('choicePay').addEventListener('click', () => setChoice('pay'));
document.getElementById('c1CheckBtn').addEventListener('click', () => checkC1());
document.getElementById('sc1a').addEventListener('click', () => pickScenario(1,'build'));
document.getElementById('sc1b').addEventListener('click', () => pickScenario(1,'pay'));
document.getElementById('sc2a').addEventListener('click', () => pickScenario(2,'build'));
document.getElementById('sc2b').addEventListener('click', () => pickScenario(2,'pay'));
document.getElementById('sc3a').addEventListener('click', () => pickScenario(3,'build'));
document.getElementById('sc3b').addEventListener('click', () => pickScenario(3,'pay'));
document.getElementById('c4CheckBtn').addEventListener('click', () => checkC4());
document.getElementById('c4SubmitBtn').addEventListener('click', () => submitC4());
