/**
 * NEO-TYPE Typing Trainer
 * Core Application Engine
 */

// --- TEXT LIBRARIES ---
const WORDS_BANK = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at", 
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there", 
  "their", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no", 
  "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", "then", 
  "now", "look", "only", "come", "its", "over", "think", "also", "back", "after", "use", "two", "how", "our", "work", "first", "well", 
  "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us", "web", "code", "fast", "brutal", "click", 
  "key", "type", "speed", "test", "neon", "retro", "system", "sound", "board", "space", "shift", "enter", "caps", "accuracy", "error", 
  "theme", "data", "chart", "graph", "score", "game", "timer", "focus", "clear", "reset", "style", "page", "font", "bold", "shadow"
];

const QUOTES_BANK = [
  "Talk is cheap. Show me the code. - Linus Torvalds",
  "Programs must be written for people to read, and only incidentally for machines to execute. - Harold Abelson",
  "Always code as if the guy who ends up maintaining your code will be a violent psychopath who knows where you live. - John Woods",
  "Design is not just what it looks like and feels like. Design is how it works. - Steve Jobs",
  "Brutality in design is not a lack of consideration. It is a presence of raw clarity.",
  "Simplicity is the ultimate sophistication. - Leonardo da Vinci",
  "Make it simple, but significant. - Don Draper",
  "Move fast and break things. Unless you are typing, then type fast and break records.",
  "The only way to go fast, is to go well. - Robert C. Martin",
  "Truth can only be found in one place: the code. - Robert C. Martin",
  "In character, in manner, in style, in all things, the supreme excellence is simplicity. - Henry Wadsworth Longfellow",
  "First, solve the problem. Then, write the code. - John Johnson",
  "You do not type fast by trying to type fast. You type fast by making fewer mistakes.",
  "Speed is secondary. Accuracy is the foundation. Flow is the goal.",
  "Real programmers count from zero."
];

const CODE_BANK = [
  "const checkWpm = (keys, time) => Math.round((keys / 5) / (time / 60));",
  "document.addEventListener('keydown', (e) => { playSound(e.code); });",
  "const theme = document.documentElement.getAttribute('data-theme');",
  "let audioCtx = new (window.AudioContext || window.webkitAudioContext)();",
  "const wpmTrend = history.map(h => h.wpm);",
  "function resetTest() { active = false; completed = false; time = 30; }",
  "const activeChar = document.querySelector('.char.current');",
  "localStorage.setItem('neotype_history', JSON.stringify(historyData));",
  "const scale = (val, max, height) => height - (val / max) * height;",
  "const keyElement = document.getElementById(`key-${event.code}`);"
];

// --- APP STATE ---
let state = {
  testActive: false,
  testCompleted: false,
  startTime: null,
  timerInterval: null,
  
  // Settings
  mode: 'time', // time | words | custom
  duration: 30, // 15 | 30 | 60
  wordCountGoal: 50, // 25 | 50 | 100
  category: 'words', // words | quotes | code
  soundType: 'cherry-blue', // cherry-blue | cherry-red | bubble | mute
  difficulty: 'normal', // normal | sudden-death | blind

  // Typing Data
  wordsList: [],
  currentWordIndex: 0,
  currentCharIndex: 0,
  typedWords: [], // Array of arrays: typedWords[wordIdx][charIdx] = char typed
  rawKeysTyped: 0,
  errors: 0,
  mistakes: {}, // { key: count }
  
  // Audio Context (created lazily on interaction)
  audioCtx: null
};

// --- DOM ELEMENTS ---
const themeSelect = document.getElementById('theme-select');
const modeGroup = document.getElementById('mode-group');
const timeGroup = document.getElementById('time-group');
const wordsGroup = document.getElementById('words-group');
const categoryGroup = document.getElementById('category-group');
const soundGroup = document.getElementById('sound-group');
const difficultyGroup = document.getElementById('difficulty-group');

const submodeTimeContainer = document.getElementById('submode-time-container');
const submodeWordsContainer = document.getElementById('submode-words-container');
const categoryContainer = document.getElementById('category-container');
const customTextDrawer = document.getElementById('custom-text-drawer');
const customTextInput = document.getElementById('custom-text-input');
const applyCustomTextBtn = document.getElementById('apply-custom-text');

const liveWpm = document.getElementById('live-wpm');
const liveAcc = document.getElementById('live-acc');
const liveTimer = document.getElementById('live-timer');
const timerLabel = document.getElementById('timer-label');
const liveErrors = document.getElementById('live-errors');

