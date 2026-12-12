
'use strict';
// Original synthesized score. Audio only starts after an explicit play gesture.
const AUDIO_KEY='arcania.audio.v1';
const MIX_DEFAULTS={master:65,music:45,ambience:55,sfx:70};
const mix={...MIX_DEFAULTS};
const soundscape={profile:null,beat:0,step:0,heart:0,air:0,phrase:0,intensity:0,returnMode:'menu'};
const SCORES={
 heart:{root:32.7,notes:[0,1,7,6],beat:2.1,air:.16,choir:.25},echoheart:{root:36.7,notes:[0,6,1,0,12,3],beat:.62,air:.16,choir:.36},
 hollow:{root:44,notes:[0,6,7,1],beat:2,air:.12,choir:.27},voidhall:{root:38.9,notes:[0,1,8,3],beat:1.8,air:.24,choir:.2},throne:{root:36.7,notes:[0,7,6,1],beat:1.7,air:.16,choir:.26},
 saint:{root:55,notes:[0,6,12,1],beat:.94,air:.15,choir:.35},voidmother:{root:43.65,notes:[0,1,3,8],beat:.82,air:.24,choir:.25},king:{root:36.7,notes:[0,6,0,7,1,12],beat:.64,air:.13,choir:.32},
 refuge:{root:55,notes:[0,7,12,3],beat:2.8,air:.12,choir:.08},
 surface:{root:49,notes:[0,6,12,1],beat:2.4,air:.22,choir:.1},
 catacomb:{root:43.65,notes:[0,7,1,8],beat:2.2,air:.15,choir:.14},
 crypt:{root:46.25,notes:[0,6,3,11],beat:1.9,air:.12,choir:.24},
 sacrifice:{root:41.2,notes:[0,1,7,6],beat:1.7,air:.18,choir:.22},
 combat:{root:49,notes:[0,0,6,1],beat:1.1,air:.11,choir:.12},
 boss:{root:41.2,notes:[0,6,0,1,12,6],beat:.72,air:.12,choir:.27}
};
function resetSoundscape(){Object.assign(soundscape,{profile:null,beat:0,step:0,heart:0,air:0,phrase:0,intensity:0})}
function loadAudioSettings(){try{const raw=JSON.parse(window.localStorage?.getItem(AUDIO_KEY)||'null');if(raw){for(const k of Object.keys(mix))if(Number.isFinite(raw[k]))mix[k]=clamp(Math.round(raw[k]),0,100);muted=raw.muted===true}}catch(e){}}
function persistAudio(){try{window.localStorage?.setItem(AUDIO_KEY,JSON.stringify({...mix,muted}))}catch(e){}}
function syncAudioUI(){for(const k of Object.keys(mix)){$('vol-'+k).value=mix[k];$('val-'+k).textContent=mix[k]+'%'}const label=muted?'Som: desligado':'Som: ligado';for(const id of ['sound','audioMute']){$(id).textContent=label;$(id).setAttribute('aria-pressed',String(muted))}}
function bindAudioSettings(){for(const k of Object.keys(mix))$('vol-'+k).addEventListener('input',e=>setVolume(k,Number(e.target.value)));syncAudioUI()}
function setVolume(k,v){if(!Object.hasOwn(mix,k)||!Number.isFinite(v))return false;mix[k]=clamp(Math.round(v),0,100);persistAudio();syncAudioUI();applyMix();return true}
function toggleSound(){muted=!muted;persistAudio();syncAudioUI();syncAudioMode()}
function openAudioSettings(){if(!['menu','pause'].includes(mode))return;soundscape.returnMode=mode;setMode('audioSettings');syncAudioUI()}
function closeAudioSettings(){if(mode==='audioSettings')setMode(soundscape.returnMode)}
function applyMix(){if(!audio)return;const t=audio.ac.currentTime;audio.master.gain.setTargetAtTime(mode==='play'&&!muted?mix.master/100*.55:0,t,.12);for(const k of ['music','ambience','sfx'])audio.buses[k].gain.setTargetAtTime(mix[k]/100,t,.08)}
function stopVoices(){if(!audio)return;const t=audio.ac.currentTime;for(const v of [...audio.voices]){try{v.gain.gain.cancelScheduledValues(t);v.gain.gain.setTargetAtTime(.0001,t,.025);v.source.stop(t+.10)}catch(e){}}}
function syncAudioMode(){if(mode==='play'&&!muted){soundStart();return}applyMix();if(audio){stopVoices();resetSoundscape()}}
function soundStart(){try{
 if(!audio||audio.ac.state==='closed'){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){$('audioStatus').textContent='Áudio indisponível neste navegador.';return}const ac=new AC(),master=ac.createGain(),compressor=ac.createDynamicsCompressor();master.gain.value=0;compressor.threshold.value=-15;compressor.knee.value=20;compressor.ratio.value=4;compressor.attack.value=.01;compressor.release.value=.25;master.connect(compressor);compressor.connect(ac.destination);const buses={};for(const k of ['music','ambience','sfx']){const b=ac.createGain();b.gain.value=mix[k]/100;b.connect(master);buses[k]=b}
 const noise=ac.createBuffer(1,Math.floor(ac.sampleRate*2),ac.sampleRate),samples=noise.getChannelData(0);let z=0;for(let i=0;i<samples.length;i++){z=.92*z+.08*(Math.random()*2-1);samples[i]=z*2}
 audio={ac,master,buses,noise,voices:new Set()}}
 if(audio.ac.state!=='running'&&!audio.resuming){const engine=audio;const pending=engine.ac.resume();if(pending?.then){engine.resuming=true;pending.then(()=>{engine.resuming=false;$('audioStatus').textContent='Áudio disponível.';if(audio===engine){resetSoundscape();applyMix()}}).catch(()=>{engine.resuming=false;$('audioStatus').textContent='O navegador bloqueou o áudio. Tente retomar o jogo.'})}}applyMix();
 }catch(e){$('audioStatus').textContent='Não foi possível iniciar o áudio. O jogo continua sem som.'}}
