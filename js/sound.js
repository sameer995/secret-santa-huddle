/* Sound engine — every sound is synthesised in the browser with the Web Audio API (no audio files needed). Carols are public-domain melodies. */
let AC=null,master,musicBus,sfxBus,NOISE;
function ac(){
 if(!AC){
  AC=new (window.AudioContext||window.webkitAudioContext)();
  master=AC.createGain();master.gain.value=.85;
  const comp=AC.createDynamicsCompressor();master.connect(comp);comp.connect(AC.destination);
  musicBus=AC.createGain();musicBus.connect(master);sfxBus=AC.createGain();sfxBus.connect(master);
  NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 if(AC.state==="suspended")AC.resume();
 return AC;
}
const NI={C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11};
function hz(n,tr=0){const m=n.match(/^([A-G][#b]?)(-?\d)$/);const midi=NI[m[1]]+(+m[2]+1)*12+tr;return 440*Math.pow(2,(midi-69)/12)}
function P(str){return str.trim().split(/\s+/).map(tok=>{const [n,b]=tok.split(":");return [n,parseFloat(b)]})}
function rep(str,n){return Array(n).fill(str).join(" ")}
function noiseHit(dest,t,dur,type,fq){const s=AC.createBufferSource();s.buffer=NOISE;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fq;s.connect(f);f.connect(dest);s.start(t,Math.random()*.5);s.stop(t+dur)}
function tone(dest,f,t,dur,voice){
 const g=AC.createGain();g.connect(dest);
 if(voice==="kick"){const o=AC.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);o.start(t);o.stop(t+.4);return}
 if(voice==="snare"){g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);noiseHit(g,t,.22,"bandpass",1800);return}
 if(voice==="hat"){g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);noiseHit(g,t,.06,"highpass",8000);return}
 if(voice==="jingle"){g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);noiseHit(g,t,.18,"highpass",7000);
   const g2=AC.createGain();g2.connect(dest);g2.gain.setValueAtTime(.12,t+.05);g2.gain.exponentialRampToValueAtTime(.001,t+.2);noiseHit(g2,t+.05,.2,"highpass",9000);return}
 if(voice==="bell"||voice==="box"){
  const parts=voice==="bell"?[[1,1],[2,.35],[3.01,.14],[4.2,.07]]:[[1,1],[2,.22],[4,.05]];
  const len=Math.max(dur,.25)+(voice==="bell"?1.1:.7);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(voice==="bell"?.32:.4,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+len);
  parts.forEach(([m,a])=>{const o=AC.createOscillator();o.type=voice==="box"?"triangle":"sine";o.frequency.value=f*m;const pg=AC.createGain();pg.gain.value=a;o.connect(pg);pg.connect(g);o.start(t);o.stop(t+len+.05)});return}
 if(voice==="brass"){
  const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(700,t);lp.frequency.linearRampToValueAtTime(2600,t+.06);lp.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.025);g.gain.setValueAtTime(.16,t+Math.max(dur-.05,.03));g.gain.linearRampToValueAtTime(0,t+dur+.08);
  [-6,6].forEach(d=>{const o=AC.createOscillator();o.type="sawtooth";o.frequency.value=f;o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+dur+.1)});return}
 if(voice==="bass"){const o=AC.createOscillator();o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.01,t+dur+.05);o.connect(g);o.start(t);o.stop(t+dur+.1);return}
 // beep / default
 const o=AC.createOscillator();o.type="square";o.frequency.value=f;g.gain.setValueAtTime(.14,t);g.gain.setValueAtTime(.14,t+dur*.9);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(g);o.start(t);o.stop(t+dur+.02);
}
/* play several tracks together; returns handle with stop() */
function playSong(tracks,{bpm=140,loop=false,bus,gain=.6}={}){
 ac();const out=AC.createGain();out.gain.value=gain;out.connect(bus||musicBus);
 const spb=60/bpm,h={stopped:false};
 function sched(t0){let end=t0;tracks.forEach(tr=>{let t=t0;tr.seq.forEach(([n,b])=>{if(n!=="R"){n.split("+").forEach(x=>tone(out,x==="X"?0:hz(x,tr.tr||0),t,b*spb*.92,tr.voice))}t+=b*spb});end=Math.max(end,t)});return end}
 function run(t0){if(h.stopped)return;const end=sched(t0);h.timer=setTimeout(()=>{if(h.stopped)return;if(loop)run(end);else{h.done=true;h.onend&&h.onend()}},Math.max(0,(end-AC.currentTime-(loop?.25:0))*1000))}
 run(AC.currentTime+.06);
 h.stop=()=>{if(h.stopped)return;h.stopped=true;clearTimeout(h.timer);const n=AC.currentTime;out.gain.cancelScheduledValues(n);out.gain.setValueAtTime(out.gain.value,n);out.gain.linearRampToValueAtTime(0,n+.35);setTimeout(()=>out.disconnect(),500)};
 return h;
}

