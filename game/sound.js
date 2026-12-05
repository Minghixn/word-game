// sound.js — tiny WebAudio bleeps for Vowel Void. No audio files: every
// sound is synthesised in the browser, so the game stays fully offline.
'use strict';

const Sound = (function buildSound() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function beep(freq, durationMs, type, volume) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + durationMs / 1000);
  }

  return {
    // A soft pop when the player picks a tile.
    click: function click() { beep(520, 60, 'triangle', 0.08); },
    // A bright chime for a correct vowel.
    correct: function correct() {
      beep(660, 90, 'sine', 0.14);
      setTimeout(function () { beep(880, 120, 'sine', 0.14); }, 70);
    },
    // A low buzz for a wrong vowel.
    wrong: function wrong() { beep(150, 180, 'sawtooth', 0.08); },
    // A rising arpeggio when a whole word is restored.
    wordDone: function wordDone() {
      [523, 659, 784, 1047].forEach(function (f, i) {
        setTimeout(function () { beep(f, 130, 'triangle', 0.12); }, i * 80);
      });
    },
    // A fanfare for winning the game.
    win: function win() {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) {
        setTimeout(function () { beep(f, 200, 'triangle', 0.12); }, i * 110);
      });
    },
    // A descending sigh for losing the game.
    lose: function lose() {
      [392, 330, 262, 196].forEach(function (f, i) {
        setTimeout(function () { beep(f, 220, 'sine', 0.1); }, i * 130);
      });
    },
    toggleMute: function toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted: function isMuted() { return muted; },
  };
})();
