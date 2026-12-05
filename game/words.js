// words.js — the word bank for Vowel Void.
// Every entry is an original clue written for this game. Each word holds at
// least two vowels, because the vowels are exactly what the player restores.
'use strict';

const VOWELS = ['A', 'E', 'I', 'O', 'U'];

const WORDS = [
  { word: 'ELEPHANT', category: 'ANIMAL', clue: 'The largest land animal, with a trunk' },
  { word: 'PENGUIN', category: 'ANIMAL', clue: 'A flightless bird that waddles on ice' },
  { word: 'BUTTERFLY', category: 'ANIMAL', clue: "A caterpillar's colourful second act" },
  { word: 'OCTOPUS', category: 'ANIMAL', clue: 'Eight arms and three hearts' },
  { word: 'DOLPHIN', category: 'ANIMAL', clue: 'A clever sea mammal that clicks and whistles' },
  { word: 'CROCODILE', category: 'ANIMAL', clue: 'A river reptile with a toothy grin' },
  { word: 'KANGAROO', category: 'ANIMAL', clue: 'An Australian hopper with a pocket' },
  { word: 'CHAMELEON', category: 'ANIMAL', clue: 'A lizard that changes colour' },
  { word: 'CHOCOLATE', category: 'FOOD', clue: 'Sweet, made from cocoa beans' },
  { word: 'POPCORN', category: 'FOOD', clue: 'It pops at the movies' },
  { word: 'BANANA', category: 'FOOD', clue: 'A yellow fruit monkeys love' },
  { word: 'AVOCADO', category: 'FOOD', clue: 'Green fruit for guacamole' },
  { word: 'SPAGHETTI', category: 'FOOD', clue: 'Long Italian noodles' },
  { word: 'PINEAPPLE', category: 'FOOD', clue: 'A spiky tropical fruit' },
  { word: 'CUCUMBER', category: 'FOOD', clue: 'Cool, green and crunchy in salads' },
  { word: 'BROCCOLI', category: 'FOOD', clue: 'A green tree on your plate' },
  { word: 'MOUNTAIN', category: 'PLACE', clue: 'Climb it to touch the clouds' },
  { word: 'VOLCANO', category: 'PLACE', clue: 'A mountain that can erupt' },
  { word: 'ISLAND', category: 'PLACE', clue: 'Land surrounded by water' },
  { word: 'CASTLE', category: 'PLACE', clue: "A king's stone fortress" },
  { word: 'LIBRARY', category: 'PLACE', clue: 'A quiet home for books' },
  { word: 'MARKET', category: 'PLACE', clue: 'Stalls, haggling and fresh produce' },
  { word: 'DESERT', category: 'PLACE', clue: 'A dry sea of sand' },
  { word: 'HARBOUR', category: 'PLACE', clue: 'Where ships rest' },
  { word: 'GUITAR', category: 'THING', clue: 'Six strings, strummed or plucked' },
  { word: 'KEYBOARD', category: 'THING', clue: 'You type on it' },
  { word: 'LANTERN', category: 'THING', clue: 'A portable light for dark nights' },
  { word: 'UMBRELLA', category: 'THING', clue: 'It keeps the rain off' },
  { word: 'TELESCOPE', category: 'THING', clue: 'It brings the stars closer' },
  { word: 'COMPASS', category: 'THING', clue: 'It always points north' },
  { word: 'BACKPACK', category: 'THING', clue: 'You carry school on your shoulders' },
  { word: 'MIRROR', category: 'THING', clue: 'It shows your reflection' },
  { word: 'ADVENTURE', category: 'IDEA', clue: 'A bold and exciting journey' },
  { word: 'MYSTERY', category: 'IDEA', clue: 'A puzzle waiting to be solved' },
  { word: 'TREASURE', category: 'IDEA', clue: 'Buried gold, X marks the spot' },
  { word: 'CARNIVAL', category: 'IDEA', clue: 'Rides, games and candy floss' },
  { word: 'SUNSHINE', category: 'IDEA', clue: 'Warm light on a clear day' },
  { word: 'RAINBOW', category: 'IDEA', clue: 'Colours arched across the sky' },
  { word: 'FIREWORK', category: 'IDEA', clue: 'It lights up the night sky' },
  { word: 'JOURNEY', category: 'IDEA', clue: 'A long trip from A to B' },
];

// A tiny deterministic PRNG so screenshot runs can replay the same game.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick `count` distinct words, shuffled with the given seed.
function pickWords(count, seed) {
  const rand = mulberry32(seed);
  const pool = WORDS.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, count);
}

// Turn a word into its voided skeleton: consonants stay visible, every
// vowel becomes a blank slot the player must restore.
function buildSkeleton(word) {
  return word.split('').map(function (ch) {
    return VOWELS.indexOf(ch) >= 0 ? { ch: ch, blank: true, filled: false } : { ch: ch, blank: false, filled: true };
  });
}

function countBlanks(skeleton) {
  return skeleton.filter(function (slot) { return slot.blank; }).length;
}