function canVoice(bus){return !!audio&&mode==='play'&&!muted&&mix.master>0&&mix[bus]>0&&audio.voices.size<48&&audio.ac.state==='running'}
function emitVoice(bus,opt){
 if(!canVoice(bus))return false;const {ac}=audio,t=ac.currentTime,delay=opt.delay||0,start=t+delay,duration=opt.duration||.4,vol=clamp(opt.volume||.1,.001,.35);
 let source,gain,filter,pan;try{
 source=opt.noise?ac.createBufferSource():ac.createOscillator();if(opt.noise){source.buffer=audio.noise;source.loop=true}else{source.type=opt.type||'sine';source.frequency.setValueAtTime(Math.max(20,opt.freq||110),start);if(opt.end)source.frequency.exponentialRampToValueAtTime(Math.max(20,opt.end),start+duration)}
 gain=ac.createGain();gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(vol,start+Math.min(duration*.4,opt.attack||.025));gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
 let tail=source;if(opt.filter){filter=ac.createBiquadFilter();filter.type=opt.filterType||'bandpass';filter.frequency.value=opt.filter;filter.Q.value=opt.q||.8;tail.connect(filter);tail=filter}
 tail.connect(gain);tail=gain;if(Number.isFinite(opt.pan)&&typeof ac.createStereoPanner==='function'){pan=ac.createStereoPanner();pan.pan.value=clamp(opt.pan,-1,1);tail.connect(pan);tail=pan}tail.connect(audio.buses[bus]);
 const v={source,gain};const cleanup=()=>{audio?.voices.delete(v);for(const n of [source,gain,filter,pan])try{n?.disconnect()}catch(e){}};source.onended=cleanup;audio.voices.add(v);try{source.start(start);source.stop(start+duration+.025)}catch(e){cleanup();return false}return true
 }catch(e){for(const n of [source,gain,filter,pan])try{n?.disconnect()}catch(err){}return false}
}
function positionAudio(p){if(!p)return{pan:0,falloff:1};return{pan:clamp(((p.x-player.x)-(p.y-player.y))/5,-1,1),falloff:1/(1+dist(p,player)*.45)}}
function tone(f=180){emitVoice('sfx',{freq:f,end:f*.62,duration:.65,volume:.17})}
function spatialTone(p,f=72,volume=.33){const {pan,falloff}=positionAudio(p);emitVoice('ambience',{type:'triangle',freq:f,end:f*.68,duration:.65,volume:volume*.5*falloff,pan})}
function bellSound(p){const {pan,falloff}=positionAudio(p);for(const [freq,volume] of [[83,.17],[219,.055],[347,.035]])emitVoice('ambience',{freq,duration:1.7,volume:volume*falloff,pan,attack:.012})}
function whisperSound(p){const {pan,falloff}=positionAudio(p);emitVoice('ambience',{noise:true,filter:1250,q:3,duration:.85,attack:.18,volume:.14*falloff,pan});emitVoice('ambience',{noise:true,filter:640,q:4,duration:1.1,attack:.3,volume:.09*falloff,pan:-pan*.5})}
function combatSound(kind,p){const {pan,falloff}=positionAudio(p);const o={pan,volume:.18*falloff};if(kind==='light'||kind==='heavy'||kind==='dodge'){emitVoice('sfx',{...o,noise:true,filter:kind==='heavy'?440:kind==='dodge'?700:1700,duration:kind==='heavy'?.33:.18,volume:.16});if(kind!=='dodge')emitVoice('sfx',{...o,type:'triangle',freq:kind==='heavy'?105:270,end:kind==='heavy'?48:100,duration:.2})}
 else{emitVoice('sfx',{...o,type:'triangle',freq:kind==='pulse'?58:kind==='kill'?95:130,end:kind==='pulse'?30:45,duration:kind==='pulse'?.75:.25});emitVoice('sfx',{...o,noise:true,filter:kind==='hurt'?210:kind==='pulse'?300:650,duration:.32,volume:.17*falloff})}}
