/* =============================================
   PROJECT 2 — STOPWATCH APP
   script.js
   ============================================= */

// ── STATE VARIABLES ──
let running   = false;
let startTime = 0;
let elapsed   = 0;
let timerID   = null;
let laps      = [];

// ── DOM ELEMENTS ──
const startBtn   = document.getElementById('startBtn');
const lapBtn     = document.getElementById('lapBtn');
const resetBtn   = document.getElementById('resetBtn');
const clockTime  = document.getElementById('clockTime');
const clockMs    = document.getElementById('clockMs');
const clockState = document.getElementById('clockState');
const lapCounter = document.getElementById('lapCounter');
const ringProgress = document.getElementById('ringProgress');
const lapsHeader = document.getElementById('lapsHeader');
const lapsTable  = document.getElementById('lapsTable');
const lapsList   = document.getElementById('lapsList');
const lapsSummary = document.getElementById('lapsSummary');

// ── FORMAT FUNCTIONS ──
function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

function formatMs(ms) {
  return '.' + String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
}

function formatFull(ms) {
  return formatTime(ms) + formatMs(ms);
}

// ── UPDATE RING ANIMATION ──
function updateRing(ms) {
  const circumference = 754; // 2 * PI * 120
  const progress = ((ms / 1000) % 60) / 60;
  const offset = circumference * (1 - progress);
  ringProgress.style.strokeDashoffset = offset;
}

// ── TICK FUNCTION (runs every 16ms) ──
function tick() {
  elapsed = Date.now() - startTime;

  clockTime.textContent = formatTime(elapsed);
  clockMs.textContent   = formatMs(elapsed);
  updateRing(elapsed);
}

// ── START / STOP TOGGLE ──
function toggleStartStop() {
  if (!running) {
    // Start
    startTime = Date.now() - elapsed;
    timerID   = setInterval(tick, 16);
    running   = true;

    startBtn.textContent = 'Stop';
    startBtn.classList.add('stop');
    clockState.textContent = 'Running';
    clockState.className   = 'clock-state running';
    lapBtn.disabled   = false;
    resetBtn.disabled = false;

  } else {
    // Stop / Pause
    clearInterval(timerID);
    running = false;

    startBtn.textContent = 'Resume';
    startBtn.classList.remove('stop');
    clockState.textContent = 'Paused';
    clockState.className   = 'clock-state paused';
  }
}

// ── RECORD LAP ──
function recordLap() {
  if (!running && elapsed === 0) return;

  const totalNow  = elapsed;
  const prevTotal = laps.reduce((sum, l) => sum + l.split, 0);
  const splitTime = totalNow - prevTotal;

  laps.unshift({
    num:   laps.length + 1,
    split: splitTime,
    total: totalNow
  });

  // Fix numbering (newest lap gets highest number)
  laps.forEach((lap, i) => {
    lap.num = laps.length - i;
  });

  lapCounter.textContent = `Lap ${laps.length}`;
  renderLaps();
}

// ── RENDER LAP TABLE ──
function renderLaps() {
  if (!laps.length) return;

  lapsHeader.style.display = 'flex';
  lapsTable.style.display  = 'block';
  lapsSummary.textContent  = `${laps.length} lap${laps.length > 1 ? 's' : ''}`;

  const splits = laps.map(l => l.split);
  const best  = Math.min(...splits);
  const worst = splits.length > 1 ? Math.max(...splits) : -Infinity;

  lapsList.innerHTML = laps.map(lap => {
    let badge = '—';
    if (splits.length > 1) {
      if (lap.split === best)  badge = '<span class="badge-best">Best</span>';
      if (lap.split === worst) badge = '<span class="badge-worst">Worst</span>';
    }
    return `
      <div class="lap-row">
        <span class="lap-num">${lap.num}</span>
        <span class="lap-split">${formatFull(lap.split)}</span>
        <span class="lap-total">${formatFull(lap.total)}</span>
        <span>${badge}</span>
      </div>
    `;
  }).join('');
}

// ── RESET ──
function reset() {
  clearInterval(timerID);
  running = false; elapsed = 0; laps = [];

  startBtn.textContent = 'Start';
  startBtn.classList.remove('stop');
  clockTime.textContent  = '00:00';
  clockMs.textContent    = '.00';
  clockState.textContent = 'Ready';
  clockState.className   = 'clock-state';
  lapCounter.textContent = '';
  lapBtn.disabled   = true;
  resetBtn.disabled = true;

  ringProgress.style.strokeDashoffset = '754';
  lapsHeader.style.display = 'none';
  lapsTable.style.display  = 'none';
}

// ── EVENT LISTENERS ──
startBtn.addEventListener('click', toggleStartStop);
lapBtn.addEventListener('click', recordLap);
resetBtn.addEventListener('click', reset);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); toggleStartStop(); }
  if (e.code === 'KeyL' && !lapBtn.disabled) recordLap();
  if (e.code === 'KeyR' && !resetBtn.disabled) reset();
});
