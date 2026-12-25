// The country arrangement is in audio/porch.py. Render it with audio/score.py country.
// Guitar & piano samples adapted from Nicholaus Brosowsky's tonejs-instruments
// https://github.com/nbrosowsky/tonejs-instruments (Iowa, Karoryfer, VSO2)
// CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ • retuned, filtered & mixed.
// The jig, waltz and short banjo cue are in audio/score.py.
// The fourth record is Drew Estes’ original recording, earned at the piano.
// The hosted game requests recordings as needed. Only the active mix and the next cue
// being prepared are decoded, never the whole soundtrack at launch.
// 5–10 are piano cues. Preserve the cue IDs through jam (19) and
// share the trip's recording instead of adding a second copy to radioTapes.
const firstPianoCue=5,flightCue=15,jamCue=19,sanctuaryKey=20,hearthKey=21;
const records={
 0:{name:'Peaches on the Porch',style:'Country swing · guitar & piano'},
 1:{name:'Wiggles’ Wee Jig',style:'Scottish folk · fiddle & pipes'},
 2:{name:'Waltz at Monticello',style:'Chamber waltz · piano & strings'},
 3:{name:'Slow My Breathing (Instrumental)',style:"One of Kiki's favorites"},
 4:{name:'Galliard of Gdansk',style:'Briar Hollow · fiddle & pipes'},
 [sanctuaryKey]:{name:'Sanctuary',style:'For all who seek wonder.'},
 [hearthKey]:{name:'Homer’s Hearth',style:'A seat by the fire · Shenandoah'}
};
const isRecord=key=>Number.isInteger(key)&&!!records[key];
const radioKeys=()=>[0,1,2,...(G.songUnlocked?[3]:[]),...(G.theaterEarned?[4]:[]),
 ...(G.sanctuaryUnlocked===true?[sanctuaryKey]:[]),...(G.hearthUnlocked===true?[hearthKey]:[])];