function currentScore(){if(inRefuge(player))return 'refuge';const god=enemies.find(e=>isGod(e)&&e.hp>0&&e.state!=='idle');if(god)return god.type;if(enemies.some(e=>e.type==='warden'&&e.hp>0&&e.state!=='idle'))return 'boss';if(enemies.some(e=>e.hp>0&&e.state!=='idle'&&dist(e,player)<6))return 'combat';return world.area}
function scoreNote(p,index){const f=p.root*2**(p.notes[index%p.notes.length]/12);emitVoice('music',{freq:f,duration:p.beat*1.9,attack:p.beat*.35,volume:.12});emitVoice('music',{type:'triangle',freq:f*2.003,filter:520,duration:p.beat*1.6,attack:p.beat*.25,volume:.045});if(index%2===0){for(const [ratio,band] of [[2,650],[3,1050]])emitVoice('music',{type:'sawtooth',freq:f*ratio,filter:band,q:2.5,duration:p.beat*2.4,attack:p.beat*.65,volume:p.choir*.15})}}
function footstep(){const underground=world.area!=='surface';emitVoice('sfx',{noise:true,filter:underground?1050:420,duration:underground?.13:.20,volume:.08,pan:0});if(underground)emitVoice('sfx',{freq:95,end:45,duration:.11,volume:.045,delay:.045})}
function heartbeat(){for(const delay of [0,.16])emitVoice('ambience',{freq:64,end:35,duration:.15,volume:.09+(100-madness.value)*.001,delay})}
function tickSoundscape(dt,moved=0){
 if(!audio||muted||mode!=='play'||audio.ac.state!=='running')return;const id=currentScore(),p=SCORES[id]||SCORES.surface;if(soundscape.profile!==id){soundscape.profile=id;soundscape.beat=0;soundscape.phrase=0;soundscape.air=0}
 soundscape.beat-=dt;soundscape.air-=dt;soundscape.heart-=dt;
 if(soundscape.beat<=0){scoreNote(p,soundscape.phrase++);soundscape.beat=p.beat}
 if(soundscape.air<=0){emitVoice('ambience',{noise:true,filter:id==='refuge'?310:180+Math.random()*350,q:.7,duration:3.4,attack:1.2,volume:p.air*.3,pan:Math.random()*.8-.4});soundscape.air=3.6+Math.random()*1.8}
 if(madness.value<55&&!inRefuge(player)&&soundscape.heart<=0){heartbeat();soundscape.heart=.56+madness.value*.012}
 soundscape.step+=Math.max(0,moved);const stride=.78;if(soundscape.step>=stride){soundscape.step%=stride;footstep()}
}