/* ---------- melodies (public-domain carols) ---------- */
const JB=P("E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4");
const BASSMAP={C:"C3:1 G2:1 C3:1 G2:1",F:"F2:1 C3:1 F2:1 C3:1",G:"G2:1 D3:1 G2:1 D3:1",D:"D3:1 A2:1 D3:1 A2:1"};
const JB_BASS=P("C C C C F C D G C C C C F C G C".split(" ").map(c=>BASSMAP[c]).join(" "));
const WW=P("D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3");
const DH_A="G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2";
const DH=P(DH_A+" "+DH_A);
const SN=P("G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3");
const OCT=P("G3:1 C4:.75 C4:.25 C4:1.5 D4:.5 E4:.75 E4:.25 E4:1.5 E4:.5 D4:.5 E4:.5 F4:1 B3:1 D4:1 C4:2");
const JOY=P("C5:1 B4:.75 A4:.25 G4:1.5 F4:.5 E4:1 D4:1 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:3");
const TUNES=[
 {name:"Deck the Halls",seq:DH,bpm:150},
 {name:"We Wish You a Merry Christmas",seq:WW,bpm:150},
 {name:"Silent Night",seq:SN,bpm:120},
 {name:"Jingle Bells",seq:JB,bpm:180},
 {name:"Joy to the World",seq:JOY,bpm:110},
 {name:"O Christmas Tree",seq:OCT,bpm:95}
];

/* ---------- songs ---------- */
const songWelcome=()=>playSong([{seq:JB,voice:"bell",tr:12},{seq:JB_BASS,voice:"bass"},{seq:P(rep("X:1",64)),voice:"jingle"}],{bpm:150,loop:true,gain:.55});
const songGifts=()=>playSong([{seq:WW,voice:"box",tr:12},{seq:P("G2:3 C3:3 A2:3 D3:3 B2:3 E3:3 C3:3 D3:3 G2:3 G2:1"),voice:"bass"},{seq:P(rep("X:1",28)),voice:"jingle"}],{bpm:132,loop:true,gain:.6});
const songParty=()=>{const ch=["C4+E4+G4","A3+C4+E4","F3+A3+C4","G3+B3+D4"];const stab=ch.map(c=>`${c}:.5 R:.5 ${c}:.5 R:1 ${c}:.5 R:1`).join(" ");
 const bass=["C2","A1","F1","G1"].map(r=>rep(`${r}:.5`,8)).join(" ");
 return playSong([{seq:P(rep("X:1",16)),voice:"kick"},{seq:P(rep("R:1 X:1",8)),voice:"snare"},{seq:P(rep("R:.5 X:.5",16)),voice:"hat"},{seq:P(stab),voice:"brass"},{seq:P(bass),voice:"bass",tr:12}],{bpm:124,loop:true,gain:.6})};
const songCelebrate=()=>playSong([{seq:JB,voice:"brass",tr:12},{seq:JB_BASS,voice:"bass"},{seq:P(rep("X:1",64)),voice:"kick"},{seq:P(rep("R:1 X:1",32)),voice:"snare"},{seq:P(rep("X:1",64)),voice:"jingle"}],{bpm:176,loop:true,gain:.55});

