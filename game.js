const $=id=>document.getElementById(id),ui=$('ui'),bug=$('bug'),fx=$('fx'),dialog=$('dialog'),track=$('track'),shadow=$('shadow')
const words='苹果 apple 香蕉 banana 牛奶 milk 面包 bread 鸡蛋 egg 水 water 奶酪 cheese 大米 rice 鱼 fish 蛋糕 cake 咖啡 coffee 茶 tea 果汁 juice 鸡肉 chicken 土豆 potato 番茄 tomato 洋葱 onion 胡萝卜 carrot 柠檬 lemon 葡萄 grape 盐 salt 糖 sugar 黄油 butter 汤 soup 沙拉 salad 桃子 peach 梨 pear 西瓜 watermelon 草莓 strawberry 蜂蜜 honey 厨房 kitchen 勺子 spoon 餐叉 fork 盘子 plate 碗 bowl 杯子 cup 瓶子 bottle 桌子 table 椅子 chair 冰箱 fridge 门 door 窗户 window 地板 floor 毛巾 towel 肥皂 soap 书 book 铅笔 pencil 书包 schoolbag 鞋子 shoes 蟑螂 cockroach'.split(' ')
let dict={};for(let i=0;i<words.length;i+=2)dict[words[i+1]]=words[i]
let rush=false,left=45000,confused=0,grace=0,restarts=0,closing=0,seen,novel,previous=0
const pack=$('pack'),huh=$('huh')
const SR=window.SpeechRecognition||window.webkitSpeechRecognition
let db={},mode='home',depth=0,rec,debug=false,queue,fresh,deck,word,combo,best,wins,errors,done,learnIndex,stamp=0,last=0,serial=0,heard='',tries,storageOK=true
try{db=JSON.parse(localStorage.roachV1||'{}')}catch{storageOK=false}
const art={},btn=(title,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+title+'</button>'
for(let n of ['idle','panic','escape','revive','flat',...Array.from({length:12},(_,i)=>'run'+i)]){let a=new Image;a.src='assets/'+n+'.png';art[n]=a}
function sprite(n){if(bug.src!==art[n].src)bug.src=art[n].src}
function sound(){mute=!mute;$('music').textContent=mute?'×':'♫';if(!mute&&!voiceWanted)safeAudio();safeTick()}
$('music').onclick=sound
// Music must not prevent buttons or microphone initialization.
function safeAudio(){try{audio();return !!ctx}catch(e){console.warn('Music unavailable',e);return false}}
function safeTick(){try{tick()}catch(e){console.warn('Music tick failed',e)}}
function safeCancelSpeech(){try{window.speechSynthesis?.cancel()}catch(e){console.warn(e)}}
function stop(){endVoice();releaseProbe();serial++;duck=false;safeCancelSpeech()}
function state(s,keepVoice=false){if(!keepVoice)stop();mode=s;huh.hidden=true;confused=0;stamp=performance.now();dialog.innerHTML='';fx.innerHTML='';track.hidden=!['play','waiting','hit','miss','paused','check','timeout','blocked'].includes(s);pack.hidden=track.hidden;if(ctx)safeTick()}
function modal(title,msg,actions){dialog.innerHTML='<article><h2>'+title+'</h2><p>'+msg+'</p>'+actions+'</article>'}
function home(){
 state('home');depth=0;rush=false
 let all=Object.keys(dict),due=all.filter(w=>db[w]?.due<=Date.now()).sort((a,b)=>db[a].due-db[b].due),newList=all.filter(w=>!db[w])
 deck=due.concat(newList).slice(0,10)
 if(!deck.length)deck=all.sort((a,b)=>db[a].due-db[b].due).slice(0,10)
 fresh=deck.filter(w=>!db[w])
 ui.innerHTML='<div class="hero"><h1>螂里<b>个螂</b></h1><div class="tag">开口说英文 · 拖鞋自动拍</div></div><div class="bottom"><div>本局新词 <strong>'+fresh.length+'</strong>　 /　 到期复习 <strong>'+due.length+'</strong></div>'+btn('开始灭螂　▶','consent()','primary')+'<button id="rush" onclick="rush=true;consent()">⚡ 45 秒闪电局</button><div>'+(fresh.length?btn('先学新词','study()','link'):'')+btn('键盘听写','start(false,true)','link')+btn('键盘调试','start(true)','link')+btn('语音检测','helpMic()','link')+'</div><small>语音版 0.1.7　·　建议戴耳机</small></div>'
}
function consent(){modal(rush?'45 秒闪电局':'准备开麦',(rush?'连续答对会加速。放它溜扣 1 秒，稍后再拍！只在监听答题时计时。':'看中文，说英文。说对了，拖鞋替你出手。')+'<br><br><small>测麦音量在本机显示；游戏声波表示浏览器检测到声音。浏览器可能将音频发送至云端识别，本游戏不保存录音。学习记录仅保存在本机。</small>',btn('同意并开麦','start(false)','primary')+(rush?btn('键盘调试','start(true)','link'):'')+btn('返回','home()','link'))}
function speak(w,after){
 let id=serial,called=false
 function finish(){if(!called&&serial===id){called=true;duck=false;after?.()}}
 if(!window.speechSynthesis)return finish()
 let u=new SpeechSynthesisUtterance(w);u.lang='en-US';u.rate=.85;u.onend=u.onerror=finish;duck=true;speechSynthesis.speak(u);setTimeout(finish,2600)
}
function study(i=0){
 if(!fresh.length)return consent()
 learnIndex=i;state('study');word=fresh[i]
 ui.innerHTML='<div class="bubble">新词 '+(i+1)+' / '+fresh.length+'<h2 style="font-size:1.8em">'+word+'</h2>'+dict[word]+'</div><div class="bottom"><span id="heard">听一遍，再跟读</span><div class="bar">'+btn('▷ 发音','stop();speak(word)')+btn('开麦跟读','practice()')+'</div>'+btn(i===fresh.length-1?'进入挑战':'下一个词',i===fresh.length-1?'consent()':'study(learnIndex+1)','primary')+btn('回首页','home()','link')+'</div>';speak(word)
}
function practice(){stop();modal('开麦跟读','浏览器可能使用云端识别。本游戏不保存音频，跟读不计入回忆成绩。',btn('同意并跟读','dialog.innerHTML=\'\';listen(true)','primary')+btn('返回','study(learnIndex)','link'))}
function start(test,dictation=false){
 stop();assist=dictation;debug=test;seen=new Set;novel=new Set;left=45000;depth=0;queue=[...deck]
 if(rush){queue.push(...Object.keys(dict).filter(w=>!deck.includes(w)));for(let i=queue.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}}
 tries={};combo=best=wins=errors=done=0;next()
}
function next(autoVoice=true){
 if(!queue.length)return end()
 word=queue.shift();seen.add(word);if(!db[word])novel.add(word);previous=depth;depth=done?.08:0;closing=0;restarts=0;grace=0;tries[word]=(tries[word]||0)+1;resume(autoVoice)
}
function resume(autoVoice=true){
 state('waiting',voiceWanted&&!debug&&!assist);last=0;grace=0
 ui.innerHTML='<header>'+btn('Ⅱ','pauseGame()')+'<div class="roundProgress">'+(debug?'调试':'厨房')+' · 第 '+(done+1)+' 题<progress aria-label="本轮进度" value="'+done+'" max="'+(done+queue.length+1)+'"></progress><small>剩 '+(queue.length+1)+' 题</small></div><div id="combo"><img src="assets/combo.svg">×'+combo+'</div></header><div class="bubble">说出这个单词！<h2>'+dict[word]+'</h2></div><div class="bottom">'+(debug?'<form onsubmit="event.preventDefault();answer($(\'entry\').value)"><input id="entry" placeholder="调试输入英文" autocomplete="off" required> <button>拍！</button></form>':'<div class="mic" id="meter"><img alt="" src="assets/wave.svg"><button type="button" id="micToggle" aria-label="开启麦克风"><img alt="" src="assets/mic.svg"></button><img alt="" src="assets/wave.svg"></div><small id="voiceStatus" role="status">准备开麦</small>')+'<span id="heard" aria-live="polite">尚未收到英文</span><div class="bar">'+btn('给个提示','miss()','link')+btn('跳过','skip()','link')+'</div></div>'
 ui.insertAdjacentHTML('beforeend','<div id="clock"><div><i id="fill"></i></div><span id="secs"></span></div>')
 if(rush){ui.querySelector('header div').innerHTML='<strong id="total"></strong>　拍中 '+wins;ui.querySelector('.bar').innerHTML=btn('想不起来','miss()','link')+btn('放它溜','skip()','link')}
 if(assist)return dictate();if(!debug){$('micToggle').onclick=toggleVoice;ui.querySelector('.bar').insertAdjacentHTML('beforeend',btn('语音检测','helpMic()','link'));}
 if(debug){mode='play';say('键盘调试 · 不写入学习记录');$('entry').focus()}else if(voiceWanted){rec?._newQuestion?.();syncVoice();if(!rec&&!retryTimer)startVoice(false)}else if(autoVoice)startVoice(true);else setVoice('off','麦克风已暂停 · 点击继续')
}
function say(x){const el=mode==='blocked'&&$('diagText')?$('diagText'):$('heard');if(el)el.textContent=x}
function shrug(text='没听清，再说一次'){
 if(!active())return
 confused=performance.now()+820;huh.hidden=false;say(text)
 huh.animate([{transform:'scale(.2) rotate(-30deg)'},{transform:'scale(1.3) rotate(16deg)'},{transform:'scale(1)'}],410)
}
let probe=null,assist=false,probeClock=0,probeSource=null,probeStarting=false
const appleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
function releaseProbe(){
 clearTimeout(probeClock);probeStarting=false
 if(probeSource){probeSource.disconnect();probeSource=null}
 if(probe){probe.getTracks().forEach(t=>t.stop());probe=null}
}
function voiceUnavailable(reason){if(active())holdVoice(reason)}
let diagnosticFromHome=false
function helpMic(){
 if(!active()&&mode!=='blocked'&&mode!=='home')return
 if(mode!=='blocked')diagnosticFromHome=mode==='home'
 state('blocked')
 modal('语音检测','分两步检测：先看麦克风是否收到声音，再看浏览器是否识别出英文。两个检测不会同时占用麦克风。',
 '<section class="diagnostic"><b>① 麦克风收音</b><progress style="width:100%" id="vol" max="100" value="0"></progress><div id="signal" role="status">尚未检测</div><button id="measure" onclick="probeMic()">开始测音量</button></section><section class="diagnostic"><b>② 英文识别</b><div id="diagText" role="status">请试说 apple</div><button id="diagToggle" onclick="diagnoseVoice()">开始测识别</button></section>'+btn(diagnosticFromHome?'返回首页':'返回语音游戏',diagnosticFromHome?'home()':'resume()','primary')+(diagnosticFromHome?'':btn('键盘听写（可选）','dictate()','link'))+btn('回首页','home()','link'))
}
function diagnoseVoice(){
 if(mode!=='blocked')return
 if(voiceWanted){endVoice();say('英文识别已停止');return}
 ++serial;releaseProbe();$('vol').value=0;$('signal').textContent='音量检测已停止';$('measure').textContent='开始测音量';startVoice(true,'diagnostic')
}
async function probeMic(){
 if(voiceWanted){endVoice();say('英文识别已停止')}
 if(probe||probeStarting){++serial;releaseProbe();$('measure').disabled=false;$('measure').textContent='开始检测';$('signal').textContent='检测已停止';$('vol').value=0;return}
 const id=++serial
 probeStarting=true;$('measure').textContent='取消检测';$('signal').textContent='等待麦克风授权…'
 let stream
 try{
 if(!navigator.mediaDevices?.getUserMedia)throw new Error('浏览器不支持收音')
 stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false})
 if(id!==serial||mode!=='blocked'){stream.getTracks().forEach(t=>t.stop());return}
 probe=stream;probeStarting=false
 if(!safeAudio()||!ctx)throw new Error('AudioContextUnavailable')
 if(bus)bus.gain.value=0
 if(ctx.state!=='running')await ctx.resume()
 if(id!==serial)return
 const meter=ctx.createAnalyser(),buf=new Float32Array(1024)
 probeSource=ctx.createMediaStreamSource(stream);meter.fftSize=1024;probeSource.connect(meter)
 $('measure').textContent='停止检测'
 function measure(){
 if(id!==serial||mode!=='blocked')return
 const tr=stream.getAudioTracks()[0]
 if(!tr||tr.readyState==='ended'){releaseProbe();$('signal').textContent='麦克风连接已中断';$('measure').textContent='重新检测';return}
 meter.getFloatTimeDomainData(buf)
 const power=Math.sqrt(buf.reduce((n,x)=>n+x*x,0)/buf.length)
 $('vol').value=Math.min(100,power*1400)
 $('signal').textContent=tr.muted?'设备静音或暂不可用':power>.008?'已收到声音 · 检测保持开启':'等待声音 · 检测保持开启'
 requestAnimationFrame(measure)
 }
 measure()
 }catch(err){if(id!==serial)return;releaseProbe();$('signal').textContent=err.name==='NotAllowedError'?'麦克风权限未授权':'无法读取麦克风：'+err.name;$('measure').textContent='重新检测'}
}
function dictate(reason='听写辅助 · 本题不存成绩'){
 assist=true;state('play');last=performance.now()
 ui.querySelector('.bottom').innerHTML='<form id="dictForm"><input id="spoken" lang="en-US" autocapitalize="none" autocomplete="off" autocorrect="off" placeholder="输入或用英文键盘听写" required><button>拍！</button></form><span id="heard"></span><div class="bar">'+btn('切回语音','assist=false;resume()','link')+btn('想不起来','miss()','link')+btn('跳过','skip()','link')+'</div>'
 say(reason)
 $('dictForm').onsubmit=e=>{
 e.preventDefault()
 if(!assist||mode!=='play')return
 const v=$('spoken').value.trim()
 if(!match(v)){shrug('没匹配，再试一次');$('spoken').select();return}
 $('spoken').blur();answer(v)
 }
}
// Keep one recognition session across successful answers. Browser recognizers
// may end themselves; retry with bounded backoff, then require explicit tap.
let voiceWanted=false,voiceReady=false,voicePhase='off',voiceMessage='麦克风未开启',voiceSound=false,retryTimer=0,voiceEpoch=0,failures=0,voiceWatchdog=0,processingTimer=0
function syncVoice(){
 if(mode==='blocked'&&$('diagToggle'))$('diagToggle').textContent=voiceWanted?'停止测识别':'开始测识别'
 const b=$('micToggle'),label=$('voiceStatus'),box=$('meter')
 if(!b||!label||!box)return
 label.textContent=voiceMessage
 b.setAttribute('aria-label',voiceWanted?'暂停麦克风':'开启麦克风')
 b.setAttribute('aria-pressed',String(voiceWanted))
 box.dataset.voice=voicePhase
 box.classList.toggle('live',voiceSound&&voiceReady)
 // A binary speech-activity indicator, not a fake amplitude meter.
 box.style.setProperty('--amp',voiceSound&&voiceReady?'.72':'.12')
 if(active()&&!debug&&!assist){mode=voiceReady?'play':'waiting';if(!voiceReady)last=0}
}
function setVoice(phase,message){voicePhase=phase;voiceMessage=message;syncVoice()}
function detachVoice(){
 clearTimeout(voiceWatchdog);clearTimeout(processingTimer);voiceWatchdog=processingTimer=0
 const old=rec;rec=null;voiceReady=false;voiceSound=false
 if(old){for(const key of ['onstart','onaudiostart','onsoundstart','onsoundend','onspeechstart','onspeechend','onresult','onnomatch','onerror','onend','onaudioend'])old[key]=null;try{old.abort()}catch{}}
}
function endVoice(){
 voiceWanted=false;++voiceEpoch;clearTimeout(retryTimer);retryTimer=0;detachVoice()
 voicePhase='off';voiceMessage='麦克风已暂停';duck=false;if(mode==='blocked'&&$('diagToggle'))$('diagToggle').textContent='开始测识别'
}
function holdVoice(reason){endVoice();setVoice('error',reason+' · 点击麦克风重试')}
function toggleVoice(){
 if(!active()||debug||assist)return
 if(voiceWanted){endVoice();setVoice('off','麦克风已暂停 · 点击继续');return}
 startVoice(true)
}
function startVoice(manual=false,practice=false){
 try{if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})}catch{}
 if(window.isSecureContext===false){const msg='当前页面不是安全连接，无法使用麦克风';if(practice)say(msg);else holdVoice(msg);return}
 if(manual){clearTimeout(retryTimer);retryTimer=0;failures=0}
 if(rec)return
 if(!SR){if(practice)say('此浏览器没有语音识别接口，请用 Safari 打开');else holdVoice('此浏览器不支持语音识别，请用 Safari 打开');return}
 voiceWanted=true;voiceReady=false;voiceSound=false;duck=true
 const epoch=++voiceEpoch
 let r,accepted=false;const finalIndices=new Set
 try{r=rec=new SR()}catch{if(practice){endVoice();say('无法启动语音服务')}else holdVoice('无法启动语音服务');return}
 const valid=()=>voiceWanted&&epoch===voiceEpoch&&rec===r
 r.lang='en-US';r.interimResults=true;r.continuous=!practice&&!appleMobile;r.maxAlternatives=3
 if(practice==='diagnostic'&&$('diagToggle'))$('diagToggle').textContent='停止测识别'
 if(!practice)setVoice('connecting','正在请求麦克风权限…');else say('正在请求麦克风权限…')
 function retry(reason){
 if(!valid())return
 detachVoice()
 if(practice){endVoice();say(reason+' · 请重新跟读');return}
 if(++failures>3){holdVoice(reason);return}
 setVoice('connecting',reason+' · 正在恢复连接…')
 const token=voiceEpoch
 retryTimer=setTimeout(()=>{retryTimer=0;if(voiceWanted&&token===voiceEpoch&&active())startVoice(false)},Math.min(1800,300*2**(failures-1)))
 }
 r.onstart=()=>{if(valid()){if(!practice)setVoice('connecting','语音服务已启动 · 等待收音…');else say('等待收音…')}}
 function ready(){
 if(!valid())return
 clearTimeout(voiceWatchdog);voiceWatchdog=0
 voiceReady=true
 if(!practice)setVoice('listening','正在听 · 请说英文');else say('正在听 · 请跟读')
 }
 r.onaudiostart=ready
 function sound(){if(!valid())return;clearTimeout(processingTimer);ready();voiceSound=true;if(!practice)setVoice('hearing','检测到声音 · 正在识别…');else say('检测到声音 · 正在识别…')}
 function waitForResult(){
 clearTimeout(processingTimer)
 processingTimer=setTimeout(()=>{if(valid()&&voiceReady){if(!practice)setVoice('listening','未收到完整英文 · 请再说一次');else say('未收到完整英文 · 请再试一次')}},6000)
 }
 function quiet(){if(!valid())return;voiceSound=false;if(!practice&&!accepted){setVoice('processing','正在等待识别结果…');waitForResult()}}
 r.onsoundstart=r.onspeechstart=sound;r.onsoundend=r.onspeechend=quiet
 r.onaudioend=()=>{if(valid()){voiceReady=false;voiceSound=false;if(!practice)setVoice('connecting','收音结束 · 等待语音服务恢复…')}}
 r.onresult=e=>{
 if(!valid())return
 clearTimeout(voiceWatchdog);voiceWatchdog=0
 for(let i=e.resultIndex??0;i<e.results.length;i++){
 const result=e.results[i],v=result?.[0]?.transcript?.trim()
 if(!v||finalIndices.has(i))continue
 if(result.isFinal)finalIndices.add(i)
 if(!practice&&(!active()||accepted))continue
 say((result.isFinal?'识别：':'听写中：')+v)
 if(!result.isFinal){if(!practice)setVoice('processing','正在识别…');waitForResult();continue}
 clearTimeout(processingTimer);failures=0
 if(practice==='diagnostic'){endVoice();say('识别成功：'+v+' · 可以再次检测');return}
 const alternatives=Array.from({length:result.length},(_,j)=>result[j]?.transcript?.trim()).filter(Boolean)
 // Show actual primary transcript and only accept a matching alternative.
 const correct=alternatives.find(match)
 if(practice){endVoice();say(correct?'跟读成功！':'识别：'+v+' · 再试一次');return}
 if(correct){accepted=true;mode='play';answer(correct);return}
 say('识别：'+v+' · 与目标不符，再试一次')
 setVoice(voiceReady?'listening':'connecting',voiceReady?'正在听 · 再说一次':'收音已结束 · 等待恢复')
 }
 }
 // Reset per-question acceptance while retaining a healthy recognition session.
 r._newQuestion=()=>{accepted=false}
 r.onnomatch=()=>{if(valid()){clearTimeout(processingTimer);say('没有匹配到英文 · 再说一次');if(!practice)setVoice(voiceReady?'listening':'connecting',voiceReady?'正在听 · 再说一次':'等待语音服务恢复…')}}
 r.onerror=e=>{
 if(!valid())return
 if(['no-speech','aborted'].includes(e.error))return retry('暂未收到英文')
 const reason=({'not-allowed':'麦克风或语音权限未授权','network':'语音服务网络异常','audio-capture':'麦克风不可用','service-not-allowed':'浏览器拒绝语音服务'})[e.error]||'识别中断：'+e.error
 if(practice){endVoice();say(reason)}else holdVoice(reason)
 }
 r.onend=()=>{if(valid())retry('语音服务已结束')}
 voiceWatchdog=setTimeout(()=>{if(valid()&&!voiceReady){if(practice){endVoice();say('收音启动超时，请重试')}else holdVoice('收音启动超时')}},10000)
 try{r.start()}catch(e){if(practice){endVoice();say('启动失败：'+e.name)}else holdVoice('启动失败：'+e.name)}
}
function listen(practice=false){startVoice(true,practice)}

