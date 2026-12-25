/* Call playMisaIntro from the user's Play gesture before starting the game clock. */
function playMisaIntro({onStart, music=true, muted=false, base='assets/'}={}) {
  const box=document.createElement('div')
  box.id='misa-intro'
  box.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#160c23;z-index:2147483647;isolation:isolate'
  const video=document.createElement('video')
  video.style.cssText='width:100%;height:100%;position:absolute;object-fit:contain'
  video.playsInline=true
  video.muted=muted
  video.poster=base+'intro.webp'
  const skip=document.createElement('button')
  skip.textContent='Пропустить ›'
  skip.style.cssText='position:absolute;right:5%;top:calc(16px + env(safe-area-inset-top));padding:12px 16px;background:#1e102dd9;color:white;font:600 16px system-ui;border:1px solid #ffffff63;border-radius:20px;cursor:pointer'
  const resume=skip.cloneNode()
  resume.textContent='Смотреть'
  resume.style.cssText+=';top:50%;right:50%;transform:translate(50%,-50%)'
  resume.hidden=true
  let done=false
  function finish(reason) {
    if(done)return
    done=true
    document.removeEventListener('visibilitychange',visibility)
    video.onended=video.onerror=video.onpause=null
    video.pause()
    video.removeAttribute('src')
    video.load()
    box.remove()
    onStart?.(reason)
  }
  function play(){
    resume.hidden=true
    video.play().catch(()=>{if(!done)resume.hidden=false})
  }
  function visibility(){if(document.hidden)video.pause();else if(video.paused&&!done)resume.hidden=false}
  video.onpause=()=>{if(!done&&!video.ended)resume.hidden=false}
  video.onerror=()=>finish('unavailable')
  video.onended=()=>finish('ended')
  skip.onclick=()=>finish('skip')
  resume.onclick=play
  document.addEventListener('visibilitychange',visibility)
  box.append(video,skip,resume)
  document.body.append(box)
  video.src=base+(music?'intro.mp4':'intro-sfx.mp4')
  play()
}