const typingContainer = document.getElementById('typing-container');
const focusOverlay = document.getElementById('focus-overlay');
const wordsWrapper = document.getElementById('words-wrapper');
const restartBtn = document.getElementById('restart-btn');
const keyboardCapture = document.getElementById('keyboard-capture');

const mistakeKeysContainer = document.getElementById('mistake-keys-container');
const historyTbody = document.getElementById('history-tbody');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const historySvg = document.getElementById('history-svg');
const chartLinesG = document.getElementById('chart-data-lines');
const chartDotsG = document.getElementById('chart-data-dots');

// Map visual keys to their expected characters for the guide highlight
const KEY_MAP = {
  'a': 'KeyA', 'b': 'KeyB', 'c': 'KeyC', 'd': 'KeyD', 'e': 'KeyE', 'f': 'KeyF', 'g': 'KeyG', 'h': 'KeyH', 'i': 'KeyI', 
  'j': 'KeyJ', 'k': 'KeyK', 'l': 'KeyL', 'm': 'KeyM', 'n': 'KeyN', 'o': 'KeyO', 'p': 'KeyP', 'q': 'KeyQ', 'r': 'KeyR', 
  's': 'KeyS', 't': 'KeyT', 'u': 'KeyU', 'v': 'KeyV', 'w': 'KeyW', 'x': 'KeyX', 'y': 'KeyY', 'z': 'KeyZ',
  '1': 'Digit1', '2': 'Digit2', '3': 'Digit3', '4': 'Digit4', '5': 'Digit5', '6': 'Digit6', '7': 'Digit7', '8': 'Digit8', '9': 'Digit9', '0': 'Digit0',
  '-': 'Minus', '=': 'Equal', ' ': 'Space', 'Backspace': 'Backspace', 'Enter': 'Enter', 'Tab': 'Tab',
  ';': 'Semicolon', "'": 'Quote', ',': 'Comma', '.': 'Period', '/': 'Slash', '\\': 'Backslash', '[': 'BracketLeft', ']': 'BracketRight', '`': 'Backquote'
};

// --- INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
  loadSavedTheme();
  loadSavedHistory();
  initSettingsListeners();
  resetTest();
  
  // Global shortcut
  window.addEventListener('keydown', (e) => {
    // Focus capture on any key press if overlay is visible
    if (!focusOverlay.classList.contains('hidden') && e.key !== 'Tab' && e.key !== 'Escape') {
      focusCapture();
    }
    
    // Reset test on Escape key
    if (e.key === 'Escape') {
      e.preventDefault();
      resetTest();
    }
  });

  // Keep focus locked to typing input when overlay is clicked
  typingContainer.addEventListener('click', () => {
    focusCapture();
  });
  
  focusOverlay.addEventListener('click', (e) => {
    e.stopPropagation();
    focusCapture();
  });

  keyboardCapture.addEventListener('focus', () => {
    focusOverlay.classList.add('hidden');
    typingContainer.style.borderColor = 'var(--primary)';
  });

  keyboardCapture.addEventListener('blur', () => {
    if (!state.testCompleted) {
      focusOverlay.classList.remove('hidden');
      typingContainer.style.borderColor = 'var(--black)';
    }
  });

  keyboardCapture.addEventListener('input', handleMobileInput);
  window.addEventListener('keydown', handlePhysicalKeyDown);
  window.addEventListener('keyup', handlePhysicalKeyUp);

  restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetTest();
  });

  applyCustomTextBtn.addEventListener('click', applyCustomText);
  clearHistoryBtn.addEventListener('click', clearHistory);
});

