const $ = id => document.getElementById(id);
const paths = {
  play:'M7 4L20 12L7 20Z',pause:'M6 5H10V19H6ZM15 5H19V19H15Z',
  prev:'M5 5V19M19 5L8 12L19 19Z',next:'M19 5V19M5 5L16 12L5 19Z',
  sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
  repeat:'M3 10V8Q3 5 6 5H20M17 2L20 5L17 8M21 14V16Q21 19 18 19H4M7 16L4 19L7 22',
  shuffle:'M3 6H6C11 6 13 18 18 18H21M18 15L21 18L18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6L18 9'
};
function icon(id,name=id){
  const fill=['prev','next','play','pause'].includes(name)?'currentColor':'none';
  $(id).innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"/></svg>`;
}
['play','prev','next','shuffle','repeat','sound'].forEach(id=>icon(id));
const keys='ASDFGHJKL;';
const colors=['ff8cbf','ffb667','fbdf73','a3e98b','62e2db','7bbaff','be98ff','ff89bd','ff996c','adeffc'];
const names='Popcat,Crying Cat,Void,Gag Cat,Polite Cat,Panic Cat,Apple Cat,Smudge,Garfield,Heart Cat,Prayer,Toast,Boss,Chubby,Cough Cat,Punch,Sobbing,Sus Cat,Huh Cat,Bitcoin,Professor,Long Face,Buff Cat,Leaf,Smirk,Wave,Zen,What Cat,Chin,Wink,Mochi,Happy Cat,Namaste,Muscles,Cool Cat,Nap Cat,Manager,Beanie,Gasp,Sandwich,Blush,Boop,Loaf,Cheeks,Towel,Shower Cat,CEO,Shock,Diva,Banana'.split(',');
let lead=Math.floor(Math.random()*50),group=Math.floor(lead/10),auto=false,loops=1,total=0,cursor=0,anchor=0;
const cats=colors.map((color,i)=>{
  const button=document.createElement('button');
  button.className='cat';
  button.style.setProperty('--c','#'+color);
  button.ariaLabel=['Pop','Ginger','Void','Diva','Grumpy','Blep','Banana','Baby'][i]+' meow '+keys[i];
  const bars=Array.from({length:23},(_,j)=>{
    const height=10+Math.abs(Math.sin(j*17+i)*Math.sin(j*Math.PI/22))*89;
    return `<i style="--h:${height}%"></i>`;
  }).join('');
  button.innerHTML=`<div class="photo"><img draggable="false" src="cats/${i}.webp" alt=""></div><div class="wave">${bars}</div><kbd>${keys[i]}</kbd>`;
  $('cats').append(button);
  button.onclick=async()=>{
    if(!auto){lead=group*10+i;cast(group)}
    if(await unlock()) voice(i,ctx.currentTime,.55)
  };
  return button;
});
const songs=[
  ['Miau Funk',130,'4..44.6.4..32.0.','4..44.7.6..54.2.','0..00.2.3..24.3.','6.64.32.0...2.3.'],
  ['Purr Pop',112,'0.2.4.7...6.4...','3.2.0...2.3.2...','0.2.4.7...6.7...','5...4.3.2...0...'],
  ['Zoomies',154,'7.7.4..47.6.4.3.','2.24..3.2.0.2.4.','7.76..4.3.4.6.7.','6..54.3.2.20..4.']
];
let song=0,bpm=130,playing=false,step=0,nextTime,timer;
let ctx,master,sample,noise,loading;
const wav=fetch('meow.wav').then(r=>r.arrayBuffer());
async function unlock(){
  try{
    if(!ctx){
      ctx=new AudioContext();
      master=ctx.createGain();
      master.gain.value=$('volume').value/100;
      master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      loading=wav.then(data=>ctx.decodeAudioData(data));
    }
    await ctx.resume();
    sample=await loading;
    return true;
  }catch{ $('state').textContent='Audio unavailable · reload';return false }
}
const pitches=[-7,-5,-4,-2,0,1,3,5,7,8];
function voice(i,t,duration,double=false){
  const src=ctx.createBufferSource(), gain=ctx.createGain();
  src.buffer=sample;
  const pitch=2**((pitches[i]+(auto?0:((lead*17)%50-25)/14))/12);
  src.playbackRate.setValueAtTime(pitch,t);
  src.playbackRate.exponentialRampToValueAtTime(pitch*.76,t+duration);
  if(double){
    const echo=ctx.createBufferSource(), mix=ctx.createGain();
    echo.buffer=sample;
    echo.playbackRate.value=pitch*.501;
    mix.gain.value=.35;
    echo.connect(mix).connect(gain);
    echo.start(t+.022);
    echo.stop(t+duration+.1);
  }
  src.connect(gain).connect(master);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.85,t+.008);
  gain.gain.setTargetAtTime(.001,t+duration*.64,duration*.13);
  src.start(t,.032);
  src.stop(t+duration+.06);
  setTimeout(()=>{
    const cat=cats[auto?i:lead%10];
    $('count').textContent=(++total).toLocaleString();
    cat.dataset.say=['miau!','mew','meow!','nya~','mrrp'][i%5];
    if(total===1){$('feed').replaceChildren();$('feedTitle').textContent='Meow feed'}
    entry(i,true);
    cat.classList.remove('sing');
    void cat.offsetWidth;
    cat.classList.add('sing');
  },Math.max(0,(t-ctx.currentTime)*1000));
}
function drum(t,freq,end,len,level,type){
  const gain=ctx.createGain();
  let src;
  if(type==='noise'){
    src=ctx.createBufferSource();
    src.buffer=noise;
    const filter=ctx.createBiquadFilter();
    filter.type='highpass';
    filter.frequency.value=freq;
    src.connect(filter).connect(gain);
  }else{
    src=ctx.createOscillator();
    src.type=type;
    src.frequency.setValueAtTime(freq,t);
    src.frequency.exponentialRampToValueAtTime(end,t+len*.29);
    src.connect(gain);
  }
  gain.connect(master);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(level,t+.004);
  gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.start(t);
  src.stop(t+len);
}
const chorus=['7.7.4..47.7.9.8.','7.7.4.42..3.4...','8.8.5..58.8.9.7.','6.64.32.0...2.3.'];
function patternAt(n){
  const bar=Math.floor(n/16);
  return bar>=8?chorus[bar-8]:songs[song][2+[0,1,0,3,2,1,0,3][bar]];
}
function beat(n,t,unit){
  const bar=Math.floor(n/16), k=n%16;
  const pattern=patternAt(n);
  setTimeout(()=>{
    cursor=n;
    anchor=t;
    if(n%64===0 && auto)cast((loops-1)*3+n/64);
    section();
  },Math.max(0,(t-ctx.currentTime)*1000));
  const note=pattern[k];
  if(note!=='.'){
    const gap=pattern.slice(k+1).search(/\d/);
    voice(Number(note),t,Math.min(.55,unit*(gap<0?16-k:gap+1)*1.18+.05),bar>=8);
  }
  if(n>=188 || (n>=124&&n<128))return;
  if([[0,3,6,10,12],[0,4,8,12],[0,3,7,8,11,14]][song].includes(k)){
    drum(t,176,47,.36,.95,'sine');
    const bass=[55,49,43.65,41.2][bar%4];
    drum(t+.036,bass,bass,unit*4,.37,'triangle');
  }
  if(k===4||k===12||(bar%2&&k===15)){
    drum(t,1300,0,.17,.38,'noise');
    drum(t,320,185,.15,.25,'sine');
  }
  if(k%2===0||bar%4===3)drum(t,7200,0,k%4===2?.11:.055,.14,'noise');
}
// Schedule against the audio clock so rendering delays don't change the rhythm.
function schedule(){
  if(nextTime<ctx.currentTime)nextTime=ctx.currentTime+.01;
  while(nextTime<ctx.currentTime+.085){
    if(step===192){
      step=0;
      $('loop').textContent=String(++loops).padStart(2,'0');
      if(!repeating)select(1,true);
    }
    const unit=15/bpm;
    beat(step++,nextTime,unit);
    nextTime+=unit;
  }
}
function status(){
  icon('play',playing?'pause':'play');
  $('play').ariaLabel=playing?'Pause':'Play';
  $('state').textContent=playing?'Now playing':step?'Paused':'Tap to play';
}
$('play').onclick=async()=>{
  const starting=!playing;
  if(!await unlock())return;
  if($('library').open || (starting&&playing))return;
  playing=!playing;
  if(playing){
    nextTime=ctx.currentTime+.025;
    schedule();
    timer=setInterval(schedule,25);
  }else clearInterval(timer);
  status();
};
let repeating=true,shuffle=false;
function modes(){
  $('repeat').ariaPressed=String(repeating);
  $('shuffle').ariaPressed=String(shuffle);
}
$('repeat').onclick=()=>{repeating=!repeating;if(repeating)shuffle=false;modes()};
$('shuffle').onclick=()=>{shuffle=!shuffle;if(shuffle)repeating=false;modes()};
function tempo(value){
  bpm=Math.min(240,Math.max(40,Math.round(value)));
  $('speed').textContent=bpm;
}
function select(dir,automatic=false){
  if(shuffle&&dir===1)dir=Math.random()<.5?1:-1;
  song=(song+dir+songs.length)%songs.length;
  $('title').textContent=songs[song][0];
  highlight();
  if(!automatic)tempo(songs[song][1]);
  step=cursor=0;
  section();
  if(!total)cast(group);
  status();
}