function unlockHearth(){
 if(G.hearthUnlocked===true)return false;
 G.hearthUnlocked=true;save();return true
}
function unlockSanctuary(){
 // Only the first visible frame of the overlook earns this record.
 // Leave the current record, repeat mode and mute preference alone.
 if(G.sanctuaryUnlocked===true)return;
 G.sanctuaryUnlocked=true;
 save()
}
function nextRecord(key){
 const keys=radioKeys();
 return keys[(keys.indexOf(key)+1)%keys.length]
}
const recordLevel=k=>G.volume*(k===3?.46:k===sanctuaryKey?.90:k===hearthKey?.78:.62);
const pianoScores=/*PIANO_KEYS*/[];
const soloTitles=['Chopsticks','Ode to Joy','Morning Mood','Butterfly Waltz','Sap Moon Nocturne','The Trash Can Rag'];
const soloIndex=h=>[2,1,0,3,4,5][h.id];
const radioTapes=/*INLINE_MIXES*/[];
let jukebox=null,prepared=null,bandUntil=0,recordPosition=0,lastRecord=-1,musicFailure=false;
function prepareTrack(key){
 if(prepared?.key===key)return prepared;
 const tape=prepared={key,ready:false},recording=key===hearthKey?{url:hearthTrack}:key===sanctuaryKey?{url:mountainTrack}:radioTapes[key];
 // An earlier request may finish after a track change. Only the current
 // selection is allowed to start playback or display a connection error.
 const failed=()=>{
   if(prepared!==tape)return;
   prepared=null;musicFailure=true;stopScore();toast('Radio unavailable. Tap Play to retry.')
 };
 async function bytes(){
   if(!recording.url){
     const data=atob(recording),raw=new Uint8Array(data.length);
     for(let i=0;i<data.length;i++)raw[i]=data.charCodeAt(i);
     return raw.buffer
   }
   for(let attempt=0;attempt<2;attempt++){
     try{
       const response=await fetch(recording.url);
       if(!response.ok)throw Error('Track unavailable');
       return await response.arrayBuffer()
     }catch(error){
       if(attempt||prepared!==tape||!isRecord(key))throw error;
       await new Promise(resolve=>setTimeout(resolve,650));
       if(prepared!==tape)return
     }
   }
 }
 // Accept callback-only WebKit decoders as well as the promise API.
 function readSound(decoder,data){
   return new Promise((ok,fail)=>{
     decoder.decodeAudioData(data,ok,fail)?.then(ok,fail)
   })
 }
 async function decode(data){
   if(prepared!==tape)return;
   const Decoder=window.OfflineAudioContext||window.webkitOfflineAudioContext;
   // Prefer the smaller 32 kHz buffer. If that decoder is unavailable or
   // stalls, use the unlocked effects output. Decoding detaches its input.
   let buffer,timer;
   if(Decoder){
     try{
       buffer=await Promise.race([
         readSound(new Decoder(2,1,32000),data.slice(0)),
         new Promise((_,reject)=>{timer=setTimeout(reject,8000)})
       ])
     }catch{}finally{clearTimeout(timer)}
   }
   if(prepared!==tape)return;
   buffer??=await readSound(ac,data);
   if(prepared!==tape)return;
   tape.ready=true;tape.sound=buffer;wakeMusic()
 }
 bytes().then(decode).catch(failed);
 return tape
}
function stopScore(fade=.09){
 let j=jukebox;if(!j)return;
 jukebox=null;
 const now=ac.currentTime;
 if(isRecord(j.key)){lastRecord=j.key;recordPosition=max(0,now-j.start)%j.duration}
 const vol=j.bus.gain;
 vol.cancelScheduledValues(now);vol.setTargetAtTime(0,now,fade*.22);
 j.source.stop(now+fade+.02)
}
function startScore(tape){
 const key=tape.key,now=ac.currentTime;
 const fade=key===flightCue?.029:jukebox?.key===flightCue?.44:
   !isRecord(key)&&key!==jamCue?.045:
   (key===jamCue||(jukebox&&!isRecord(jukebox.key)))?.14:.32;
 stopScore(fade);
 const player=soloist();
 const flight=kikiFlight(),elapsed=flight?.t||0;
 // From dusk, a trip can last longer than the 68-second score. Repeat
 // the central 24 bars at matching D downbeats, skipping the opening.
 const longNight=key===flightCue&&(flight?.land?.dawn??flight?.end)>tape.sound.duration;
 const cueOffset=longNight&&elapsed>=56?8+(elapsed-8)%48:elapsed;
 // Keep the attack if decoding finished a few frames after lift-off.
 const pos=key===flightCue?(elapsed<.28?0:min(cueOffset,tape.sound.duration-.02)):key===14&&screening?min(screening.elapsed,tape.sound.duration-.01):player?clamp(player.duration-player.sit,0,tape.sound.duration-.01):lastRecord===key&&isRecord(key)?recordPosition:0;
 const source=ac.createBufferSource(),bus=ac.createGain();
 source.buffer=tape.sound;source.loop=isRecord(key)||key===jamCue||longNight;
 if(longNight){source.loopStart=8;source.loopEnd=56}
 // Peaches has the same 144 ms of overlap on either side of its 72 bars.
 // Both cuts sit inside the recording even if the decoder keeps MP3 padding.
 const duration=key===0?180:tape.sound.duration;
 if(key===0){source.loopStart=.144;source.loopEnd=.144+duration}
 const amp=recordLevel(key);
 bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(amp,now+fade);
 source.connect(bus);bus.connect(ac.destination);
 source.onended=()=>{source.disconnect();bus.disconnect()};
 source.start(now,pos+(key===0?source.loopStart:0));
 jukebox={key,source,bus,start:now-(key===flightCue?elapsed:pos),amp,duration};
 prepared=null
}
function wakeMusic(){
 if(!ac||concertPlayer||mountainRide)return;
 if(screening){
   if(ac.state!=='running'||document.hidden||screening.paused||!G.music||musicFailure){stopScore();return}
   if(jukebox?.key!==14){
      const next=screening.score||prepareTrack(14);
      if(next.ready){
        screening.score=next;
        startScore(next)
      }
   }
   return
 }
 const f=kikiFlight();
 if(f&&!f.radio){
   const audible=ac.state==='running'&&!document.hidden&&!paused&&!lock&&G.music&&!musicFailure;
   $('music').classList.toggle('playing',audible);
   if(!audible){stopScore();return}
   if(jukebox?.key===flightCue&&abs(ac.currentTime-jukebox.start-f.t)>.38)stopScore(.075);
   if(jukebox?.key!==flightCue){
     const next=prepareTrack(flightCue);
     if(next.ready)startScore(next)
   }
   if(f.land&&jukebox?.key===flightCue&&!jukebox.landing){
     const left=skyLeft(f);
     jukebox.bus.gain.setTargetAtTime(0,ac.currentTime+left*.34,max(.02,left*.15));
     jukebox.landing=true
   }
   return
 }
 const player=soloist();
 const group=(fx||G.music)&&(player||G.t<bandUntil&&G.crew.some(h=>h.sit&&h.activity==='banjo'));
 const play=ac.state==='running'&&!document.hidden&&!paused&&!musicFailure&&!(player&&lock)&&(group||G.music);
 $('music').classList.toggle('playing',!!play);
 if(!play){stopScore();return}
 const desired=group?(player?soloCue(player):jamCue):G.song;
 if(jukebox?.key!==desired){
   const next=prepareTrack(desired);
   if(next.ready)startScore(next);
   else return
 }
 let j=jukebox,now=ac.currentTime;
 if(j.amp!==recordLevel(j.key)){
   j.amp=recordLevel(j.key);
   j.bus.gain.cancelScheduledValues(now);j.bus.gain.setTargetAtTime(j.amp,now,.037)
 }
 if(group)return;
 if(G.repeatOne){j.changeAt=null;return}
 // Keep a pending handoff across the loop point, even on slow connections.
 const left=j.duration-(now-j.start)%j.duration;
 if(left<2||j.changeAt!=null){
   j.changeAt??=now+left-.32;
   const next=prepareTrack(nextRecord(j.key));
   if(next.ready&&now>=j.changeAt){
     G.song=next.key;startScore(next);save();refreshRadio()
   }
 }
}
function playTogether(seconds){bandUntil=G.t+seconds;wakeMusic()}
function recordCover(el,k){
 el.width=el.height=44;
 paint(el,()=>{
   if(k===hearthKey){
     b(0,0,44,44,grad(0,40,['#311b2a','#bb5227','#ffbe54']));
     e(22,39,30,31,'#552633');e(22,39,27,28,'#ad5631');
     e(22,30,13,13,'#41202b');e(22,30,11,11,'#2f6050');
     for(let i=16;i<32;i+=4)b(i,23,1,14,'#1f4742');
     for(const x of [4,22,40]){
       e(x,25,5,5,'#783c2d');e(x,25,4,4,'#ffd773');
       b(x-4,25,9,1,'#a4512c');b(x,21,1,9,'#a4512c')
     }
     e(27,32,2,2,'#fbc452');
     for(const x of [7,34]){
       b(x-1,34,3,8,'#ffe9a2');e(x,32,1,2,'#ffcd60');e(x,33,1,1,'#fff9d1')
     }
     b(0,41,44,3,'#652c24');return
   }
   if(k===sanctuaryKey){
     // A tiny view of the same overlook, just before the turn.
     b(0,0,44,44,grad(0,24,['#724877','#ed7b6a','#ffcd79','#ffe4a4']));
     b(0,8,12,1,'#ffbf7e');b(5,9,14,1,'#ffa46d');b(32,5,12,1,'#f78767');
     e(29,14,7,7,'#ffcd78');e(29,14,5,5,'#fff6bd');
     for(let i=0;i<3;i++)for(let x=0;x<44;x++){
       const y=round(20+5*i+sin(.18*x+i*3)*3+sin(.55*x+i));
       b(x,y,1,44-y,['#bd6874','#754771','#3b345d'][i])
     }
     for(const [x,y] of [[2,14],[7,22],[41,18],[37,24]]){
       b(x,y,1,44-y,'#241f40');
       for(let i=1;i<16;i++)b(x-fl(i/4),y+i,1+2*fl(i/4),1,'#241f40')
     }
     e(21,44,27,8,'#271e39');
     e(20,36,5,5,'#542439');e(20,36,4,4,'#94402a');
     b(15,32,11,2,'#88a63b');b(13,34,5,2,'#629432');
     for(let x of [16,24])e(x,25,2,2,'#733129');
     e(20,28,6,4,'#672829');e(20,27,5,4,'#bc562e');e(21,26,4,2,'#e18a38');
     b(20,20,1,4,'#333027');b(17,19,3,2,'#526a33');b(21,18,3,2,'#95bc35');
     return
   }
   const bg=[['#d96742','#ffce78'],['#408baa','#ffe8b6'],['#2b305e','#a58bb4'],['#813d66','#ff9761'],['#21365b','#7ac2ab']][k];
   b(0,0,44,44,grad(0,38,bg));
   e(29,12,7,7,k===2?'#ffe9c4':'#ffe896');
   if(k===2){e(26,10,6,6,'#534e80');for(let i=0;i<8;i++)star(i*7%40,3+i*11%14,light,i%2)}
   for(let i=0;i<3;i++){
     for(let u=0;u<44;u++){
       let v=17+i*8+4*sin(u*.1+i*2)+2*sin(u*.24+i);
       b(u,v,1,44-v,[['#bb5c44','#914044','#552b38'],['#557f61','#79a344','#246353'],['#636195','#4b4874','#242841'],['#8d4268','#473366','#1d284b'],['#427777','#235a5f','#173540']][k][i])
     }
   }
   if(k===0){
     for(let j=0;j<3;j++)board(8+j*14,27,4,18);
     b(0,32,44,3,'#422237');b(0,32,44,1,'#eb9452');
     e(16,27,9,9,'#813629');e(16,27,8,8,'#f1703b');e(13,26,5,6,'#ffb641');b(14,18,2,5,ink);leaf(16,21,1,'#608937');b(11,23,2,2,white)
   }else if(k===1){
     for(let x of [9,21,33]){
       let y=x===21?18:26;path([x,43,x-1,y+4,x,y],'#103633',2);
       leaf(x,36,1);leaf(x,34,-1);
       e(x,y,5,4,'#58345e');e(x,y-2,5,4,'#c15d9e');b(x-3,y-5,7,3,'#ffb4d0');
       for(let j=-4;j<=4;j+=2)b(x+j,y-6,1,5,'#ffd5eb');
       e(x,y+3,5,3,'#204d42');b(x-3,y+1,7,3,'#76a649')
     }
   }else if(k===4){
     for(const [x,y] of [[5,6],[13,11],[37,23]])star(x,y,white,1);
     at(17,27,()=>{
       c.rotate(.57);
       for(let [y,w] of [[6,10],[-5,8]]){
         e(0,y,w,w,ink);e(0,y,w-2,w-1,'#cf6024');e(-1,y,w-4,w-3,'#ffab37')
       }
       box(-2,-22,5,21,ink,1);b(-3,-23,7,4,'#813422');
       for(let x of [-5,4]){b(x,-21,2,5,ink);b(x,1,2,6,'#853321')}
       b(-1,-19,2,29,light);b(-2,9,4,6,ink);b(-3,3,7,2,white)
     });
     l(26,40,39,13,ink,3);l(25,39,38,12,light);l(27,40,40,13,honey)
   }else if(k===3){
     for(let i=0;i<12;i++)star(i*29%44,i*13%22,white,i%2);
     b(1,32,42,12,'#1c405e');for(let i=0;i<8;i++)b(20+i*7%14,32+i,i%3+4,1,'#ffa479');
     for(let i of [6,12,37,40]){
       let u=i===12?17:23;poly([i-6,35,i,u,i+6,35],'#25203a');b(i,28,1,11,'#25203a')
     }
     musicNote(18,29,'#ffcd98')
   }else{
     e(19,23,8,8,'#e3c6ba');e(17,22,5,6,'#fff0ba');b(4,26,33,10,'#884452');
     for(let i=6;i<38;i+=6)b(i,28,3,5,'#ffdc82');
     b(4,25,33,2,'#f3dfc2');poly([6,26,19,19,32,26],white);b(10,26,19,11,'#463047');
     for(let i=10;i<30;i+=4)b(i,26,2,11,'#ffe4b0');b(6,37,27,2,'#ffd6a0')
   }
 })
}
function refreshRadio(){
 if($('veil').hidden)return;
 const el=$('body');
 for(let b of el.querySelectorAll('.record button[data-go^=p]')){
   let i=+b.dataset.go.slice(1);if(!records[i])continue;
   let chosen=i===G.song&&G.music&&!musicFailure&&!soloist()&&(!kikiFlight()||kikiFlight().radio);
   b.textContent=chosen?'Playing':'Play';b.classList.toggle('primary',chosen);
   b.setAttribute('aria-label',b.textContent+' '+records[i].name)
 }
}
function musicMenu(){
 const keys=radioKeys();
 const rows=keys.map(i=>'<div class="row record"><canvas class="cover" aria-hidden="true"></canvas><div><h2>'+records[i].name+'</h2><small>'+records[i].style+'</small></div>'+reelButton(i)+act('Play','p'+i)+'</div>').join('');
 panel('Burrow radio',(kikiFlight()&&!kikiFlight().radio?'<small>Now floating to “The Lantern Makers”</small>':'')+rows+
 '<label class="volume">Volume <input id="volume" type="range" min="0" max="100" value="'+round(G.volume*100)+'"><output id="level">'+round(G.volume*100)+'%</output></label>'+
 buttons(act(G.music&&!musicFailure?'Pause music':'Play music','flip',true),act('Next tune','next'))+
 buttons(act('Play all','all',!G.repeatOne),act('Repeat one','single',!!G.repeatOne),act('Effects '+(fx?'on':'off'),'fx'))+
 (G.songUnlocked&&G.song===3?buttons(act('Play from the beginning','p3')):'')+buttons(act('Back to the burrow','exit')),k=>{
   if(k==='exit'){closePanel();return}
   if(k==='concert'){showEncore();return}
   const retry=musicFailure;
   musicFailure=false;
   if(k==='fx'){G.audio=fx=!fx;sfx('tap')}
   else if(k==='all'||k==='single'){G.repeatOne=k==='single';G.radioModeSaved=true}
   else{
     if(soloist())soloist().quiet=true;
     if(k==='flip')G.music=retry||!G.music;
     else cueRecord(k==='next'?nextRecord(G.song):+k.slice(1));
     if(paused&&G.music)pauseGame();
     bandUntil=0
   }
   wakeMusic();save();musicMenu()
 });
 $('body').querySelector('[data-go="single"]').setAttribute('aria-pressed',G.repeatOne);
 $('body').querySelector('[data-go="all"]').setAttribute('aria-pressed',!G.repeatOne);
 $('body').querySelectorAll('.cover').forEach((a,i)=>recordCover(a,keys[i]));refreshRadio();
 $('volume').oninput=e=>{G.volume=+e.target.value/100;$('level').textContent=e.target.value+'%';wakeMusic()};
 $('volume').onchange=save
}