// --- AUDIO SOUND SYNTHESIS ---
function initAudio() {
  if (!state.audioCtx) {
    state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (state.audioCtx.state === 'suspended') {
    state.audioCtx.resume();
  }
}

function playSwitchSound(type) {
  if (type === 'mute') return;
  initAudio();
  
  const ctx = state.audioCtx;
  const now = ctx.currentTime;
  
  if (type === 'cherry-blue') {
    // 1. Sharp high-frequency click (metal leaf trigger)
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    const clickFilter = ctx.createBiquadFilter();
    
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(8000, now);
    clickOsc.frequency.exponentialRampToValueAtTime(3000, now + 0.005);
    
    clickFilter.type = 'highpass';
    clickFilter.frequency.setValueAtTime(3500, now);
    
    clickGain.gain.setValueAtTime(0.08, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.005);
    
    clickOsc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(ctx.destination);
    
    clickOsc.start(now);
    clickOsc.stop(now + 0.006);

    // 2. Plastic bottom-out clack
    const clackOsc = ctx.createOscillator();
    const clackGain = ctx.createGain();
    const clackFilter = ctx.createBiquadFilter();
    
    clackOsc.type = 'sawtooth';
    clackOsc.frequency.setValueAtTime(600, now);
    clackOsc.frequency.exponentialRampToValueAtTime(150, now + 0.015);
    
    clackFilter.type = 'bandpass';
    clackFilter.frequency.setValueAtTime(800, now);
    clackFilter.Q.setValueAtTime(2.5, now);
    
    clackGain.gain.setValueAtTime(0.18, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
    
    clackOsc.connect(clackFilter);
    clackFilter.connect(clackGain);
    clackGain.connect(ctx.destination);
    
    clackOsc.start(now);
    clackOsc.stop(now + 0.016);
  } 
  else if (type === 'cherry-red') {
    // Linear bottom-out clack only (softer, lower-pitched)
    const clackOsc = ctx.createOscillator();
    const clackGain = ctx.createGain();
    const clackFilter = ctx.createBiquadFilter();
    
    clackOsc.type = 'triangle';
    clackOsc.frequency.setValueAtTime(500, now);
    clackOsc.frequency.exponentialRampToValueAtTime(110, now + 0.018);
    
    clackFilter.type = 'bandpass';
    clackFilter.frequency.setValueAtTime(600, now);
    clackFilter.Q.setValueAtTime(1.8, now);
    
    clackGain.gain.setValueAtTime(0.22, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    
    clackOsc.connect(clackFilter);
    clackFilter.connect(clackGain);
    clackGain.connect(ctx.destination);
    
    clackOsc.start(now);
    clackOsc.stop(now + 0.019);
  } 
  else if (type === 'bubble') {
    // High-pitched plastic film snap + deep resonant pocket pop
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    const snapFilter = ctx.createBiquadFilter();
    
    snapOsc.type = 'sine';
    snapOsc.frequency.setValueAtTime(3200, now);
    snapOsc.frequency.exponentialRampToValueAtTime(1200, now + 0.004);
    
    snapFilter.type = 'highpass';
    snapFilter.frequency.setValueAtTime(1500, now);
    
    snapGain.gain.setValueAtTime(0.12, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.004);
    
    snapOsc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(ctx.destination);
    
    snapOsc.start(now);
    snapOsc.stop(now + 0.005);
    
    // Deep pocket resonance
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    const popFilter = ctx.createBiquadFilter();
    
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(750, now);
    popOsc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
    
    popFilter.type = 'bandpass';
    popFilter.frequency.setValueAtTime(450, now);
    popFilter.Q.setValueAtTime(3, now);
    
    popGain.gain.setValueAtTime(0.3, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    
    popOsc.connect(popFilter);
    popFilter.connect(popGain);
    popGain.connect(ctx.destination);
    
    popOsc.start(now);
    popOsc.stop(now + 0.036);
  }
}

// --- SETUP & CONTROLS ---
function loadSavedTheme() {
  const theme = localStorage.getItem('neotype_theme') || 'neo-mint';
  document.documentElement.setAttribute('data-theme', theme);
  themeSelect.value = theme;
}

function initSettingsListeners() {
  themeSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    document.documentElement.setAttribute('data-theme', val);
    localStorage.setItem('neotype_theme', val);
    themeSelect.blur();
    
    // redraw chart since colors might update
    drawHistoryChart();
  });

  // Config Groups Event Delegation
  modeGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.brutal-btn');
    if (!btn) return;
    
    modeGroup.querySelectorAll('.brutal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    state.mode = btn.dataset.mode;
    
    // Toggle relevant visibility panels
    submodeTimeContainer.classList.add('hidden');
    submodeWordsContainer.classList.add('hidden');
    categoryContainer.classList.remove('hidden');
    customTextDrawer.classList.add('hidden');
    
    if (state.mode === 'time') {
      submodeTimeContainer.classList.remove('hidden');
    } else if (state.mode === 'words') {
      submodeWordsContainer.classList.remove('hidden');
    } else if (state.mode === 'custom') {
      categoryContainer.classList.add('hidden');
      customTextDrawer.classList.remove('hidden');
    }
    
    resetTest();
  });

  timeGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.brutal-btn');
    if (!btn) return;
    timeGroup.querySelectorAll('.brutal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.duration = parseInt(btn.dataset.time, 10);
    resetTest();
  });

  wordsGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.brutal-btn');
    if (!btn) return;
    wordsGroup.querySelectorAll('.brutal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.wordCountGoal = parseInt(btn.dataset.count, 10);
    resetTest();
  });

  categoryGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.brutal-btn');
    if (!btn) return;
    categoryGroup.querySelectorAll('.brutal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.category = btn.dataset.category;
    resetTest();
  });

  soundGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.brutal-btn');
    if (!btn) return;
    soundGroup.querySelectorAll('.brutal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.soundType = btn.dataset.sound;
    playSwitchSound(state.soundType);
  });

  difficultyGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.brutal-btn');
    if (!btn) return;
    difficultyGroup.querySelectorAll('.brutal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.difficulty;
    resetTest();
  });
}

