# Gleis B1

An offline Android game for the German B1 exam. You drive a train from Hamburg to Berlin with Fritz the
fox. Each of the twelve cities has a topic, seven stages and a boss. A separate course trains speaking
from A1 to C2.

## Download

**[Download the APK](https://github.com/mitch-spec4/German-game/releases/latest/download/Gleis-B1.apk)**
(Android 7 or newer, about 75 MB). Open the file on your phone and allow the installation when Android asks.
An update keeps your progress. All versions are on the
[releases page](https://github.com/mitch-spec4/German-game/releases).

## What is in it

- **Speaking course, A1 to C2:** 36 units, six per level. Each has words, phrases to repeat and to say from
  memory, a dialogue in which you play one person, a structure to practise out loud, and a free talk with a
  sample answer. Also 17 pronunciation lessons, 60 topics for free talking, a speaking test for each level, a
  daily training that brings phrases back at the right time, and a short test to find your level
- **It listens:** offline speech recognition marks which words it understood, writes along when you talk
  freely, and counts words, speed and linking words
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
- **Offline:** 2,477 recorded clips in German and English are inside the app. It has no internet permission.

The exam tasks are original practice material, not from Goethe, ÖSD or telc. Writing and speaking are
self-rated: the app checks length, form and some typical mistakes, but does not grade them.

The speaking course checks whether words were understood. It does not judge accent or grammar, and it can
mishear. It is practice, not a certificate, and for C1 and C2 you also need real conversations.

## Build

You need JDK 17+, Gradle 8.13+ and the Android SDK (platform 34). Run `tools/get_model.sh` once to fetch the
speech model (46 MB, checked against its SHA-256), then `gradle assembleDebug`. Add `-Pabis=x86_64` for an emulator.

For a release build, set `GLEIS_KEYSTORE` (path) and `GLEIS_KEYSTORE_PASSWORD` (key alias `gleis`), then run
`gradle assembleRelease`. Android only installs an update over an existing app if both have the same key.

## Where things are

| Path | Content |
| --- | --- |
| `app/src/main/assets/www/data` | Words, grammar and exams as plain text. `english.js` holds the English section, `speak1.js` and `speak2.js` the speaking course |
| `app/src/main/assets/www/js` | The game. `rally.js` is the 3D race; it is the only part that uses a library. `speak.js` is the speaking course |
| `app/src/main/assets/www/lib` | three.js, bundled for offline use |
| `app/src/main/java` | Android shell: assets, microphone, backup, reminder. `SpeechEngine.java` does the listening |
| `tools` | Generates the audio clips and fetches the speech model |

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
for English. Speech recognition: Vosk and its small German model (Alpha Cephei, Apache License 2.0) with JNA (Apache License 2.0). 3D: three.js (MIT, see `lib/three-LICENSE.txt`). Typeface: Barlow, SIL Open Font License (`app/src/main/assets/www/fonts/OFL.txt`).