const soloCue=h=>h.activity==='guitar'?16:h.activity==='drums'?17:firstPianoCue+soloIndex(h);
function soloist(){
 return G.crew.find(h=>h.sit&&(h.activity==='piano'||playedPiece(h.activity))&&!h.quiet)
}
function cueRecord(key,seconds=0){
 if(kikiFlight())kikiFlight().radio=true;
 const existing=jukebox?.key===key?jukebox.source.buffer:null;
 stopScore(.12);
 G.song=key;G.music=true;musicFailure=false;bandUntil=0;
 lastRecord=key;recordPosition=seconds;prepared=existing?{key,ready:true,sound:existing}:null;
 wakeMusic()
}
function pianoHands(h,t){
 if(h.waitJam)return [{key:2,press:0},{key:8,press:0}];
 if(h.activity==='piano'){
   const take=pianoScores[soloIndex(h)];
   return take.hands.map((notes,side)=>{
     let [ms,pitch]=notes.findLast(([ms])=>ms<=t*1000)||notes[0];
     const low=soloIndex(h)===0?60:side?(soloIndex(h)===2?64:soloIndex(h)===1?62:60):38;
     const span=soloIndex(h)===0?6:side?(soloIndex(h)===1?8:23):22;
     const key=(side?6:0)+clamp(round((pitch-low)*4/span)-(side&&soloIndex(h)===0?4:0),0,4);
     return {key,press:clamp(1-abs(t*1000-ms-60)/155,0,1)}
   })
 }
 const beat=t*3;
 return [0,1].map(side=>({key:side?6+[1,4,3,1,0,3,2,0][fl(beat)%8]:[0,2,3,1][fl(beat/2)%4],press:.5+.5*cos((beat+side*.45)*TAU)}))
}