function focusCapture() {
  if (!state.testCompleted) {
    keyboardCapture.focus();
    keyboardCapture.click();
  }
}

// --- GENERATING THE TEST TEXT ---
function generateTestText() {
  let list = [];
  
  if (state.mode === 'custom') {
    const customText = customTextInput.value.trim();
    if (customText.length > 10) {
      list = customText.split(/\s+/);
    } else {
      list = ["please", "paste", "more", "words", "in", "the", "custom", "box", "above", "to", "start", "typing"];
    }
  } else {
    // Standard Modes
    if (state.category === 'words') {
      const count = state.mode === 'words' ? state.wordCountGoal + 10 : 100;
      for (let i = 0; i < count; i++) {
        const rand = WORDS_BANK[Math.floor(Math.random() * WORDS_BANK.length)];
        list.push(rand);
      }
    } 
    else if (state.category === 'quotes') {
      // Pull a random quote
      const quote = QUOTES_BANK[Math.floor(Math.random() * QUOTES_BANK.length)];
      list = quote.split(' ');
    } 
    else if (state.category === 'code') {
      // Pull random code fragments
      const lines = [];
      const linesCount = state.mode === 'words' ? Math.ceil(state.wordCountGoal / 5) : 8;
      for (let i = 0; i < linesCount; i++) {
        lines.push(CODE_BANK[Math.floor(Math.random() * CODE_BANK.length)]);
      }
      list = lines.join(' ').split(/\s+/);
    }
  }

  // Slice list if in word mode
  if (state.mode === 'words' && list.length > state.wordCountGoal) {
    list = list.slice(0, state.wordCountGoal);
  }

  state.wordsList = list;
  renderWords();
}

function renderWords() {
  wordsWrapper.innerHTML = '';
  
  state.wordsList.forEach((wordText, wIdx) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'word';
    wordSpan.id = `w-${wIdx}`;
    
    // Add letters
    for (let cIdx = 0; cIdx < wordText.length; cIdx++) {
      const charSpan = document.createElement('span');
      charSpan.className = 'char';
      charSpan.textContent = wordText[cIdx];
      charSpan.id = `w-${wIdx}-c-${cIdx}`;
      wordSpan.appendChild(charSpan);
    }
    
    wordsWrapper.appendChild(wordSpan);
  });

  // Make the very first character current
  highlightCurrentCharacter();
}

function highlightCurrentCharacter() {
  // Clear previous current
  document.querySelectorAll('.char.current').forEach(el => el.classList.remove('current'));
  
  const curWordEl = document.getElementById(`w-${state.currentWordIndex}`);
  if (!curWordEl) return;
  
  // Reset guide key highlight
  document.querySelectorAll('.key.next').forEach(el => el.classList.remove('next'));

  const expectedWord = state.wordsList[state.currentWordIndex];
  
  if (state.currentCharIndex < expectedWord.length) {
    const curCharEl = document.getElementById(`w-${state.currentWordIndex}-c-${state.currentCharIndex}`);
    if (curCharEl) {
      curCharEl.classList.add('current');
    }
    // Set next physical key guide
    const nextChar = expectedWord[state.currentCharIndex].toLowerCase();
    const mappedKey = KEY_MAP[nextChar];
    if (mappedKey) {
      const keyEl = document.getElementById(`key-${mappedKey}`);
      if (keyEl) keyEl.classList.add('next');
    }
  } else {
    // User is at the end of the word, space key is required next
    const spaceEl = document.getElementById('key-Space');
    if (spaceEl) spaceEl.classList.add('next');
  }

  // Auto scroll logic for multi-line layout
  const wrapTop = wordsWrapper.getBoundingClientRect().top;
  const wordTop = curWordEl.getBoundingClientRect().top;
  if (wordTop - wrapTop > 30) {
    wordsWrapper.scrollTop += (wordTop - wrapTop - 10);
  } else if (wordTop - wrapTop < 0) {
    wordsWrapper.scrollTop += (wordTop - wrapTop - 10);
  }
}

