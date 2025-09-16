let timer;
let isRunning = false;
let workTime = 25 * 60; // in seconds
let breakTime = 5 * 60;
let timeLeft = workTime;
let initialTime = workTime;
let currentMode = 'work'; // 'work' or 'break'
let sessionCount = 1;

const timerDisplay = document.getElementById("timer");
const progressBar = document.getElementById("progress");
const sessionInfo = document.getElementById("session-info");
const startBtn = document.getElementById("start");
const pauseBtn = document.getElementById("pause");
const resetBtn = document.getElementById("reset");
const workTimeInput = document.getElementById("work-time");
const breakTimeInput = document.getElementById("break-time");

// Audio context for sound
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound() {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}

function updateDisplay() {
  let minutes = Math.floor(timeLeft / 60);
  let seconds = timeLeft % 60;
  timerDisplay.textContent = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  timerDisplay.classList.toggle('running', isRunning);
  updateProgress();
  updateSessionInfo();
}

function updateProgress() {
  const progress = ((initialTime - timeLeft) / initialTime) * 100;
  progressBar.style.width = `${progress}%`;
}

function updateSessionInfo() {
  sessionInfo.textContent = `Session: ${sessionCount} | Mode: ${currentMode.charAt(0).toUpperCase() + currentMode.slice(1)}`;
}

function switchMode() {
  if (currentMode === 'work') {
    currentMode = 'break';
    timeLeft = breakTime;
    initialTime = breakTime;
    saveSession();
  } else {
    currentMode = 'work';
    timeLeft = workTime;
    initialTime = workTime;
    sessionCount++;
  }
  updateDisplay();
}

function saveSession() {
  fetch('/api/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session: sessionCount,
      mode: 'work',
      duration: workTime / 60,
      timestamp: new Date().toISOString()
    }),
  })
  .then(response => response.json())
  .then(data => console.log('Session saved:', data))
  .catch(error => console.error('Error saving session:', error));
}

function startTimer() {
  if (!isRunning) {
    isRunning = true;
    timer = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateDisplay();
      } else {
        clearInterval(timer);
        isRunning = false;
        playSound();
        switchMode();
        // Auto-start next timer
        setTimeout(() => {
          startTimer();
        }, 1000);
      }
    }, 1000);
  }
}

function pauseTimer() {
  clearInterval(timer);
  isRunning = false;
  updateDisplay();
}

function resetTimer() {
  clearInterval(timer);
  isRunning = false;
  currentMode = 'work';
  timeLeft = workTime;
  initialTime = workTime;
  sessionCount = 1;
  updateDisplay();
}

function updateSettings() {
  workTime = parseInt(workTimeInput.value) * 60;
  breakTime = parseInt(breakTimeInput.value) * 60;
  if (!isRunning) {
    timeLeft = workTime;
    initialTime = workTime;
    updateDisplay();
  }
}

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);
workTimeInput.addEventListener("change", updateSettings);
breakTimeInput.addEventListener("change", updateSettings);

updateDisplay();
