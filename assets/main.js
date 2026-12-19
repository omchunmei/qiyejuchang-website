const one=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>[...root.querySelectorAll(s)]
const menu=one('.menu'),nav=one('nav')
function toggle(show){
 nav.classList.toggle('show',show)
 menu.setAttribute('aria-expanded',String(show))
 menu.setAttribute('aria-label',show?'关闭导航':'展开导航')
}
menu.onclick=()=>toggle(!nav.classList.contains('show'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
function controls(container,callback){
 all('[data-step]',container).forEach(b=>b.onclick=()=>callback(Number(b.dataset.step)))
 container.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))callback(e.key==='ArrowLeft'?-1:1)})
 let start
 container.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
 container.addEventListener('touchend',e=>{
  if(!start)return
  const end=e.changedTouches[0],dx=start.clientX-end.clientX
  if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(start.clientY-end.clientY)*2)callback(Math.sign(dx))
 },{passive:true})
}
if(one('.hero')){
 const slides=all('.slide'),cap=all('.captions a')
 const hero=one('.hero'),autoplay=one('.autoplay'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const dialog=one('dialog'),photos=all('.shot')
 let idx=0,timer,playing=!motion.matches,onScreen=true,swiping=false
 function schedule(){
  clearTimeout(timer)
  if(playing && onScreen && !swiping && !document.hidden && !dialog.open && !hero.querySelector('.captions a:focus,.captions a:hover')){
   timer=setTimeout(()=>move(1),5000)
  }
 }
 function move(dir){
  idx=(idx+dir+slides.length)%slides.length
  slides.forEach((el,i)=>{
   el.classList.toggle('active',i===idx)
   el.setAttribute('aria-hidden',String(i!==idx))
   cap[i].hidden=i!==idx
  })
  one('.progress b').textContent=String(idx+1).padStart(2,'0')
  one('.progress').style.setProperty('--progress',100*(idx+1)/slides.length+'%')
  schedule()
 }
 function setAuto(on){
  playing=on
  autoplay.hidden=false
  autoplay.classList.toggle('stopped',!on)
  autoplay.title=on?'暂停轮播':'开始轮播'
  autoplay.setAttribute('aria-label',autoplay.title)
  one('.captions').setAttribute('aria-live',on?'off':'polite')
  schedule()
 }
 controls(hero,move)
 autoplay.onclick=()=>setAuto(!playing)
 motion.addEventListener('change',()=>setAuto(!motion.matches))
 document.addEventListener('visibilitychange',schedule)
 hero.addEventListener('touchstart',()=>{swiping=true;schedule()},{passive:true})
 for(const event of ['touchend','touchcancel'])hero.addEventListener(event,()=>{swiping=false;schedule()},{passive:true})
 const caption=one('.captions')
 for(const event of ['pointerenter','focusin'])caption.addEventListener(event,()=>clearTimeout(timer))
 for(const event of ['pointerleave','focusout'])caption.addEventListener(event,()=>queueMicrotask(schedule))
 dialog.addEventListener('close',schedule)
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  onScreen=entry.isIntersecting
  schedule()
 }).observe(hero)
 move(0)
 setAuto(playing)
 const choose=one('.choose')
 choose.onchange=()=>all('[data-group]').forEach(x=>x.hidden=!!choose.value && x.dataset.group!==choose.value)
 choose.onchange()
 let n=0
 function showPhoto(j){
  n=(j+photos.length)%photos.length
  const photo=one('img',photos[n]),zoom=one('.zoom')
  zoom.src=photo.src
  zoom.alt=photo.alt
  one('span',dialog).textContent=(n+1)+' / '+photos.length+'　'+photos[n].textContent
 }
 photos.forEach((p,j)=>p.onclick=()=>{showPhoto(j);dialog.showModal();schedule()})
 controls(dialog,dir=>showPhoto(n+dir))
 one('.close').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
}
if(one('.search')){
 const input=one('.search input'),select=one('.search select'),articles=all('[data-topic]')
 function filter(){
  const q=input.value.toLowerCase().trim()
  let total=0
  for(const a of articles){
   a.hidden=!(a.textContent.toLowerCase().includes(q)&&(!select.value||a.dataset.topic===select.value))
   if(!a.hidden)total++
  }
  one('.search span').textContent='共 '+total+' 篇'
  one('#empty').hidden=total!==0
 }
 input.oninput=select.onchange=filter
 filter()
}

const wall=one('#clients')
if(wall){
 const tiles=all('.brand-tile',wall), filters=all('[data-sector-filter]',wall)
 const more=one('.wall-toggle',wall), grid=one('#brand-grid',wall)
 let expanded=false,sector=''
 function showClients(){
  const columns=4
  let total=0
  tiles.forEach(tile=>{
   tile.hidden=Boolean(sector)&&tile.dataset.sector!==sector
   if(!tile.hidden) total++
  })
  grid.hidden=total===0
  one('#government-clients',wall).hidden=sector!=='政府与公益'
  const pair=!sector&&total%columns===2
  grid.classList.toggle('ends-in-pair',pair)
  grid.style.setProperty('--empty',columns-total%columns)
  grid.style.setProperty('--filler',!pair&&total%columns?'block':'none')
  one('#more-clients',wall).hidden=Boolean(sector)||!expanded
  filters.forEach(x=>x.setAttribute('aria-pressed',String(sector===x.dataset.sectorFilter)))
  more.hidden=Boolean(sector)
  more.setAttribute('aria-expanded',String(expanded))
  one('span',more).textContent=expanded?'收起客户名单':'查看更多品牌机构'
 }
 one('.sector',wall).hidden=false
 filters.forEach(btn=>btn.onclick=()=>{sector=btn.dataset.sectorFilter;expanded=false;showClients()})
 more.onclick=()=>{
  expanded=!expanded
  showClients()
  if(expanded)one('#more-clients',wall).scrollIntoView({block:'nearest'})
 }
 showClients()
}
