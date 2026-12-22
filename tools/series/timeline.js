// builds the episode timeline (line start times, word times, lip-sync chars, sfx cues) from script + per-line alignment
const fs=require('fs'),path=require('path');
const TEMPO={g:1.1,m:1.0,l:1.0};
module.exports=function build(scriptPath,voiceDir){
  const sc=JSON.parse(fs.readFileSync(scriptPath,'utf8'));let cursor=0.08;const lines=[],byId={};
  for(const L of sc.lines){
    const al=JSON.parse(fs.readFileSync(`${voiceDir}/${L.id}.align.json`,'utf8')).alignment;
    const f=TEMPO[L.who],cs=al.character_start_times_seconds.map(x=>x/f),ce=al.character_end_times_seconds.map(x=>x/f);
    const t0=L.id==='g0'?0.08:cursor+L.gap;const text=L.parts.map(p=>p[1]).join(' ');
    let pos=0;const words=L.parts.map(p=>{const i=text.indexOf(p[1],pos);pos=i+p[1].length;return{d:p[0],s:t0+cs[i],e:t0+ce[pos-1]};});
    const chars=[];for(let i=0;i<text.length;i++)chars.push([t0+cs[i],t0+ce[i],text[i]]);
    const o={id:L.id,who:L.who,tempo:f,t0,t1:t0+ce[ce.length-1],file:`${L.id}.mp3`,words,chars,text};
    lines.push(o);byId[L.id]=o;cursor=o.t1;}
  return{lines,byId,end:cursor+1.1};
};