/* ---------- sound effects ---------- */
function siren(sec=4.5){ac();const t=AC.currentTime,g=AC.createGain();g.connect(sfxBus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.26,t+.12);g.gain.setValueAtTime(.26,t+sec-.35);g.gain.linearRampToValueAtTime(0,t+sec);
 const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3200;lp.connect(g);
 [0,9].forEach(d=>{const o=AC.createOscillator();o.type="sawtooth";o.detune.value=d;o.connect(lp);const F=o.frequency;F.setValueAtTime(650,t);for(let c=0;c*1.1<sec;c++){F.linearRampToValueAtTime(1450,t+c*1.1+.55);F.linearRampToValueAtTime(650,t+c*1.1+1.1)}o.start(t);o.stop(t+sec)})}
function nagiosBeep(){ac();const t=AC.currentTime;const g=AC.createGain();g.gain.value=.9;g.connect(sfxBus);[0,.17,.34].forEach(o=>tone(g,1046,t+o,.11,"beep"));tone(g,784,t+.55,.28,"beep")}
function chime(notes,gap=.12){ac();const t=AC.currentTime;notes.forEach((n,i)=>tone(sfxBus,hz(n),t+i*gap,.3,"bell"))}
function sleighBells(sec=3){ac();const t=AC.currentTime;for(let i=0;i<sec*14;i++)tone(sfxBus,0,t+i/14+Math.random()*.03,.1,"jingle")}
function drumroll(sec=2.4){ac();const t=AC.currentTime;const g=AC.createGain();g.connect(sfxBus);g.gain.setValueAtTime(.25,t);g.gain.linearRampToValueAtTime(1,t+sec);
 for(let x=0;x<sec;x+=.045)tone(g,0,t+x,.05,"snare");
 const c=AC.createGain();c.connect(sfxBus);c.gain.setValueAtTime(.45,t+sec);c.gain.exponentialRampToValueAtTime(.001,t+sec+1.8);noiseHit(c,t+sec,1.9,"highpass",5000);
 const f=AC.createGain();f.connect(sfxBus);f.gain.value=1.4;["C4","E4","G4","C5"].forEach(n=>tone(f,hz(n),t+sec,1.1,"brass"));tone(sfxBus,0,t+sec,.3,"kick")}
function buzzer(){ac();const t=AC.currentTime;[160,171].forEach(f=>tone(sfxBus,f,t,.9,"beep"))}
function hohoho(){try{if(!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance("Ho! Ho! Ho! Merry Christmas, everyone!");u.pitch=.2;u.rate=.75;u.volume=1;speechSynthesis.speak(u)}catch(e){}}


/* ---------- extra carols + "full song" arrangement for the tune game ---------- */
const HARK=P("G4:1 C5:1 C5:1.5 B4:.5 C5:1 E5:1 E5:1 D5:1 G5:1 G5:1 G5:1.5 F5:.5 E5:1 D5:1 E5:2");
const NOEL=P("E4:.5 D4:.5 C4:1.5 D4:.5 E4:.5 F4:.5 G4:2 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2");
const BUILTIN={deck:{seq:DH,bpm:150},wewish:{seq:WW,bpm:150},silent:{seq:SN,bpm:120},jingle:{seq:JB,bpm:180},
  joy:{seq:JOY,bpm:110},otree:{seq:OCT,bpm:95},hark:{seq:HARK,bpm:120},noel:{seq:NOEL,bpm:110}};
function fullSong(b){
  const n=Math.ceil(b.seq.reduce((s,x)=>s+x[1],0));
  return playSong([{seq:b.seq,voice:"bell",tr:12},{seq:b.seq,voice:"box"},{seq:P(rep("X:1",n)),voice:"jingle"},
    {seq:P(rep("X:2",Math.ceil(n/2))),voice:"kick"}],{bpm:b.bpm*.9,loop:true,gain:.6});
}
