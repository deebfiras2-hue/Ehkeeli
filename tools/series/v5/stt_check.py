#!/usr/bin/env python3
"""usage: stt_check.py LINES.json VOICEDIR -> re-runs Scribe v2 on each kept line, prints score; writes VOICEDIR/stt.json"""
import json,sys,os,difflib,importlib.util
spec=importlib.util.spec_from_file_location("v",os.path.dirname(os.path.abspath(__file__))+"/voices.py")
src=open(spec.origin).read().split("for L in lines:")[0].replace("lines=json.load(open(sys.argv[1]));vd=sys.argv[2];only=sys.argv[3:]","")
g={"__file__":spec.origin};exec(src,g)
lines=json.load(open(sys.argv[1]));vd=sys.argv[2];out={}
for L in lines:
    got=g["stt"](f"{vd}/{L['id']}.mp3");r=difflib.SequenceMatcher(None,g["norm"](L["text"]),g["norm"](got)).ratio()
    out[L["id"]]={"script":L["text"],"stt":got,"score":round(r,2)};print(L["id"],round(r,2),got,flush=True)
json.dump(out,open(f"{vd}/stt.json","w"),ensure_ascii=False,indent=1)
