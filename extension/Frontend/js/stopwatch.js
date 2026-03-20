// Stopwatch & Timer functionality with localStorage persistence
let stopwatchInterval = null;
let stopwatchTime = 0;
let isStopwatchRunning = false;
let lapTimes = [];
let startTimestamp = null;
let isTimerMode = false;
let timerDuration = 0;

const STORAGE_KEY = 'dots_stopwatch_state';

export function initializeStopwatch() {
    loadStopwatchState();

    const startStopBtn = document.getElementById('startStopBtn');
    if (startStopBtn) startStopBtn.addEventListener('click', toggleStopwatch);

    const resetStopwatchBtn = document.getElementById('resetStopwatchBtn');
    if (resetStopwatchBtn) resetStopwatchBtn.addEventListener('click', resetStopwatch);

    const lapBtn = document.getElementById('lapBtn');
    if (lapBtn) lapBtn.addEventListener('click', recordLap);

    // Set Time button for timer mode
    const setTimeBtn = document.getElementById('setTimeBtn');
    if (setTimeBtn) setTimeBtn.addEventListener('click', showTimeInputDialog);

    // Timer input handling - clicking on display to set time
    const stopwatchDisplay = document.getElementById('stopwatchDisplay');
    if (stopwatchDisplay) {
        stopwatchDisplay.addEventListener('click', () => {
            if (!isStopwatchRunning) {
                showTimeInputDialog();
            }
        });
        stopwatchDisplay.style.cursor = 'pointer';
        stopwatchDisplay.title = 'Click to set timer';
    }

    updateDisplay();
    updateLapDisplay();

    // If was running, resume
    if (isStopwatchRunning && startTimestamp) {
        const elapsed = Math.floor((Date.now() - startTimestamp) / 1000);
        if (isTimerMode) {
            stopwatchTime -= elapsed;
            if (stopwatchTime <= 0) {
                stopwatchTime = 0;
                isStopwatchRunning = false;
            }
        } else {
            stopwatchTime += elapsed;
        }
        startTimestamp = Date.now();
        if (isStopwatchRunning) startTimer();
    }
}

function showTimeInputDialog() {
    const hours = Math.floor(stopwatchTime / 3600);
    const minutes = Math.floor((stopwatchTime % 3600) / 60);
    const seconds = stopwatchTime % 60;

    const input = prompt(
        'Set timer (format: HH:MM:SS or MM:SS or just seconds)\nExamples: 01:30:00, 25:00, 300',
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    );

    if (input === null) return;

    const parsed = parseTimeInput(input.trim());
    if (parsed !== null) {
        stopwatchTime = parsed;
        timerDuration = parsed;
        isTimerMode = parsed > 0;
        updateDisplay();
        saveStopwatchState();
    }
}

function parseTimeInput(input) {
    // Try HH:MM:SS or MM:SS format
    const colonParts = input.split(':');

    if (colonParts.length === 3) {
        const [h, m, s] = colonParts.map(Number);
        if (!isNaN(h) && !isNaN(m) && !isNaN(s)) {
            return h * 3600 + m * 60 + s;
        }
    } else if (colonParts.length === 2) {
        const [m, s] = colonParts.map(Number);
        if (!isNaN(m) && !isNaN(s)) {
            return m * 60 + s;
        }
    } else if (colonParts.length === 1) {
        const seconds = Number(input);
        if (!isNaN(seconds)) {
            return seconds;
        }
    }

    return null;
}

function loadStopwatchState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const state = JSON.parse(saved);
            stopwatchTime = state.time || 0;
            lapTimes = state.laps || [];
            isStopwatchRunning = state.running || false;
            startTimestamp = state.startTimestamp || null;
            isTimerMode = state.isTimerMode || false;
            timerDuration = state.timerDuration || 0;
        }
    } catch (e) {
        console.warn('Failed to load stopwatch state:', e);
    }
}

