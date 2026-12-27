"""Pre-records every German and English clip with Piper so the app never needs a network.

usage: node tools/list_clips.js > clips.json
       python tools/build_audio.py clips.json VOICE_DIR [shard shards [redo]]
VOICE_DIR holds the Piper models named below (https://huggingface.co/rhasspy/piper-voices).
Clips that already exist are skipped, except for voices listed in redo, for example m2,w2.
"""
import json, os, re, subprocess, sys, tempfile, wave
from piper import PiperVoice, SynthesisConfig

OUT = os.path.join(os.path.dirname(__file__), '../app/src/main/assets/www/audio')
MODELS = {'m': 'de_DE-thorsten-high', 'w': 'de_DE-kerstin-medium',
          'm2': 'de_DE-thorsten-high', 'w2': 'de_DE-kerstin-medium',
          'em': 'en_US-john-medium', 'ew': 'en_US-ljspeech-high'}
# The second man and woman are the same clear voices, moved to a lower pitch at the same speed.
PITCH = {'m2': .86, 'w2': .9}
FIX = [(r'\b112\b', 'eins eins zwei'), (r'\bICE\b', 'I-Zeh-Eh'), (r'\b2019\b', 'zweitausendneunzehn'),
       (r'\bCV\b', 'Lebenslauf'), (r'„|“', '')]

clips = json.load(open(sys.argv[1]))
vdir = sys.argv[2]
shard, shards = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
os.makedirs(OUT, exist_ok=True)
redo = sys.argv[5].split(',') if len(sys.argv) > 5 else []
loaded = {}
for i, (name, voice, text) in enumerate(clips):
    path = os.path.join(OUT, name)
    if i % shards != shard or (os.path.exists(path) and voice not in redo):
        continue
    if voice not in loaded:
        loaded[voice] = PiperVoice.load(os.path.join(vdir, MODELS[voice] + '.onnx'))
    for a, b in FIX if voice[0] != 'e' else []:
        text = re.sub(a, b, text)
    if text[-1] not in '.!?':
        text += '.'
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name, 'wb') as w:
            loaded[voice].synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=1.12))
        rate = loaded[voice].config.sample_rate
        k = PITCH.get(voice)
        shift = f'asetrate={int(rate * k)},aresample={rate},atempo={1 / k:.4f},' if k else ''
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp.name, '-af',
                        shift + 'loudnorm=I=-17:TP=-2,aresample=48000,adelay=60,apad=pad_dur=0.15',
                        '-ac', '1', '-c:a', 'libopus', '-b:a', '24k', '-f', 'ogg', path + '.part'], check=True)
    os.replace(path + '.part', path)
