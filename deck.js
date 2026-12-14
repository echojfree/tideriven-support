const el=id=>document.getElementById(id)
const skills=[
 ['剑雨','破锁后留一羽。下一阵接住一招，又能出手。金环还得自己穿过。','rain'],
 ['鲸跃','受伤时补回一心，满血时得到一层护盾。适合留在风雪里护灯。','whale'],
 ['引雷','一斩一闪，先后都行。金环会飞到身前，哪怕在另一侧也能接住。','bolt']
]
const screen=el('screen')
const controls=Array.from(document.querySelectorAll('.tabbar button'))
for(const [i,b] of controls.entries())b.addEventListener('click',()=>{
  const [name,desc,shot]=skills[i]
  controls.forEach(v=>v.setAttribute('aria-pressed',String(v===b)))
  el('skill').textContent=name
  el('explain').textContent=desc
  screen.src='art/'+shot+'.webp'
  screen.alt='游戏画面 · '+name
})
const film=el('film')
const movie=el('movie')
const play=el('play'),sound=el('sound'),seek=el('seek')
const toggle=()=>movie.paused?movie.play().catch(()=>{}):movie.pause()
play.onclick=toggle
movie.onclick=toggle
movie.onplay=()=>{play.textContent='暂停'}
movie.onpause=()=>{play.textContent='播放'}
movie.onloadedmetadata=()=>{seek.max=movie.duration}
movie.ontimeupdate=()=>{
  seek.value=movie.currentTime
  el('clock').textContent='0:'+String(Math.floor(movie.currentTime)).padStart(2,'0')
}
seek.oninput=()=>{movie.currentTime=Number(seek.value)}
sound.onclick=()=>{movie.muted=!movie.muted;sound.textContent=movie.muted?'开声':'静音'}
movie.addEventListener('error',()=>{
  movie.hidden=true
  el('controls').hidden=true
  const link=document.createElement('a')
  link.href='preview.mp4'
  link.textContent='打开视频文件 · MP4'
  film.append(link)
},{once:true})
if(typeof film.showModal==='function'){
  el('watch').addEventListener('click',e=>{
    e.preventDefault()
    film.showModal()
    el('movie').play().catch(()=>{})
  })
  el('close').onclick=()=>film.close()
  film.addEventListener('close',()=>el('movie').pause())
  film.addEventListener('click',e=>{if(e.target===film)film.close()})
}
function settle(){
  const totals=[1,2].map(i=>{
    const n=el('time'+i),lost=Number(el('lost'+i).value)
    const total=n.value&&n.validity.valid?Math.round(n.valueAsNumber*100)+lost*200:null
    el('total'+i).textContent=total===null?'—':(total/100).toFixed(2)
    return total
  })
  const [a,b]=totals,diff=Math.abs(a-b)
  el('winner').textContent=totals.includes(null)?'请输入 1 到 90 秒的有效成绩。':diff<=10?'平局，原路再来一场。':(a<b?'白衣':'紫衣')+'胜出，快了 '+(diff/100).toFixed(2)+' 秒。'
}
el('score').addEventListener('input',settle)
el('score').addEventListener('submit',e=>e.preventDefault())
settle()

// A self-contained practice exercise. Only the order of taps matters.
const practice=el('practice')
if(practice){
  const empty=()=>({taps:0,hand:[],locks:[]})
  const history=[empty()]
  const names=['第一锁','第二锁','第三锁']
  const spell=hand=>hand.length!==2?'':hand[0]!==hand[1]?'引雷':hand[0]==='斩'?'剑雨':'鲸跃'
  function cue(state){
    const {hand,locks,taps}=state
    if(locks.length===3){
      const kinds=new Set(locks).size
      if(kinds!==3)return '破完三锁，用了'+kinds+'种绝招。退一步，换个组合试试。'
      return taps===5?'五次借招，三式齐了！进游戏后记得横移接灯。':'三式齐了！下次把剑雨放在前两锁，能少借一招。'
    }
    if(!hand.length)return locks.length?'还有'+(3-locks.length)+'道锁，换个组合试试。':'试试连点两次「斩」。'
    if(hand.length===1)return hand[0]==='闪'?'再闪一次能用鲸跃，换斩能用引雷。':locks.at(-1)==='剑雨'&&hand[0]==='斩'?'剑雨留一羽，补一次闪就能引雷。':'再斩一次能用剑雨，换闪能用引雷。'
    return locks.includes(spell(hand))?'这招用过了，可以退一步换招。':'点「'+spell(hand)+'」破锁。'
  }
  function draw(){
    const state=history.at(-1)
    const {taps,hand,locks}=state
    const ready=spell(hand)
    const done=locks.length===3
    Array.from(el('seals').children).forEach((node,i)=>{
      node.textContent=locks[i]||names[i]
      node.classList.toggle('lit',Boolean(locks[i]))
      node.classList.toggle('current',i===locks.length)
    })
    el('hand').textContent=done?'借招 '+taps+' 次':hand.length?hand.join(' ＋ '):'待借招'
    el('cut').disabled=el('dodge').disabled=done||!!ready
    el('burst').disabled=!ready||done
    el('burst').textContent=ready||'绝招'
    el('cue').textContent=cue(state)
    el('undo').disabled=history.length===1
  }
  for(const [button,action] of [['cut','斩'],['dodge','闪'],['burst','破锁']]){
    el(button).onclick=()=>{
      const {taps,hand,locks}=history.at(-1)
      if(locks.length===3)return
      if(action==='破锁'){
        const name=spell(hand)
        if(!name)return
        history.push({taps,hand:name==='剑雨'&&locks.length<2?['斩']:[],locks:[...locks,name]})
      }else if(hand.length<2)history.push({taps:taps+1,hand:[...hand,action],locks})
      draw()
    }
  }
  el('restart').onclick=()=>{history.length=1;draw()}
  el('undo').onclick=()=>{if(history.length>1)history.pop();draw()}
  draw()
  practice.hidden=false
}