function match(v){return [word,...({fridge:['refrigerator'],schoolbag:['school bag'],shoes:['shoe'],cockroach:['roach'],egg:['an egg'],apple:['an apple']}[word]||[])].includes(v.toLowerCase().replace(/[.!?,。！？，]/g,'').trim())}
function active(){return mode==='play'||mode==='waiting'}
function answer(v){
 if(mode!=='play'||!v.trim())return
 if(!match(v)){if(debug){entry.select()}shrug('听到「'+v.slice(0,14)+'」 再来一次！');return}
 state('hit',voiceWanted&&!assist&&!debug);wins++;best=Math.max(best,++combo);record('win');say('✓ '+word+'　连击 ×'+combo);$('combo').lastChild.textContent='×'+combo
 fx.innerHTML='<img id="shoe" src="assets/slipper.svg"><img id="dust" src="assets/smoke.svg"><img id="pow" src="assets/pow.svg">'
 let y=46+(.44*depth+.56*depth**2)*23
 $('shoe').style.cssText='width:22%;left:39%;top:'+(y-21)+'%;transform-origin:50% 96%'
 $('shoe').animate([{transform:'translate(135%,-190%) rotate(80deg)'},{transform:'translateY(0) rotate(-30deg)',offset:.27},{transform:'translateY(0) rotate(-30deg)',offset:.53},{transform:'translate(160%,-180%) rotate(48deg)'}],{duration:580,fill:'forwards'})
 for(let [n,w,d] of [['dust',54,6],['pow',42,21]]){
 $(n).style.cssText='width:'+w+'%;left:'+(50-w/2)+'%;top:'+Math.max(25,y-d)+'%'
 $(n).animate([{transform:'scale(0)'},{transform:'rotate(-12deg) scale(1.16)',offset:.23},{transform:'scale(1)',offset:.76},{opacity:0,transform:'scale(1.2)'}],{delay:150,duration:520,fill:'both'})}
 setTimeout(()=>{if(mode==='hit'){slap();ui.parentNode.animate([{transform:'translateY(0)'},{transform:'translateY(8px)'},{transform:'translateY(-4px)'},{transform:'none'}],170)}},150)
}
function record(result){
 if(debug||assist)return
 let old=db[word]||{},now=Date.now(),stage=result==='win'?Math.min(5,(old.stage??-1)+1):result==='miss'?-1:old.stage??-1
 let due=result==='win'?now+[10,1440,4320,10080,21600,43200][stage]*60000:result==='miss'?now+600000:old.due||now
 db[word]={stage,due,last:now,result,hints:(old.hints||0)+(result==='miss'),history:[...(old.history||[]),[now,result]].slice(-60)}
 try{localStorage.roachV1=JSON.stringify(db)}catch{storageOK=false}
}
function retry(){if(tries[word]<2)queue.splice(Math.min(3,queue.length),0,word)}
function miss(){
 if(!active()&&mode!=='check')return
 state('miss');combo=0;errors++;record('miss');retry();slide();say('溜了！　'+dict[word]+' · '+word)
 ui.querySelector('.bubble').innerHTML=dict[word]+'<h2 style="font-size:1.7em">'+word+'</h2>'
 let id=serial;setTimeout(()=>{if(id===serial)speak(word)},480)
}
function skip(){if(!active()&&mode!=='timeout')return;const wasOff=!voiceWanted&&!debug&&!assist;if(rush){combo=0;retry();left=Math.max(0,left-1000)}record('skip');if(rush&&!left)return end();done++;if(wasOff){next(false)}else{stop();next()}}
function pauseGame(){if(!active())return;state('paused');modal('中场休息','它也得喘口气。',btn('继续','resume()','primary')+btn('回首页','home()','link'))}
function timeout(){if(rush){record('timeout');combo=0;retry();done++;return next()}state('timeout');record('timeout');modal('踩线了！','这次不计错。',btn('再说一次','depth=.35;resume()','primary')+btn('稍后再来','retry();done++;next()')+btn('跳过','skip()','link'))}
function end(){
 let isRush=rush;state('end');ui.innerHTML='<div class="hero"><h1 style="font-size:12cqw">收工，<b>扭一个</b></h1><div class="tag">'+(assist?'听写辅助 · 仅语音题保存':debug?'键盘调试 · 未保存':rush?'闪电局 · 45 秒':'本局结束')+'</div></div><div class="bottom"><h2>拍中 <strong>'+wins+'</strong> 次</h2><p>新词 '+novel.size+'　复习 '+(seen.size-novel.size)+'　独立词 '+seen.size+'<br>正确率 '+(wins+errors?Math.round(100*wins/(wins+errors))+'%':'—')+'　最高连击 ×'+best+'</p>'+btn('再来一局','replay()','primary')+btn('回首页','home()','link')+(storageOK?'':'记录未保存')+'</div>'
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='blocked'){endVoice();releaseProbe();++serial;const signal=$('signal'),measure=$('measure');if(signal)signal.textContent='检测已暂停';if(measure)measure.textContent='开始测音量';if($('diagText'))$('diagText').textContent='识别检测已暂停'}pauseGame();if(mode==='study'||mode==='hit'||mode==='miss')stop();ctx?.suspend()}else if(!voiceWanted&&mode!=='blocked'&&!mute){try{ctx?.resume().catch(()=>{})}catch{}}})
function replay(){let old=rush;home();rush=old;start(debug,assist)}
window.addEventListener('pagehide',()=>{pauseGame();stop()})
function fitKeyboard(){
 const v=window.visualViewport
 if(!v)return
 const editing=document.activeElement?.tagName==='INPUT'
 document.body.style.height=editing?v.height+'px':''
 document.body.style.transform=editing?'translateY('+v.offsetTop+'px)':''
 document.body.classList.toggle('typing',editing&&v.height<540)
}
window.visualViewport?.addEventListener('resize',fitKeyboard)
window.visualViewport?.addEventListener('scroll',fitKeyboard)
document.addEventListener('focusin',fitKeyboard);document.addEventListener('focusout',()=>requestAnimationFrame(fitKeyboard))
function frame(now){
 let t=now-stamp,dt=last?Math.min(70,now-last):0;last=now
 let game=!track.hidden
 let speed=assist&&!rush?15000:rush?Math.max(3300,6600-combo*430):9000
 const moving=mode==='play'&&(debug||assist||voicePhase==='listening')
 if(moving){
 closing+=dt
 if(rush)left=Math.max(0,left-dt)
 depth=Math.min(1,depth+dt/speed)
 if(rush&&now>grace){if(!left){end();return requestAnimationFrame(frame)}else if(depth>=1){timeout();return requestAnimationFrame(frame)}}
 }
 if($('fill')){
 $('fill').style.transform='scaleX('+(1-depth)+')';$('secs').textContent=rush?((1-depth)*speed/1000).toFixed(1)+'s':!moving?'等待中':depth>=1?'快开口！':'正在逼近'
 $('clock').classList.toggle('hot',(1-depth)*speed<2000&&moving)
 if($('total'))$('total').textContent=(left/1000).toFixed(1)+'s'
 }
 if(confused&&now>confused){confused=0;huh.hidden=true}
 if(mode==='hit'&&t>630||mode==='miss'&&t>2450){if(document.hidden)return requestAnimationFrame(frame);done++;next();return requestAnimationFrame(frame)}
 let p=depth*.44+.56*depth**2,run=moving&&depth<1,dance=mode==='end',r=ctx?.state==='running'?phase:now/370,s=Math.sin(r)
 let y=game?46+23*p:dance?57:mode==='home'?58:64,x=50,h=game?14+28*p:dance?31:36,angle=0
 let side=done%2?1:-1,join=done?Math.max(0,1-closing/520):0
 if(game&&!pack.hidden&&['play','waiting','hit','miss'].includes(mode)){
  let shift=mode==='hit'?Math.min(1,t/630):mode==='miss'?Math.min(1,t/780):0
  for(let i=0;i<3;i++){
   let el=pack.children[2-i];el.hidden=i>=queue.length||i>=2
   if(el.hidden)continue
   let v=r*(1+i*.06)+i*2.4,sw=Math.sin(v),lane=i===0?side:i===1?-side:side*.44
   let py=[41,37,34][i]+shift*2+(moving?sw*.25:0)
   let px=50+lane*(8+i*3)+sw*.7
   let size=[11,8,6][i]+shift*1.5
   let img=art.idle
   if(el.src!==img.src)el.src=img.src
   el.style.cssText='height:'+size+'%;top:'+py+'%;left:'+px+'%;transform:rotate('+sw*9+'deg);opacity:'+(1-i*.13)
  }
 }
 let squash=1
 if(run){
  x+=Math.sin(depth*12)*4+2*s-side*join*16;angle=s*(6+depth*4)-side*join*16;y-=Math.abs(s)*.85
  squash=1+Math.cos(r*2)*.043-(done?0:Math.max(0,1-closing/350)*.19)
  if(confused){angle=12*Math.sin(now/44);squash=.92;huh.style.left=(x+12)+'%';huh.style.top=Math.max(30,y-h*.74)+'%'}
 }
  if(!game){angle=s*(dance?14:4);x+=s*(dance?6:1.2);y-=Math.abs(s)*(dance?2:1)}
 if(mode==='miss'){x-=Math.max(0,t-170)*.16;angle=-22}
 if(mode==='hit'){x=50;y=46+23*p}
 if(mode!=='paused'&&mode!=='check'&&mode!=='timeout'&&mode!=='blocked'){
 sprite(confused?'panic':mode==='hit'?t<150?'panic':'flat':mode==='miss'?t<170?'panic':'escape':run?'run'+(Math.floor(r*6/Math.PI+120)%12):'idle')
 bug.style.cssText='height:'+h+'%;left:'+x+'%;top:'+y+'%;transform:rotate('+angle+'deg) scale('+(2-squash)+','+squash+') skewX('+(dance?s*10:0)+'deg)'
 shadow.style.cssText='width:'+h+'%;left:'+x+'%;top:'+(y+.5)+'%'
 track.style.opacity=depth>.78?.6+.4*Math.sin(now/70):.78
 }
 requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)