function saveStopwatchState() {
    try {
        const state = {
            time: stopwatchTime,
            laps: lapTimes,
            running: isStopwatchRunning,
            startTimestamp: isStopwatchRunning ? startTimestamp : null,
            isTimerMode: isTimerMode,
            timerDuration: timerDuration
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
        console.warn('Failed to save stopwatch state:', e);
    }
}

function startTimer() {
    stopwatchInterval = setInterval(() => {
        if (isTimerMode) {
            stopwatchTime--;
            if (stopwatchTime <= 0) {
                stopwatchTime = 0;
                clearInterval(stopwatchInterval);
                isStopwatchRunning = false;
                startTimestamp = null;
                onTimerComplete();
            }
        } else {
            stopwatchTime++;
        }
        updateDisplay();
        saveStopwatchState();
    }, 1000);
}

function onTimerComplete() {
    // Flash the display and update button
    const display = document.getElementById('stopwatchDisplay');
    if (display) {
        display.classList.add('text-neon-rose');
        setTimeout(() => display.classList.remove('text-neon-rose'), 500);
    }

    // Reset button state
    const startStopBtn = document.getElementById('startStopBtn');
    const btnIcon = startStopBtn?.querySelector('.material-symbols-outlined');
    const btnText = startStopBtn?.querySelector('span:not(.material-symbols-outlined)');
    if (btnIcon) btnIcon.textContent = 'play_arrow';
    if (btnText) btnText.textContent = 'Start';
    startStopBtn?.classList.remove('bg-neon-rose/10', 'text-neon-rose', 'border-neon-rose/20');
    startStopBtn?.classList.add('bg-neon-cyan/10', 'text-neon-cyan', 'border-neon-cyan/20');

    saveStopwatchState();
}

function toggleStopwatch() {
    const startStopBtn = document.getElementById('startStopBtn');
    const btnIcon = startStopBtn?.querySelector('.material-symbols-outlined');
    const btnText = startStopBtn?.querySelector('span:not(.material-symbols-outlined)');

    if (isStopwatchRunning) {
        // Pause
        clearInterval(stopwatchInterval);
        isStopwatchRunning = false;
        startTimestamp = null;
        if (btnIcon) btnIcon.textContent = 'play_arrow';
        if (btnText) btnText.textContent = 'Resume';
        startStopBtn?.classList.remove('bg-neon-rose/10', 'text-neon-rose', 'border-neon-rose/20');
        startStopBtn?.classList.add('bg-neon-cyan/10', 'text-neon-cyan', 'border-neon-cyan/20');
    } else {
        // Start
        startTimestamp = Date.now();
        startTimer();
        isStopwatchRunning = true;
        if (btnIcon) btnIcon.textContent = 'pause';
        if (btnText) btnText.textContent = 'Pause';
        startStopBtn?.classList.remove('bg-neon-cyan/10', 'text-neon-cyan', 'border-neon-cyan/20');
        startStopBtn?.classList.add('bg-neon-rose/10', 'text-neon-rose', 'border-neon-rose/20');
    }

    saveStopwatchState();
}

function resetStopwatch() {
    clearInterval(stopwatchInterval);
    stopwatchTime = 0;
    isStopwatchRunning = false;
    lapTimes = [];
    startTimestamp = null;
    isTimerMode = false;
    timerDuration = 0;

    updateDisplay();
    updateLapDisplay();
    saveStopwatchState();

    const startStopBtn = document.getElementById('startStopBtn');
    const btnIcon = startStopBtn?.querySelector('.material-symbols-outlined');
    const btnText = startStopBtn?.querySelector('span:not(.material-symbols-outlined)');

    if (btnIcon) btnIcon.textContent = 'play_arrow';
    if (btnText) btnText.textContent = 'Start';
    startStopBtn?.classList.remove('bg-neon-rose/10', 'text-neon-rose', 'border-neon-rose/20');
    startStopBtn?.classList.add('bg-neon-cyan/10', 'text-neon-cyan', 'border-neon-cyan/20');

    // Reset display color
    const display = document.getElementById('stopwatchDisplay');
    if (display) {
        display.classList.remove('text-neon-rose');
        display.classList.add('text-neon-cyan');
    }
}

function recordLap() {
    if (stopwatchTime > 0 && !isTimerMode) {
        lapTimes.push(stopwatchTime);
        updateLapDisplay();
        saveStopwatchState();
    }
}

function updateDisplay() {
    const stopwatchDisplay = document.getElementById('stopwatchDisplay');

    const hours = Math.floor(stopwatchTime / 3600);
    const minutes = Math.floor((stopwatchTime % 3600) / 60);
    const seconds = stopwatchTime % 60;

    const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    if (stopwatchDisplay) {
        stopwatchDisplay.textContent = timeString;

        // Color based on mode
        if (isTimerMode && stopwatchTime > 0) {
            stopwatchDisplay.classList.remove('text-neon-cyan');
            stopwatchDisplay.classList.add('text-neon-rose');
        } else if (!isTimerMode) {
            stopwatchDisplay.classList.remove('text-neon-rose');
            stopwatchDisplay.classList.add('text-neon-cyan');
        }
    }
}

function updateLapDisplay() {
    const lapContainer = document.getElementById('lapHistory');
    const lapCount = document.getElementById('lapCount');

    if (lapCount) {
        lapCount.textContent = `${lapTimes.length.toString().padStart(2, '0')} Laps`;
    }

    if (!lapContainer) return;

    if (lapTimes.length === 0) {
        lapContainer.innerHTML = '<p class="text-gray-500 text-sm text-center py-4">No laps recorded</p>';
        return;
    }

    const recentLaps = [...lapTimes].reverse().slice(0, 10);

    lapContainer.innerHTML = recentLaps.map((time, index) => {
        const lapNumber = lapTimes.length - index;
        const hours = Math.floor(time / 3600);
        const minutes = Math.floor((time % 3600) / 60);
        const seconds = time % 60;
        const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        const isLatest = index === 0;
        const timeColor = isLatest ? 'text-neon-cyan' : 'text-white/70';

        return `
            <div class="flex justify-between items-center py-2 px-3 bg-white/5 rounded-lg border border-white/5">
                <span class="text-[10px] text-gray-400 font-mono">Lap ${lapNumber.toString().padStart(2, '0')}</span>
                <span class="text-[10px] ${timeColor} font-mono font-bold">${formattedTime}</span>
            </div>
        `;
    }).join('');
}

// Cleanup on page unload
window.addEventListener('beforeunload', function () {
    if (isStopwatchRunning) {
        saveStopwatchState();
    }
    if (stopwatchInterval) {
        clearInterval(stopwatchInterval);
    }
});
