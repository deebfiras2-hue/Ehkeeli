#!/usr/bin/env python3
"""usage: gen_sfx.py OUTDIR  -> ElevenLabs sound-generation for missing series sfx (skips existing files). Key from env, never printed."""
import json,os,sys,urllib.request
out=sys.argv[1]
S={"footsteps":("a few light footsteps on a tiled cafe floor, cartoon, clean",1.2),
"cup-clink":("a small ceramic coffee cup placed on a wooden counter with a clink, then a light slide",0.8),
"coins":("handful of metal coins jingle and bounce on a counter, cartoon, bright",1.0),
"crowd-murmur":("friendly cafe crowd murmur, people chatting outside, warm",4.0),
"paper-unroll":("long paper receipt unrolling fast, continuous paper rustle, comedic",3.0),
"boing":("comedic cartoon boing spring sound",0.8),
"twinkle":("magical sparkle twinkle glint, short, bright chime",0.8),
"motorbike":("small motorbike scooter passing by on a street, doppler",2.5),
"record-scratch":("vinyl record scratch, music stops, comedic",0.8),
"sting-tense":("short dramatic suspense orchestral sting, cliffhanger, cartoon",2.5),
"chalk":("chalk writing quickly on a chalkboard",1.2),
"stamp":("rubber stamp slammed on paper, thud",0.6),
"drawer":("cash register drawer pops open with a bell ding",0.9),
"bell-shake":("small shop door bell jingling rapidly",1.2),
"envelope":("paper envelope sliding under a door on the floor",1.0),
"gulp":("cartoon nervous gulp swallow",0.6),
"steam":("soft hiss of coffee steam, short",1.0)}
for k,(p,d) in S.items():
    f=f"{out}/{k}.mp3"
    if os.path.exists(f):continue
    req=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",data=json.dumps({"text":p,"duration_seconds":d,"prompt_influence":0.5}).encode(),headers={"xi-api-key":os.environ["ELEVENLABS_API_KEY"],"Content-Type":"application/json"})
    try:open(f,"wb").write(urllib.request.urlopen(req,timeout=120).read());print("ok",k)
    except Exception as e:print("fail",k,e)
