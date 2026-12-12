const bpmEl = document.getElementById('bpm');
const tempoSlider = document.getElementById('tempo');
const tapBtn = document.getElementById('tap');
const startBtn = document.getElementById('start');
const stopBtn = document.getElementById('stop');

let bpm = 120;
let intervalId = null;
let tapTimes = [];
let audioCtx = null;

function updateDisplay() {
  bpmEl.textContent = Math.round(bpm);
  tempoSlider.value = bpm;
}

function playMeow() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const now = audioCtx.currentTime;

  // Simple meow-like sound using oscillators
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(600, now);
  osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, now);
  filter.frequency.exponentialRampToValueAtTime(300, now + 0.2);

  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.3);
}

function startMetronome() {
  if (intervalId) clearInterval(intervalId);
  const ms = 60000 / bpm;
  playMeow();
  intervalId = setInterval(playMeow, ms);
}

function stopMetronome() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

tapBtn.addEventListener('click', () => {
  const now = Date.now();
  tapTimes.push(now);
  if (tapTimes.length > 8) tapTimes.shift();

  if (tapTimes.length >= 2) {
    const intervals = [];
    for (let i = 1; i < tapTimes.length; i++) {
      intervals.push(tapTimes[i] - tapTimes[i-1]);
    }
    const avg = intervals.reduce((a,b) => a+b, 0) / intervals.length;
    bpm = Math.max(40, Math.min(240, Math.round(60000 / avg)));
    updateDisplay();
  }

  playMeow();
  // Visual pulse
  tapBtn.style.transform = 'scale(0.95)';
  setTimeout(() => tapBtn.style.transform = '', 100);
});

tempoSlider.addEventListener('input', (e) => {
  bpm = parseInt(e.target.value, 10);
  updateDisplay();
  if (intervalId) {
    stopMetronome();
    startMetronome();
  }
});

startBtn.addEventListener('click', startMetronome);
stopBtn.addEventListener('click', stopMetronome);

updateDisplay();