// game.js — the whole game loop of Vowel Void: state, timer, scoring,
// input, and the deterministic ?shot= demo states used for screenshots.
'use strict';

const WORDS_PER_GAME = 10;
const GAME_SECONDS = 150;
const MAX_SPARKS = 5;
const HINT_COST = 15;
const POINTS_PER_VOWEL = 5;
const POINTS_PER_WORD = 20;

const Game = (function buildGame() {
  // ----- state -----
  let screen = 'start'; // 'start' | 'play' | 'end'
  let words = [];
  let wordIndex = 0;
  let skeleton = [];
  let selectedBlank = 0;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let sparks = MAX_SPARKS;
  let timeLeft = GAME_SECONDS;
  let timerId = null;
  let guesses = 0;
  let correctGuesses = 0;
  let wordsSolved = 0;
  let wordPoints = 0; // points earned on the current word
  let won = false;
  let lockInput = false;

  // ----- dom helpers -----
  function $(id) { return document.getElementById(id); }
  function showScreen(name) {
    screen = name;
    ['start', 'play', 'end'].forEach(function (n) {
      $('screen-' + n).classList.toggle('active', n === name);
    });
  }

  // ----- word flow -----
  function startGame(seed) {
    const s = typeof seed === 'number' ? seed : (Date.now() % 2147483647);
    words = pickWords(WORDS_PER_GAME, s);
    wordIndex = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    sparks = MAX_SPARKS;
    timeLeft = GAME_SECONDS;
    guesses = 0;
    correctGuesses = 0;
    wordsSolved = 0;
    won = false;
    lockInput = false;
    showScreen('play');
    loadWord();
    startTimer();
    setMessage('Click a glowing blank, then type a vowel.');
  }

  function loadWord() {
    const entry = words[wordIndex];
    skeleton = buildSkeleton(entry.word);
    wordPoints = 0;
    selectedBlank = firstBlankIndex();
    renderWord();
    $('hud-category').textContent = entry.category;
    $('hud-clue').textContent = entry.clue;
    $('hud-progress').textContent = 'Word ' + (wordIndex + 1) + ' of ' + WORDS_PER_GAME;
    updateHud();
  }

  function firstBlankIndex() {
    for (let i = 0; i < skeleton.length; i++) {
      if (skeleton[i].blank) return i;
    }
    return 0;
  }

  function blankPositions() {
    const out = [];
    for (let i = 0; i < skeleton.length; i++) {
      if (skeleton[i].blank) out.push(i);
    }
    return out;
  }

  // ----- rendering -----
  function renderWord() {
    const box = $('tiles');
    box.innerHTML = '';
    skeleton.forEach(function (slot, i) {
      const tile = document.createElement('span');
      // Only restored vowels turn green: consonants were never missing,
      // so they keep their plain tile and the green always means "you did this".
      tile.className = 'tile' + (slot.blank ? ' blank' : '') + (slot.blank && slot.filled ? ' filled' : '')
        + (slot.blank && !slot.filled && i === selectedBlank ? ' selected' : '');
      tile.textContent = slot.filled ? slot.ch : (slot.blank ? '?' : slot.ch);
      tile.dataset.index = String(i);
      if (slot.blank && !slot.filled) {
        tile.addEventListener('click', function () { selectBlank(i); });
      }
      box.appendChild(tile);
    });
  }

  function updateHud() {
    $('hud-score').textContent = String(score);
    $('hud-time').textContent = String(timeLeft);
    const timeEl = $('hud-time');
    timeEl.className = timeLeft <= 20 ? 'danger' : '';
    $('hud-streak').textContent = String(streak);
    $('hud-sparks').textContent = '✦'.repeat(sparks) + '✧'.repeat(MAX_SPARKS - sparks);
  }

  function setMessage(text) { $('hud-message').textContent = text; }

  function selectBlank(i) {
    if (screen !== 'play' || lockInput) return;
    if (!skeleton[i] || !skeleton[i].blank || skeleton[i].filled) return;
    selectedBlank = i;
    Sound.click();
    renderWord();
  }

  function moveSelection(dir) {
    const blanks = blankPositions().filter(function (i) { return !skeleton[i].filled; });
    if (!blanks.length) return;
    let pos = blanks.indexOf(selectedBlank);
    if (pos < 0) pos = 0;
    pos = (pos + dir + blanks.length) % blanks.length;
    selectedBlank = blanks[pos];
    Sound.click();
    renderWord();
  }

  // ----- guessing -----
  function typeVowel(letter) {
    if (screen !== 'play' || lockInput) return;
    const slot = skeleton[selectedBlank];
    if (!slot || !slot.blank || slot.filled) {
      setMessage('Pick a glowing blank first — click one or press ← →.');
      return;
    }
    guesses++;
    if (letter === slot.ch) {
      correctGuesses++;
      slot.filled = true;
      score += POINTS_PER_VOWEL;
      wordPoints += POINTS_PER_VOWEL;
      streak++;
      if (streak > bestStreak) bestStreak = streak;
      Sound.correct();
      setMessage('Yes! ' + letter + ' belongs there. +' + POINTS_PER_VOWEL + ' pts');
      const blanksLeft = blankPositions().filter(function (i) { return !skeleton[i].filled; });
      if (blanksLeft.length === 0) {
        wordComplete();
      } else {
        selectedBlank = blanksLeft[0];
      }
    } else {
      streak = 0;
      sparks--;
      Sound.wrong();
      const tile = document.querySelector('.tile[data-index="' + selectedBlank + '"]');
      if (tile) {
        tile.classList.add('wrong');
        setTimeout(function () { tile.classList.remove('wrong'); }, 400);
      }
      setMessage('No ' + letter + ' there — the void keeps a spark. ' + sparks + ' left.');
      if (sparks <= 0) endGame(false, 'The void ate your last spark.');
    }
    updateHud();
    renderWord();
  }

  function wordComplete() {
    lockInput = true;
    wordsSolved++;
    const bonus = POINTS_PER_WORD + streak * 2;
    score += bonus;
    Sound.wordDone();
    setMessage('Word rescued! +' + bonus + ' pts bonus.');
    updateHud();
    setTimeout(function () {
      lockInput = false;
      wordIndex++;
      if (wordIndex >= WORDS_PER_GAME) {
        endGame(true, 'All ' + WORDS_PER_GAME + ' words rescued before time ran out.');
      } else {
        loadWord();
        setMessage('Next word — the void is getting nervous.');
      }
    }, 900);
  }

  function useHint() {
    if (screen !== 'play' || lockInput) return;
    const open = blankPositions().filter(function (i) { return !skeleton[i].filled; });
    if (!open.length) return;
    // A hint always works, even at 0 points — the cost just floors at zero,
    // so a stuck player is never locked out of the game.
    const pick = open[Math.floor(Math.random() * open.length)];
    skeleton[pick].filled = true;
    const beforeHint = score;
    score = Math.max(0, score - HINT_COST);
    const paid = beforeHint - score;
    streak = 0;
    Sound.click();
    setMessage('Hint: the void gives back a ' + skeleton[pick].ch + '. −' + paid + ' pts');
    if (blankPositions().filter(function (i) { return !skeleton[i].filled; }).length === 0) {
      wordComplete();
    } else {
      selectedBlank = blankPositions().filter(function (i) { return !skeleton[i].filled; })[0];
    }
    updateHud();
    renderWord();
  }

  // ----- timer -----
  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      timeLeft--;
      updateHud();
      if (timeLeft <= 0) endGame(false, 'Time ran out — the void keeps the words.');
    }, 1000);
  }

  function stopTimer() {
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
  }

  // ----- end of game -----
  function endGame(didWin, reason) {
    stopTimer();
    won = didWin;
    if (didWin) score += timeLeft * 2; // time bonus: 2 pts per second left
    updateHud();
    if (didWin) Sound.win(); else Sound.lose();
    const title = $('end-title');
    title.textContent = didWin ? '🎉 YOU BEAT THE VOID!' : '🌑 THE VOID WINS…';
    title.className = 'end-title ' + (didWin ? 'win' : 'lose');
    $('end-subtitle').textContent = reason;
    $('end-score').textContent = String(score);
    const accuracy = guesses ? Math.round((correctGuesses / guesses) * 100) : 0;
    $('end-breakdown').innerHTML =
      '<div>Words rescued <b>' + wordsSolved + ' / ' + WORDS_PER_GAME + '</b></div>'
      + '<div>Best streak <b>' + bestStreak + '</b></div>'
      + '<div>Vowel accuracy <b>' + accuracy + '%</b></div>'
      + '<div>Sparks left <b>' + sparks + '</b></div>'
      + '<div>Time bonus <b>' + (didWin ? '+' + timeLeft * 2 : '+0') + '</b></div>';
    showScreen('end');
  }

  function quitToMenu() {
    stopTimer();
    showScreen('start');
  }

  // ----- deterministic demo states for screenshots (?shot=...) -----
  // start: the how-to-play screen. play: mid-game with some vowels restored
  // and feedback showing. end: a finished, won game with a score breakdown.
  function applyShotState(shot, seed) {
    if (shot === 'start') {
      showScreen('start');
      return;
    }
    if (shot === 'play') {
      startGame(seed);
      stopTimer(); // screenshots must not depend on the clock
      timeLeft = 112;
      // Restore the first two vowels of word 1, as if the player just played them.
      const blanks = blankPositions();
      blanks.slice(0, 2).forEach(function (i) { skeleton[i].filled = true; });
      score = 25;
      streak = 2;
      bestStreak = 2;
      guesses = 2;
      correctGuesses = 2;
      selectedBlank = blanks[2] !== undefined ? blanks[2] : blanks[0];
      setMessage('Yes! ' + skeleton[blanks[1]].ch + ' belongs there. +5 pts');
      updateHud();
      renderWord();
      return;
    }
    if (shot === 'end') {
      startGame(seed);
      stopTimer();
      // Fast-forward to a completed, won run.
      wordsSolved = WORDS_PER_GAME;
      score = 480;
      bestStreak = 6;
      streak = 6;
      sparks = 3;
      guesses = 25;
      correctGuesses = 23;
      timeLeft = 30;
      endGame(true, 'All 10 words rescued before time ran out.');
      return;
    }
    showScreen('start');
  }

  // ----- input wiring -----
  function bindEvents() {
    $('btn-start').addEventListener('click', function () { startGame(); });
    $('btn-again').addEventListener('click', function () { startGame(); });
    $('btn-quit').addEventListener('click', quitToMenu);
    $('btn-hint').addEventListener('click', useHint);
    $('btn-mute').addEventListener('click', function () {
      const muted = Sound.toggleMute();
      $('btn-mute').textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    });
    document.querySelectorAll('.vowel-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { typeVowel(btn.dataset.vowel); });
    });
    document.addEventListener('keydown', function (ev) {
      const key = ev.key.toUpperCase();
      if (screen === 'start' && (key === 'ENTER' || key === ' ')) { ev.preventDefault(); startGame(); return; }
      if (screen === 'end' && key === 'ENTER') { ev.preventDefault(); startGame(); return; }
      if (screen !== 'play') return;
      if (key === 'ARROWLEFT') { ev.preventDefault(); moveSelection(-1); return; }
      if (key === 'ARROWRIGHT') { ev.preventDefault(); moveSelection(1); return; }
      if (key === 'H') { useHint(); return; }
      if (key === 'M') { $('btn-mute').click(); return; }
      if (VOWELS.indexOf(key) >= 0) { typeVowel(key); return; }
      if (/^[A-Z]$/.test(key)) {
        setMessage('Only vowels are missing — A, E, I, O, U. Consonants are already there!');
      }
    });
  }

  function init() {
    bindEvents();
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    const seed = parseInt(params.get('seed') || '7', 10);
    if (shot) applyShotState(shot, isNaN(seed) ? 7 : seed);
    else showScreen('start');
  }

  // Exposed for the in-browser play test only.
  return {
    init: init,
    _state: function () {
      return {
        screen: screen, score: score, sparks: sparks, timeLeft: timeLeft,
        wordIndex: wordIndex, wordsSolved: wordsSolved, streak: streak,
        won: won, word: words[wordIndex] ? words[wordIndex].word : null,
        skeleton: skeleton.map(function (s) { return s.filled ? s.ch : '_'; }).join(''),
      };
    },
    _typeVowel: typeVowel,
    _useHint: useHint,
    _startGame: startGame,
  };
})();

document.addEventListener('DOMContentLoaded', Game.init);