// --- ENGINE LOOPS & RESET ---
function resetTest() {
  // Clear timer
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  state.testActive = false;
  state.testCompleted = false;
  state.startTime = null;
  
  // Data Reset
  state.currentWordIndex = 0;
  state.currentCharIndex = 0;
  state.typedWords = [];
  state.rawKeysTyped = 0;
  state.errors = 0;
  state.mistakes = {};
  
  // Clear visual items
  keyboardCapture.value = '';
  wordsWrapper.scrollTop = 0;
  
  // Generate and draw text
  generateTestText();

  // Reset live scoreboard values
  liveWpm.textContent = '0';
  liveAcc.textContent = '100%';
  liveErrors.textContent = '0';
  
  if (state.mode === 'time') {
    state.timeLeft = state.duration;
    liveTimer.textContent = state.timeLeft;
    timerLabel.textContent = "TIME";
  } else if (state.mode === 'words') {
    state.timeLeft = 0;
    liveTimer.textContent = `0/${state.wordCountGoal}`;
    timerLabel.textContent = "PROGRESS";
  } else {
    state.timeLeft = 0;
    liveTimer.textContent = "0";
    timerLabel.textContent = "WORDS";
  }

  focusOverlay.classList.remove('hidden');
  document.querySelectorAll('.key').forEach(k => k.classList.remove('pressed', 'next'));
  highlightCurrentCharacter();
}

function startTest() {
  state.testActive = true;
  state.startTime = Date.now();
  
  if (state.mode === 'time') {
    state.timerInterval = setInterval(() => {
      state.timeLeft--;
      liveTimer.textContent = state.timeLeft;
      
      // Update Live stats
      calculateLiveStats();

      if (state.timeLeft <= 0) {
        completeTest();
      }
    }, 1000);
  } else {
    // Words and Custom mode counts upwards in seconds
    state.timerInterval = setInterval(() => {
      state.timeLeft++;
      if (state.mode === 'words') {
        liveTimer.textContent = `${state.currentWordIndex}/${state.wordCountGoal}`;
      } else {
        liveTimer.textContent = state.timeLeft + "s";
      }
      calculateLiveStats();
    }, 1000);
  }
}

function completeTest() {
  clearInterval(state.timerInterval);
  state.testActive = false;
  state.testCompleted = true;
  
  // Final calculations
  const totalTimeSeconds = state.mode === 'time' 
    ? state.duration 
    : (state.timeLeft || 1); // Avoid division by zero
    
  const netWPM = calculateWPM(totalTimeSeconds);
  const accuracy = calculateAccuracy();
  
  liveWpm.textContent = netWPM;
  liveAcc.textContent = accuracy + "%";
  
  // Display completed alert overlay
  focusOverlay.classList.remove('hidden');
  const overlayTextEl = focusOverlay.querySelector('.overlay-text');
  overlayTextEl.innerHTML = `TEST DONE!<br><span style="font-size: 1.5rem; color: var(--primary);">WPM: ${netWPM} | ACC: ${accuracy}%</span><br>CLICK RESET OR PRESS ESC`;

  // Log to history
  saveGameToHistory(netWPM, accuracy, state.errors);
  
  // Release keyboard focus
  keyboardCapture.blur();
}

function calculateWPM(timeInSeconds) {
  // Standard typing calculation: (characters typed / 5) / time in minutes
  // We compute net WPM: WPM = (correct chars / 5) / minutes
  let correctCharsCount = 0;
  
  state.typedWords.forEach((typedWordArr, wIdx) => {
    const originalWord = state.wordsList[wIdx];
    if (!originalWord) return;
    
    for (let cIdx = 0; cIdx < typedWordArr.length; cIdx++) {
      if (typedWordArr[cIdx] === originalWord[cIdx]) {
        correctCharsCount++;
      }
    }
  });

  const minutes = timeInSeconds / 60;
  return Math.max(0, Math.round((correctCharsCount / 5) / minutes));
}

function calculateAccuracy() {
  if (state.rawKeysTyped === 0) return 100;
  // Acc = (raw key strokes - errors) / raw keys typed * 100
  const accVal = Math.round(((state.rawKeysTyped - state.errors) / state.rawKeysTyped) * 100);
  return Math.max(0, accVal);
}