modes();
$('next').onclick=()=>select(1);
$('prev').onclick=()=>select(-1);
$('minus').onclick=()=>tempo(bpm-5);
$('plus').onclick=()=>tempo(bpm+5);
let taps=[];
$('tap').onclick=()=>{
  const now=performance.now();
  taps=taps.filter(t=>now-t<5000);
  if(now-taps.at(-1)>1600)taps=[];
  taps.push(now);
  if(taps.length>1)tempo(60000*(taps.length-1)/(now-taps[0]));
};
let volume=75;
$('volume').oninput=()=>{
  const v=Number($('volume').value);
  if(v)volume=v;
  if(master)master.gain.setTargetAtTime(v/100,ctx.currentTime,.01);
  $('volume').style.setProperty('--vol',v+'%');
  $('sound').ariaLabel=v?'Mute':'Unmute';
  icon('sound',v?'sound':'mute');
};
$('sound').onclick=()=>{
  $('volume').value=Number($('volume').value)?0:volume;
  $('volume').oninput();
};
const dialog=document.querySelector('dialog');
$('help').onclick=()=>dialog.showModal();
$('close').onclick=()=>dialog.close();
document.onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||dialog.open||$('library').open||e.repeat)return;
  if(e.code==='Space'){e.preventDefault();$('play').click()}
  else cats[keys.indexOf(e.key.toUpperCase())]?.click();
};
function entry(i,live){
  const row=document.createElement('div'),id=auto?group*10+i:lead;
  row.innerHTML=`<img src="cats/${id}.webp" alt="">${names[id]}<span style="color:#${colors[i]}">${keys[i]} ♪</span>`;
  if(live)$('feed').prepend(row);
  else $('feed').append(row);
  if($('feed').children.length>24)$('feed').lastChild.remove();
}
function highlight(){
  cats.forEach((cat,i)=>cat.classList.toggle('lead',!auto&&lead===group*10+i));
  $('leadName').textContent=auto?'Choir':names[lead];
  document.querySelector('.cover img').src='cats/'+(auto?group*10:lead)+'.webp';
}
function cast(g){
  group=(g+5)%5;
  if(!auto)lead=group*10+lead%10;
  highlight();
  $('range').textContent=(group*10+1)+'–'+(group*10+10)+' / 50';
  cats.forEach((cat,i)=>{
    const id=group*10+i;
    cat.querySelector('img').src='cats/'+id+'.webp';
    cat.ariaLabel=names[id]+' '+keys[i];
  });
  if(!total){
    $('feed').replaceChildren();
    for(let n=0;n<48;n++){
      const v=patternAt(n)[n%16];
      if(v!=='.')entry(+v,false);
    }
  }
}
function toggleAuto(v){auto=v;$('auto').ariaPressed=String(auto);cast(group)}
$('auto').onclick=()=>toggleAuto(!auto);
$('back').onclick=()=>{toggleAuto(false);cast(group-1)};
$('forward').onclick=()=>{toggleAuto(false);cast(group+1)};
function section(){
  $('verse').ariaPressed=String(cursor<128);
  $('chorus').ariaPressed=String(cursor>=128);
}
function jump(n){
  step=cursor=n;
  section();
  if(!playing)$('play').click();
}
$('verse').onclick=()=>jump(0);
$('chorus').onclick=()=>jump(128);
select(0);
cast(group);
section();

