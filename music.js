let ctx,bus,beat=0,due=0,mute=false,phase=0,duck=false
function audio(){
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.connect(ctx.destination);due=ctx.currentTime}
 ctx.resume()
}
function tone(f,to,d,v,type='sine',out=bus,bend=.05,t=ctx.currentTime){
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+bend)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(out);o.start(t);o.stop(t+d+.01)
}
function pluck(f){
 for(let [n,v] of [[1,.105],[2,.055],[3,.033],[4.01,.015],[6,.011],[1.007,.052]])tone(f*n*.925,f*n,.44,v,'triangle')
 tone(f*.5,f*.5,.65,.03)
}
function slap(){
 if(!ctx||mute)return
 let buf=ctx.createBuffer(1,ctx.sampleRate*.18|0,ctx.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++){let t=i/ctx.sampleRate;a[i]=(Math.random()*2-1)*(.9*Math.exp(-t*48)+.48*Math.exp(-Math.abs(t-.023)*180))}
 let s=ctx.createBufferSource();s.buffer=buf;s.connect(ctx.destination);s.start()
 tone(260,54,.24,.59,'sine',ctx.destination,.09)
}
function slide(){
 if(ctx&&!mute){tone(490,980,.21,.14,'triangle',ctx.destination,.14);tone(980,155,.42,.16,'triangle',ctx.destination,.31,ctx.currentTime+.12)}
}
const hook=[0,1,4,null,7,5,4,1,0,null,0,1,4,null,1,null,7,8,7,5,4,null,5,4,1,0,null,-1,0,null,null,null]
function tick(){
 if(!ctx)return
 let now=ctx.currentTime,play=mode==='play',quiet=['paused','hit','miss','blocked','timeout','check'].includes(mode)||document.hidden
 bus.gain.setTargetAtTime(quiet||mute?0:duck?.025:play?.22:.55,now,.009)
 if(quiet){due=now;return}
 let step=15/(play?104+66*depth+(rush?Math.min(combo,5)*3:0):mode==='end'?134:111)
 if(now>=due){
 let i=beat%16,k=hook[beat%32]
 if(i===0||i===6||i===10||i===14){tone(178,i===6?125:82,.32,.32,'sine',bus,.1);tone(275,144,.14,.09)}
 if([0,3,4,7,8,11,12,15].includes(i)||play&&depth>.72){tone(526,323,.13,.155);tone(1080,690,.061,.07,'triangle');tone(806,647,.13,.055)}
 if(k!=null)pluck(293.66*2**(k/12))
 if(!i)tone(146.83,146.83,2,.066,'triangle')
 beat++;due=Math.max(due+step,now+.02)
 }
 phase=(beat-(due-now)/step)*Math.PI/4
}
setInterval(tick,16)