function calculateLiveStats() {
  const timeElapsed = state.mode === 'time' 
    ? (state.duration - state.timeLeft) 
    : state.timeLeft;
    
  if (timeElapsed > 0) {
    liveWpm.textContent = calculateWPM(timeElapsed);
  }
  liveAcc.textContent = calculateAccuracy() + "%";
}

// --- INPUT HANDLERS ---
function handlePhysicalKeyDown(e) {
  // Skip browser shortcuts or functional keys
  if (e.ctrlKey || e.altKey || e.metaKey || e.key === 'Shift') return;
  
  // Highlight pressed key
  const keyEl = document.getElementById(`key-${e.code}`);
  if (keyEl) {
    keyEl.classList.add('pressed');
  }

  // Play synthetic sound effect
  if (state.testActive || (!state.testCompleted && e.key.length === 1)) {
    playSwitchSound(state.soundType);
  }

  // Execute backspace directly to avoid browser sync delay
  if (e.key === 'Backspace') {
    handleBackspace();
    e.preventDefault();
  }
}

function handlePhysicalKeyUp(e) {
  const keyEl = document.getElementById(`key-${e.code}`);
  if (keyEl) {
    keyEl.classList.remove('pressed');
  }
}

function handleMobileInput(e) {
  // Mobile or text area character processing
  const val = e.target.value;
  e.target.value = ''; // Reset buffer
  
  if (state.testCompleted) return;
  if (!state.testActive) {
    startTest();
  }

  // Process characters
  for (let i = 0; i < val.length; i++) {
    const char = val[i];
    if (char === ' ') {
      handleSpace();
    } else {
      handleCharacterTyped(char);
    }
  }
}

function handleCharacterTyped(char) {
  state.rawKeysTyped++;
  const expectedWord = state.wordsList[state.currentWordIndex];
  
  if (!state.typedWords[state.currentWordIndex]) {
    state.typedWords[state.currentWordIndex] = [];
  }

  const wordEl = document.getElementById(`w-${state.currentWordIndex}`);
  
  if (state.currentCharIndex < expectedWord.length) {
    // Standard character check
    const expectedChar = expectedWord[state.currentCharIndex];
    const isCorrect = (char === expectedChar);
    
    state.typedWords[state.currentWordIndex].push(char);
    
    const charEl = document.getElementById(`w-${state.currentWordIndex}-c-${state.currentCharIndex}`);
    if (charEl) {
      if (isCorrect) {
        charEl.classList.add('correct');
      } else {
        charEl.classList.add('incorrect');
        state.errors++;
        logMistake(expectedChar);
        
        if (state.difficulty === 'sudden-death') {
          completeTest();
          return;
        }
      }
    }
    
    state.currentCharIndex++;
  } else {
    // User typing beyond the expected length (extra characters)
    state.typedWords[state.currentWordIndex].push(char);
    state.errors++;
    logMistake('Space'); // Mistake was trying to press space but typed other characters
    
    if (state.difficulty === 'sudden-death') {
      completeTest();
      return;
    }

    // Append extra letter to UI DOM
    const extraSpan = document.createElement('span');
    extraSpan.className = 'char extra';
    extraSpan.textContent = char;
    extraSpan.id = `w-${state.currentWordIndex}-c-${state.currentCharIndex}`;
    wordEl.appendChild(extraSpan);
    
    state.currentCharIndex++;
  }

  liveErrors.textContent = state.errors;
  calculateLiveStats();
  highlightCurrentCharacter();
}