const images=names.map((_,i)=>{const pic=new Image();pic.src="cats/"+i+".webp";return pic});
const chart=document.querySelector('canvas'),pen=chart.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function draw(){
  const w=chart.clientWidth,h=chart.clientHeight,d=devicePixelRatio;
  if(chart.width!==Math.round(w*d)||chart.height!==Math.round(h*d)){
    chart.width=Math.round(w*d);chart.height=Math.round(h*d);
    pen.setTransform(d,0,0,d,0,0);
  }
  pen.clearRect(0,0,w,h);
  const unit=15/bpm;
  const fraction=playing?Math.min(1,Math.max(0,(ctx.currentTime-anchor)/unit)):0;
  const pos=cursor+(reduced.matches?0:fraction);
  $('rate').textContent=bpm;
  $('beat').textContent=((4-cursor%4-fraction)*unit).toFixed(2);
  $('phase').textContent=playing?'● Playing':'Paused';
  const dx=w<550?14:Math.max(15,w/68),head=Math.round(w*.29);
  const y=i=>h-54-i*(h-115)/9;
  pen.font='11px monospace';
  pen.textAlign='center';
  let prev=null;
  for(let j=-Math.ceil(head/dx)-6;j<Math.ceil((w-head)/dx)+1;j++){
    const n=(cursor+j+192)%192,x=Math.round(head+(cursor+j-pos)*dx);
    if(n%4===0){
      pen.fillStyle=n%16?'#17171c':'#27272e';
      pen.fillRect(x,18,1,h-41);
      pen.fillStyle='#797985';
      pen.fillText(String(n/4+1).padStart(2,'0'),x,h-6);
    }
    const v=patternAt(n)[n%16];
    if(v==='.')continue;
    const i=+v,py=y(i),c='#'+colors[i];
    if(prev){
      pen.beginPath();pen.moveTo(prev.x,prev.y);pen.lineTo(x,py);
      pen.strokeStyle='#555563';pen.lineWidth=1.5;pen.stroke();
    }
    prev={x,y:py};
    pen.fillStyle=c;
    pen.fillRect(x-5,py-3,11,6);
    pen.fillRect(x,py-7,1,14);
    pen.globalAlpha=.52;
    pen.fillRect(x-4,h-23,9,-7-i*1.6);
    pen.globalAlpha=1;
    const cycle=(loops-1)*3+Math.floor((cursor+j)/64);
    const pic=images[auto?((cycle+5)%5)*10+i:lead];
    if(pic.naturalWidth&&(n%4===0||patternAt(n)[n%16-1]==='.'&&n%4===2||j===0)){
      const size=j===0?42:Math.min(36,dx*1.8);
      pen.drawImage(pic,x-size/2,py-size-9,size,size);
    }
  }
  pen.fillStyle="#ff8cc499";
  pen.fillRect(head,9,1,h-30);
  pen.beginPath();pen.moveTo(head-6,4);pen.lineTo(head+6,4);pen.lineTo(head,13);pen.fill();
}
let last=0;
function frame(time){
  if(time-last>(playing?16:220)){draw();last=time}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Browsers can suspend AudioContext until the first trusted interaction.
function startOnGesture(){
  if(!playing)$('play').click();
}
document.addEventListener('click',e=>{
  if(!e.target.closest('#songs,#play,#chorus,#verse,#sound,#help')&&!step&&!playing)startOnGesture();
},{once:true});
$('play').click();

// Load YouTube only when the visitor selects the external track.
const library=$('library');
let resumeTrack=false;
$('songs').onclick=()=>{
  resumeTrack=playing;
  playing=false;
  clearInterval(timer);
  status();
  library.showModal();
};
$('dismiss').onclick=()=>library.close();
library.onclose=()=>{
  $('screen').replaceChildren();
  $('video').hidden=true;
  if(resumeTrack&&!playing)$('play').click();
};
songs.forEach(([name,speed],i)=>{
  const button=document.createElement('button');
  button.innerHTML=`${name}<small>${speed} BPM</small>`;
  button.onclick=()=>{
    song=i;
    select(0);
    resumeTrack=true;
    library.close();
  };
  $('tracks').append(button);
});
$('miau').onclick=()=>{
  if(!$('video').hidden)return;
  const frame=document.createElement('iframe');
  frame.title='Montagem Miau (Meow Meow Song)';
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.src='https://www.youtube-nocookie.com/embed/B_DUFF8_5CY?autoplay=1&playsinline=1&loop=1&playlist=B_DUFF8_5CY';
  $('video').hidden=false;
  $('screen').append(frame);
  frame.scrollIntoView({block:'nearest'});
};
