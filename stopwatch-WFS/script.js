// Stopwatch variables
let stopwatchInterval = null;
let stopwatchStartTime = 0;
let stopwatchElapsed = 0;
let stopwatchRunning = false;

// Countdown variables
let countdownInterval = null;
let countdownStartTime = 0;
let countdownDuration = 10000; // default 10 seconds
let countdownRemaining = 10000;
let countdownRunning = false;
let countdownInput = '';
let alarmAudio = null;

// Initialize alarm sound
function initAlarm() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  alarmAudio = audioContext;
}

function playAlarmSound() {
  if (!alarmAudio) initAlarm();
  
  const oscillator = alarmAudio.createOscillator();
  const gainNode = alarmAudio.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(alarmAudio.destination);
  
  oscillator.frequency.value = 800;
  oscillator.type = 'sine';
  
  gainNode.gain.setValueAtTime(0.3, alarmAudio.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, alarmAudio.currentTime + 1);
  
  oscillator.start(alarmAudio.currentTime);
  oscillator.stop(alarmAudio.currentTime + 1);
}

// Tool switching
function showTool(tool) {
  const stopwatchTool = document.getElementById('stopwatch-tool');
  const countdownTool = document.getElementById('countdown-tool');
  const navBtns = document.querySelectorAll('.nav-btn');
  
  navBtns.forEach(btn => btn.classList.remove('active'));
  
  if (tool === 'stopwatch') {
    stopwatchTool.classList.add('active');
    countdownTool.classList.remove('active');
    navBtns[0].classList.add('active');
  } else {
    stopwatchTool.classList.remove('active');
    countdownTool.classList.add('active');
    navBtns[1].classList.add('active');
  }
}

// Stopwatch functions
function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = ms % 1000;
  
  return {
    time: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
    ms: String(milliseconds).padStart(3, '0')
  };
}

function updateStopwatch() {
  const now = Date.now();
  stopwatchElapsed = now - stopwatchStartTime;
  const formatted = formatTime(stopwatchElapsed);
  document.getElementById('stopwatch-time').textContent = formatted.time;
  document.getElementById('stopwatch-ms').textContent = formatted.ms;
}

function toggleStopwatch() {
  const btn = document.getElementById('stopwatch-start');
  
  if (!stopwatchRunning) {
    stopwatchStartTime = Date.now() - stopwatchElapsed;
    stopwatchInterval = setInterval(updateStopwatch, 10);
    stopwatchRunning = true;
    btn.textContent = 'Pause';
    btn.classList.remove('start-btn');
    btn.classList.add('pause-btn');
  } else {
    clearInterval(stopwatchInterval);
    stopwatchRunning = false;
    btn.textContent = 'Start';
    btn.classList.remove('pause-btn');
    btn.classList.add('start-btn');
  }
}

function clearStopwatch() {
  clearInterval(stopwatchInterval);
  stopwatchElapsed = 0;
  stopwatchRunning = false;
  const btn = document.getElementById('stopwatch-start');
  btn.textContent = 'Start';
  btn.classList.remove('pause-btn');
  btn.classList.add('start-btn');
  document.getElementById('stopwatch-time').textContent = '00:00:00';
  document.getElementById('stopwatch-ms').textContent = '000';
}

// Countdown input functions
function inputDigit(digit) {
  if (countdownInput.length < 6) {
    countdownInput += digit;
    updateInputDisplay();
  }
}

function updateInputDisplay() {
  const padded = countdownInput.padStart(6, '0');
  const hours = padded.substring(0, 2);
  const minutes = padded.substring(2, 4);
  const seconds = padded.substring(4, 6);
  document.getElementById('countdown-input').textContent = `${hours}:${minutes}:${seconds}`;
}

function clearInput() {
  countdownInput = '';
  updateInputDisplay();
}

function setCountdown() {
  let totalSeconds = 10; // default
  
  if (countdownInput.length > 0) {
    const padded = countdownInput.padStart(6, '0');
    const hours = parseInt(padded.substring(0, 2));
    const minutes = parseInt(padded.substring(2, 4));
    const seconds = parseInt(padded.substring(4, 6));
    totalSeconds = hours * 3600 + minutes * 60 + seconds;
  }
  
  if (totalSeconds === 0) {
    totalSeconds = 10; // reset to default if 0
  }
  
  countdownDuration = totalSeconds * 1000;
  countdownRemaining = countdownDuration;
  
  const formatted = formatTime(countdownRemaining);
  document.getElementById('countdown-time').textContent = formatted.time;
  document.getElementById('countdown-ms').textContent = formatted.ms;
  
  document.getElementById('countdown-input-panel').classList.add('hidden');
  document.getElementById('countdown-display-panel').classList.remove('hidden');
}

// Countdown timer functions
function updateCountdown() {
  const now = Date.now();
  const elapsed = now - countdownStartTime;
  countdownRemaining = Math.max(0, countdownDuration - elapsed);
  
  if (countdownRemaining === 0) {
    clearInterval(countdownInterval);
    countdownRunning = false;
    const btn = document.getElementById('countdown-start');
    btn.textContent = 'Start';
    btn.classList.remove('pause-btn');
    btn.classList.add('start-btn');
    
    // Trigger alarm
    document.getElementById('countdown-display').classList.add('alarm-flash');
    playAlarmSound();
    setTimeout(() => playAlarmSound(), 500);
    setTimeout(() => playAlarmSound(), 1000);
    setTimeout(() => {
      document.getElementById('countdown-display').classList.remove('alarm-flash');
    }, 3000);
  }
  
  const formatted = formatTime(countdownRemaining);
  document.getElementById('countdown-time').textContent = formatted.time;
  document.getElementById('countdown-ms').textContent = formatted.ms;
}

function toggleCountdown() {
  const btn = document.getElementById('countdown-start');
  
  if (!countdownRunning) {
    if (countdownRemaining === 0) {
      countdownRemaining = countdownDuration;
    }
    countdownStartTime = Date.now() - (countdownDuration - countdownRemaining);
    countdownInterval = setInterval(updateCountdown, 10);
    countdownRunning = true;
    btn.textContent = 'Pause';
    btn.classList.remove('start-btn');
    btn.classList.add('pause-btn');
    document.getElementById('countdown-display').classList.remove('alarm-flash');
  } else {
    clearInterval(countdownInterval);
    countdownRunning = false;
    btn.textContent = 'Start';
    btn.classList.remove('pause-btn');
    btn.classList.add('start-btn');
  }
}

function resetCountdown() {
  clearInterval(countdownInterval);
  countdownRunning = false;
  countdownRemaining = countdownDuration;
  
  const btn = document.getElementById('countdown-start');
  btn.textContent = 'Start';
  btn.classList.remove('pause-btn');
  btn.classList.add('start-btn');
  
  const formatted = formatTime(countdownRemaining);
  document.getElementById('countdown-time').textContent = formatted.time;
  document.getElementById('countdown-ms').textContent = formatted.ms;
  
  document.getElementById('countdown-display').classList.remove('alarm-flash');
}

// Keyboard input for countdown
document.addEventListener('keydown', (e) => {
  const countdownTool = document.getElementById('countdown-tool');
  const inputPanel = document.getElementById('countdown-input-panel');
  
  if (countdownTool.classList.contains('active') && !inputPanel.classList.contains('hidden')) {
    if (e.key >= '0' && e.key <= '9') {
      inputDigit(e.key);
    } else if (e.key === 'Backspace') {
      countdownInput = countdownInput.slice(0, -1);
      updateInputDisplay();
    } else if (e.key === 'Enter') {
      setCountdown();
    }
  }
});

// Initialize
updateInputDisplay();