function handleBackspace() {
  if (state.testCompleted) return;
  
  const currentWordTyped = state.typedWords[state.currentWordIndex] || [];
  
  if (state.currentCharIndex > 0) {
    // Move back inside the word
    state.currentCharIndex--;
    const poppedChar = currentWordTyped.pop();
    
    const expectedWord = state.wordsList[state.currentWordIndex];
    const charEl = document.getElementById(`w-${state.currentWordIndex}-c-${state.currentCharIndex}`);
    
    if (charEl) {
      if (charEl.classList.contains('extra')) {
        // Remove extra letters entirely from DOM
        charEl.remove();
      } else {
        // Clear correct/incorrect style classes
        charEl.className = 'char';
      }
    }
  } 
  else if (state.currentWordIndex > 0) {
    // Backspace into previous word, ONLY if they completed/skipped it with errors
    const prevWordIndex = state.currentWordIndex - 1;
    const prevWordTyped = state.typedWords[prevWordIndex] || [];
    const prevWordExpected = state.wordsList[prevWordIndex];
    
    // Check if the previous word has mistakes or is incomplete
    let hasMistakes = prevWordTyped.length !== prevWordExpected.length;
    if (!hasMistakes) {
      for (let i = 0; i < prevWordTyped.length; i++) {
        if (prevWordTyped[i] !== prevWordExpected[i]) {
          hasMistakes = true;
          break;
        }
      }
    }

    if (hasMistakes) {
      state.currentWordIndex = prevWordIndex;
      state.currentCharIndex = prevWordTyped.length;
      
      // Redraw correct/incorrect markers in word in case they got wiped
      highlightCurrentCharacter();
    }
  }

  liveErrors.textContent = state.errors;
  calculateLiveStats();
  highlightCurrentCharacter();
}

function handleSpace() {
  if (state.testCompleted) return;
  
  const expectedWord = state.wordsList[state.currentWordIndex];
  const typedWord = state.typedWords[state.currentWordIndex] || [];
  
  // Prevent space if they haven't typed anything in the current word yet
  if (typedWord.length === 0) return;

  state.rawKeysTyped++; // Log spacebar press
  
  // Track skipped characters as errors
  if (state.currentCharIndex < expectedWord.length) {
    state.errors += (expectedWord.length - state.currentCharIndex);
    
    // Mark remaining characters in word as incorrect
    for (let i = state.currentCharIndex; i < expectedWord.length; i++) {
      const charEl = document.getElementById(`w-${state.currentWordIndex}-c-${i}`);
      if (charEl) {
        charEl.classList.add('incorrect');
      }
      logMistake(expectedWord[i]);
    }
    
    if (state.difficulty === 'sudden-death') {
      completeTest();
      return;
    }
  }

  // Check if we reached the final word
  if (state.currentWordIndex === state.wordsList.length - 1) {
    completeTest();
    return;
  }

  // Move to next word
  state.currentWordIndex++;
  state.currentCharIndex = 0;
  
  if (state.mode === 'words') {
    liveTimer.textContent = `${state.currentWordIndex}/${state.wordCountGoal}`;
  }

  liveErrors.textContent = state.errors;
  calculateLiveStats();
  highlightCurrentCharacter();
}

function logMistake(char) {
  if (!char) return;
  // Standardize space naming
  const key = char === ' ' ? 'Space' : char.toUpperCase();
  state.mistakes[key] = (state.mistakes[key] || 0) + 1;
}

function applyCustomText() {
  const txt = customTextInput.value.trim();
  if (txt.split(/\s+/).length < 5) {
    alert("Please enter a custom text block containing at least 5 words!");
    return;
  }
  resetTest();
}

// --- HISTORICAL DATA STORAGE & GRAPHING ---
let historyData = [];

function loadSavedHistory() {
  const history = localStorage.getItem('neotype_history');
  if (history) {
    try {
      historyData = JSON.parse(history);
    } catch (e) {
      historyData = [];
    }
  }
  updateRecentHistoryTable();
  drawHistoryChart();
  drawMistakesHeatmap();
}

function saveGameToHistory(wpm, acc, err) {
  const record = {
    id: Date.now(),
    mode: state.mode === 'custom' ? 'CUSTOM' : `${state.mode.toUpperCase()} (${state.category.toUpperCase()})`,
    wpm: wpm,
    acc: acc,
    errors: err,
    mistakes: { ...state.mistakes },
    date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  };

  // Add to top of list
  historyData.unshift(record);
  
  // Cap history size
  if (historyData.length > 25) {
    historyData = historyData.slice(0, 25);
  }

  localStorage.setItem('neotype_history', JSON.stringify(historyData));
  
  updateRecentHistoryTable();
  drawHistoryChart();
  drawMistakesHeatmap();
}

function clearHistory() {
  if (confirm("Are you sure you want to clear your entire typing history?")) {
    historyData = [];
    localStorage.removeItem('neotype_history');
    updateRecentHistoryTable();
    drawHistoryChart();
    drawMistakesHeatmap();
  }
}

