// --- ÁUDIO SINTETIZADO DE VALIDAÇÃO (Pode ser substituído por <audio> com seus MP3 depois) ---
let audioCtx = null;
let oscillator = null;
let gainNode = null;
let isPlaying = false;
let currentFreq = 216;
let sleepTimeout = null;
let countdownInterval = null;

const playPauseBtn = document.getElementById('playPauseBtn');
const loopBtn = document.getElementById('loopBtn');
const volumeSlider = document.getElementById('volumeSlider');
const sleepTimerSelect = document.getElementById('sleepTimer');
const timerDisplay = document.getElementById('timerDisplay');
const trackTitleEl = document.getElementById('currentTrackTitle');
const trackDescEl = document.getElementById('currentTrackDesc');

function startTone(freq) {
  stopTone();
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  oscillator = audioCtx.createOscillator();
  gainNode = audioCtx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gainNode.gain.setValueAtTime(parseFloat(volumeSlider.value) * 0.15, audioCtx.currentTime);

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();

  isPlaying = true;
  playPauseBtn.textContent = '⏸ Pausar';
}

function stopTone() {
  if (oscillator) {
    oscillator.stop();
    oscillator.disconnect();
    oscillator = null;
  }
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
  isPlaying = false;
  playPauseBtn.textContent = '▶ Tocar';
}

document.querySelectorAll('.select-track').forEach(btn => {
  btn.addEventListener('click', () => {
    trackTitleEl.textContent = btn.dataset.title;
    trackDescEl.textContent = btn.dataset.desc;
    currentFreq = parseFloat(btn.dataset.freq);
    playPauseBtn.disabled = false;
    startTone(currentFreq);
    document.getElementById('playerSection').scrollIntoView({ behavior: 'smooth' });
  });
});

playPauseBtn.addEventListener('click', () => {
  if (isPlaying) {
    stopTone();
  } else {
    startTone(currentFreq);
  }
});

volumeSlider.addEventListener('input', () => {
  if (gainNode && audioCtx) {
    gainNode.gain.setValueAtTime(parseFloat(volumeSlider.value) * 0.15, audioCtx.currentTime);
  }
});

loopBtn.addEventListener('click', () => {
  loopBtn.classList.toggle('active');
  const active = loopBtn.classList.contains('active');
  loopBtn.textContent = active ? '↻ Loop: Ativo' : '↻ Loop: Desativado';
});

sleepTimerSelect.addEventListener('change', () => {
  clearTimeout(sleepTimeout);
  clearInterval(countdownInterval);
  const minutes = parseInt(sleepTimerSelect.value, 10);

  if (minutes === 0) {
    timerDisplay.textContent = '';
    return;
  }

  let secondsLeft = minutes * 60;
  timerDisplay.textContent = `Pausa em ${minutes}:00`;

  countdownInterval = setInterval(() => {
    secondsLeft--;
    const m = Math.floor(secondsLeft / 60);
    const s = String(secondsLeft % 60).padStart(2, '0');
    timerDisplay.textContent = `Pausa em ${m}:${s}`;

    if (secondsLeft <= 0) {
      clearInterval(countdownInterval);
      stopTone();
      timerDisplay.textContent = 'Sessão encerrada';
      sleepTimerSelect.value = '0';
    }
  }, 1000);
});

// --- MODAL DE SCRIPTS ---
const modal = document.getElementById('scriptModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');

document.querySelectorAll('.open-script').forEach(btn => {
  btn.addEventListener('click', () => {
    modalTitle.textContent = `Script: ${btn.dataset.title}`;
    modalBody.textContent = btn.dataset.script;
    modal.classList.remove('hidden');
  });
});

document.getElementById('closeModal').addEventListener('click', () => {
  modal.classList.add('hidden');
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});

// --- GRIMÓRIO LOCAL (localStorage) ---
const journalInput = document.getElementById('journalInput');
const saveStatus = document.getElementById('saveStatus');

journalInput.value = localStorage.getItem('rosita_journal') || '';

journalInput.addEventListener('input', () => {
  localStorage.setItem('rosita_journal', journalInput.value);
  saveStatus.textContent = 'Salvo agora';
});

document.getElementById('clearJournal').addEventListener('click', () => {
  journalInput.value = '';
  localStorage.removeItem('rosita_journal');
  saveStatus.textContent = 'Grimório limpo';
});

// --- RASTREADOR DE 21 DIAS (localStorage) ---
const daysGrid = document.getElementById('daysGrid');
const streakCount = document.getElementById('streakCount');
let completedDays = JSON.parse(localStorage.getItem('rosita_days') || '[]');

function renderDays() {
  daysGrid.innerHTML = '';
  for (let i = 1; i <= 21; i++) {
    const btn = document.createElement('button');
    btn.className = 'day-box' + (completedDays.includes(i) ? ' done' : '');
    btn.textContent = i;
    btn.addEventListener('click', () => {
      if (completedDays.includes(i)) {
        completedDays = completedDays.filter(d => d !== i);
      } else {
        completedDays.push(i);
      }
      localStorage.setItem('rosita_days', JSON.stringify(completedDays));
      renderDays();
    });
    daysGrid.appendChild(btn);
  }
  streakCount.textContent = `${completedDays.length} de 21 dias concluídos`;
}

document.getElementById('resetDays').addEventListener('click', () => {
  completedDays = [];
  localStorage.removeItem('rosita_days');
  renderDays();
});

renderDays();
