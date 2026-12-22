#!/usr/bin/env python3
"""usage: tts.py TEXT_FILE OUT_PREFIX [--voice ghaida|fadi] [--set stability=0.65]  -> OUT_PREFIX.mp3 + OUT_PREFIX.align.json (char alignment). Key from env ELEVENLABS_API_KEY (never printed)."""
import base64, json, os, sys, urllib.request
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v = json.load(open(f"{root}/config/voice.json"))
if "--voice" in sys.argv:
    i = sys.argv.index("--voice"); v = {**v, **v["voices"][sys.argv[i+1]]}; del sys.argv[i:i+2]
# optional: --set stability=0.65 (voice settings only; never speed/pitch changes after recording)
while "--set" in sys.argv:
    i = sys.argv.index("--set"); k, val = sys.argv[i+1].split("="); v = {**v, "settings": {**v["settings"], k: float(val)}}; del sys.argv[i:i+2]
text = open(sys.argv[1], encoding="utf-8").read().strip()
body = json.dumps({"text": text, "model_id": v["model_id"], "voice_settings": v["settings"]}).encode()
req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format={v['output_format']}",
    data=body, headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
d = json.load(urllib.request.urlopen(req, timeout=180))
open(sys.argv[2] + ".mp3", "wb").write(base64.b64decode(d["audio_base64"]))
json.dump({"text": text, "alignment": d["alignment"]}, open(sys.argv[2] + ".align.json", "w"), ensure_ascii=False)
print("chars", len(text), "ok")
