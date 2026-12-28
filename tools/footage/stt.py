#!/usr/bin/env python3
"""usage: stt.py REEL.mp4 SPEC.json  -> ElevenLabs Scribe transcript of the final mix vs the script (key from env, never printed).
Prints the transcript, word match ratio and the script words Scribe did not hear (fix those with tashkeel and rebuild)."""
import json, os, re, subprocess, sys, tempfile, urllib.request, uuid, difflib
reel, spec = sys.argv[1:3]; text = json.load(open(spec))["text"]
wav = tempfile.mktemp(suffix=".mp3"); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", reel, "-vn", "-ac", "1", "-b:a", "96k", wav], check=True)
b = uuid.uuid4().hex; body = b""
for k, v in (("model_id", "scribe_v1"), ("language_code", "ara")):
    body += f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
body += f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.mp3\"\r\nContent-Type: audio/mpeg\r\n\r\n".encode() + open(wav, "rb").read() + f"\r\n--{b}--\r\n".encode()
req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body, headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": f"multipart/form-data; boundary={b}"})
got = json.load(urllib.request.urlopen(req, timeout=180))["text"]
def norm(s):
    s = re.sub(r"[\u064B-\u0652\u0670ـ]", "", s); s = re.sub(r"[إأآ]", "ا", s); s = s.replace("ة", "ه").replace("ى", "ي")
    return re.sub(r"[^\w\s]", " ", s).lower().split()
a, g = norm(text), norm(got); sm = difflib.SequenceMatcher(None, a, g)
miss = [(" ".join(a[i1:i2]), " ".join(g[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
print("TRANSCRIPT:", got); print(f"word match: {sm.ratio()*100:.1f}%  ({len(a)} script words)"); print("differences (script -> heard):", miss)
