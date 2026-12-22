#!/usr/bin/env python3
"""usage: gen_sfx.py OUTDIR -> ElevenLabs sound-generation for the v4 sfx (skips existing files). Key from env, never printed."""
import json,os,sys,urllib.request
out=sys.argv[1]
S={"zap":("cartoon electric zap, short crackle of electricity, comedic",0.7),
"glass-assemble":("pieces of broken glass tinkling and clicking back together in reverse, magical, cartoon",1.2),
"fly-buzz":("a single house fly buzzing around in a quiet room, close",1.6),
"slap":("cartoon forehead slap, flat hand smack on skin, comedic",0.5),
"keys-jingle":("a ring of metal keys jingling, short",0.7),
"heart-pop":("cute soft bubbly pop, cartoon love hearts appearing",0.6),
"sack-steps":("tiny cartoon footsteps of a small heavy sack hopping, plop plop plop",0.9),
"bills-grab":("quick grab of paper money bills, crisp paper swipe and rustle",0.6),
"sad-trombone":("sad trombone wah wah wah wah, comedic fail",2.0),
"heels":("slow footsteps of a woman in low heels on a stone street at night, approaching",2.0),
"flash":("old camera flash pop with a short whine, flashback",0.7),
"kiss":("cartoon smooch kiss sound, mwah",0.5),
"coins-drop":("many coins pouring into a big glass jar, clinking",2.0),
"cash-ching":("cash register ka-ching bell",0.8),
"tick-roll":("fast mechanical counter digits rolling, clicking",0.8)}
for k,(p,d) in S.items():
    f=f"{out}/{k}.mp3"
    if os.path.exists(f):continue
    req=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",data=json.dumps({"text":p,"duration_seconds":d,"prompt_influence":0.6}).encode(),headers={"xi-api-key":os.environ["ELEVENLABS_API_KEY"],"Content-Type":"application/json"})
    try:open(f,"wb").write(urllib.request.urlopen(req,timeout=120).read());print("ok",k,flush=True)
    except Exception as e:print("fail",k,e,flush=True)