function updateRecentHistoryTable() {
  historyTbody.innerHTML = '';
  
  if (historyData.length === 0) {
    historyTbody.innerHTML = `<tr><td colspan="5" style="text-align: center;">No games played yet!</td></tr>`;
    return;
  }

  // Display top 5 recent games
  const recent = historyData.slice(0, 5);
  recent.forEach(game => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${game.mode}</td>
      <td style="font-weight: 700; color: var(--primary);">${game.wpm}</td>
      <td>${game.acc}%</td>
      <td>${game.errors}</td>
      <td style="font-size: 0.75rem; opacity: 0.8;">${game.date}</td>
    `;
    historyTbody.appendChild(row);
  });
}

function drawMistakesHeatmap() {
  mistakeKeysContainer.innerHTML = '';
  
  // Aggregate mistakes across the last 5 runs
  const recentRuns = historyData.slice(0, 5);
  const aggMistakes = {};
  
  recentRuns.forEach(run => {
    if (!run.mistakes) return;
    Object.keys(run.mistakes).forEach(key => {
      aggMistakes[key] = (aggMistakes[key] || 0) + run.mistakes[key];
    });
  });

  const sortedMistakes = Object.entries(aggMistakes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8); // Top 8 mistakes

  if (sortedMistakes.length === 0) {
    mistakeKeysContainer.innerHTML = `<span class="no-data-msg">No mistakes logged yet! Keep practicing.</span>`;
    return;
  }

  sortedMistakes.forEach(([key, count]) => {
    const badge = document.createElement('div');
    badge.className = 'mistake-key-badge';
    badge.innerHTML = `
      <span class="keycap">${key}</span>
      <span class="count">${count}x</span>
    `;
    mistakeKeysContainer.appendChild(badge);
  });
}

function drawHistoryChart() {
  chartLinesG.innerHTML = '';
  chartDotsG.innerHTML = '';

  if (historyData.length < 2) {
    // Show empty grid state, we need at least 2 points to draw a trendline
    return;
  }

  // Graph dimensions
  const svgWidth = 600;
  const svgHeight = 240;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 20;
  const plotWidth = svgWidth - paddingLeft - paddingRight;
  const plotHeight = svgHeight - paddingTop - paddingBottom;

  // Pull last 10 runs (chronological order)
  const runs = historyData.slice(0, 10).reverse();
  const pointsCount = runs.length;
  
  // Scaling calculations
  const maxWpmVal = Math.max(...runs.map(r => r.wpm), 90);
  const chartMax = Math.ceil(maxWpmVal / 30) * 30; // Round up to nearest 30 WPM threshold

  // Dynamically update vertical axis text labels
  const axisLabels = historySvg.querySelectorAll('.chart-axis-label');
  if (axisLabels.length === 5) {
    axisLabels[0].textContent = chartMax;
    axisLabels[1].textContent = Math.round(chartMax * 0.75);
    axisLabels[2].textContent = Math.round(chartMax * 0.5);
    axisLabels[3].textContent = Math.round(chartMax * 0.25);
    axisLabels[4].textContent = 0;
  }

  // Build coordinate points
  const points = runs.map((run, index) => {
    const x = paddingLeft + (index / (pointsCount - 1)) * plotWidth;
    const y = paddingTop + plotHeight - (run.wpm / chartMax) * plotHeight;
    return { x, y, wpm: run.wpm, acc: run.acc };
  });

  // 1. Draw Shaded Area Path
  let areaD = `M ${points[0].x} ${paddingTop + plotHeight} `;
  points.forEach(pt => {
    areaD += `L ${pt.x} ${pt.y} `;
  });
  areaD += `L ${points[points.length - 1].x} ${paddingTop + plotHeight} Z`;

  const areaPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  areaPath.setAttribute('d', areaD);
  areaPath.setAttribute('class', 'chart-area');
  chartLinesG.appendChild(areaPath);

  // 2. Draw Connection Trend Line
  let lineD = `M ${points[0].x} ${points[0].y} `;
  for (let i = 1; i < points.length; i++) {
    lineD += `L ${points[i].x} ${points[i].y} `;
  }

  const trendLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  trendLine.setAttribute('d', lineD);
  trendLine.setAttribute('class', 'chart-line');
  chartLinesG.appendChild(trendLine);

  // 3. Draw Dots and hover tooltips
  points.forEach((pt, index) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', pt.x);
    circle.setAttribute('cy', pt.y);
    circle.setAttribute('r', '5');
    circle.setAttribute('class', 'chart-dot');
    
    // Tiny tooltip description
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    title.textContent = `WPM: ${pt.wpm} | ACC: ${pt.acc}%`;
    circle.appendChild(title);
    
    chartDotsG.appendChild(circle);
  });
}
