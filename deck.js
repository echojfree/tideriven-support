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

