[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Minghixn/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Minghixn/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Vowel Void — the word game where the vowels vanished

A mysterious void has swallowed every vowel — A, E, I, O, U — out of each
word. Only the consonants are left. Restore the vowels to rescue the word
before the void eats it for good.

Built for make.fun's **Build a Word Game People Want to Play** bounty
($100 USDC). No install, no network: serve `game/` with any static server
and open `index.html` in desktop Chrome.

## The twist

Most word games ask you to guess a whole word. Vowel Void gives you the
word — minus its vowels. You see the consonant skeleton (`B_N_N_`), a
category and a clue, and you must put back exactly the missing vowels.
Consonants are already there, so every move is a vowel decision: type
`A`, `E`, `I`, `O` or `U` into a glowing blank. A right vowel locks in
green; a wrong one costs a spark. It is a small, fast wordplay puzzle —
part crossword clue, part hangman with the gallows removed, and the
tension is entirely in the vowels.

## How to play

1. Read the category and the clue, then look at the word's skeleton.
2. Click a glowing blank tile (or use ← → to move between blanks), then
   type a vowel — or tap a vowel button below the tiles.
3. A right vowel locks in green (+5 pts). A wrong vowel costs one spark.
   Lose all 5 sparks and the void wins.
4. Rescue all 10 words before the 150-second timer runs out. Longer
   words and hot streaks score more. Stuck? **Hint** reveals one vowel
   for 15 points.

## Controls

| Input | Does |
|---|---|
| `A` `E` `I` `O` `U` keys, or the on-screen vowel buttons | Fill the selected blank |
| Mouse click on a blank tile | Select that blank |
| `←` `→` | Move between blanks |
| `H` | Hint (reveals one vowel, −15 pts) |
| `M` | Mute / unmute sound |
| `Enter` | Start / play again |

## Files

- `game/index.html` — the page: start screen, play screen, end screen
- `game/style.css` — the void look: violet dark, glowing tiles
- `game/words.js` — 40 original words with categories and clues, plus the
  skeleton builder and seeded picker
- `game/sound.js` — WebAudio bleeps, synthesised in the browser, no files
- `game/game.js` — state, timer, scoring, input, and the `?shot=` demo
  states used for the screenshots
- `main.ts` — the make.fun hand-in program: copies `game/` and
  `screenshots/` to the output dir and writes `dossier.json`
- `screenshots/` — real renders: how-to-play, a round in progress, the
  end of a game

## Screenshots

The cover (`1-start.png`) is the how-to-play screen with the rules, the
controls and the twist; `2-play.png` shows a round in progress with the
player's restored vowels and feedback; `3-end.png` shows the end of a
won game with the score breakdown.

## License

MIT — see [LICENSE](LICENSE).
