# Gleis B1

An offline Android game for the German B1 exam. You drive a train from Hamburg to Berlin with Fritz the
fox. Each of the twelve cities has a topic, seven stages and a boss.

## What is in it

- **Journey:** 84 stages with flash cards, a three-track article runner, a falling-words arcade game,
  sentence trains, grammar and boss fights
- **Arcade:** endless modes, matching pairs, sentence building and dictation
- **Exam centre:** two full practice exams in the Goethe/ÖSD format with timer, scoring, explanations and
  transcripts, plus two telc Sprachbausteine sets
- **Learning tools:** 408 words with spaced repetition, 16 grammar topics with 154 questions, exam
  phrases and a mistake book
- **English section:** 140 words and 10 grammar topics at level B1 to B2, with listening, dictation, pairs,
  review and its own mistake book. It does not count towards the German exam readiness
- **Snow Rally:** a 3D race for English and German questions. The right answer is the turbo
- **Motivation:** XP, levels, streaks, daily goals, a plan based on the exam date, achievements, a shop
  and a daily reminder
- **Offline:** 1,310 recorded clips in German and English are inside the app. It has no internet permission.

The exam tasks are original practice material, not from Goethe, ÖSD or telc. Writing and speaking are
self-rated: the app checks length, form and some typical mistakes, but does not grade them.

## Build

You need JDK 17+, Gradle 8.13+ and the Android SDK (platform 34). Run `gradle assembleDebug`.

For a release build, set `GLEIS_KEYSTORE` (path) and `GLEIS_KEYSTORE_PASSWORD` (key alias `gleis`), then run
`gradle assembleRelease`. Android only installs an update over an existing app if both have the same key.

## Where things are

| Path | Content |
| --- | --- |
| `app/src/main/assets/www/data` | Words, grammar and exams as plain text. `english.js` holds the English section |
| `app/src/main/assets/www/js` | The game. `rally.js` is the 3D race; it is the only part that uses a library |
| `app/src/main/assets/www/lib` | three.js, bundled for offline use |
| `app/src/main/java` | Android shell: assets, microphone, backup, reminder |
| `tools` | Generates the audio clips |

The game also runs in a desktop browser from any static web server that serves `app/src/main/assets/www`.

The rally has three graphics levels and lowers them by itself on slow phones. To update three.js, run
`npm i three esbuild` and bundle `tools/three_entry.js`:

```
npx esbuild tools/three_entry.js --bundle --minify --format=iife --global-name=THREE --target=chrome80 \
  --legal-comments=inline --outfile=app/src/main/assets/www/lib/three.min.js
```

After changing German or English text, create the missing clips. Without a clip the app uses the phone's own voice.

```
pip install piper-tts
node tools/list_clips.js > clips.json
python tools/build_audio.py clips.json VOICE_DIR
```

## Credits

Speech: Piper with the voices Thorsten (Thorsten Müller, CC0) and Kerstin (CC0) for German, John and LJ Speech (public domain)
for English. 3D: three.js (MIT, see `lib/three-LICENSE.txt`). Typeface: Barlow, SIL Open Font License (`app/src/main/assets/www/fonts/OFL.txt`).
