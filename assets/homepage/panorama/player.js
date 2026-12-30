(()=>{
const root=document.getElementById('rt-living-world'),v=root.querySelector('video'),toggle=root.querySelector('.sd-play'),audio=root.querySelector('.sd-audio'),note=root.querySelector('.sd-notice');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
let shown=false,paused=motion.matches,first=true;
const label=(b,s)=>{b.title=s;b.setAttribute('aria-label',s)};
function state(){
 label(toggle,paused?'Play animation':'Pause animation');
 toggle.querySelector('path').setAttribute('d',paused?'M4 2L18 10L4 18Z':'M4 3h4v14H4zm8 0h4v14h-4z');
 label(audio,v.muted?(first?'Play from the start with music':'Unmute music'):'Mute music');
 audio.setAttribute('aria-pressed',String(!v.muted));
}
function sync(){
 state();
 if(paused||!shown||document.hidden||document.body.classList.contains("menu-open")){v.pause();return}
 if(!v.paused)return;
 if(!v.hasAttribute('src'))v.src=v.dataset.src||"assets/homepage/panorama/band.mp4";
 v.play().catch(e=>{if(e.name!=='AbortError'){paused=true;state();if(v.error)note.textContent='Video could not load.'}})
}
toggle.onclick=()=>{paused=!paused;shown=true;sync()};
audio.onclick=()=>{
 if(v.muted){
  if(first&&v.readyState>=1)v.currentTime=0;
  first=false;paused=false;shown=true;v.muted=false
 }else v.muted=true;
 sync()
};
motion.addEventListener('change',e=>{if(e.matches){paused=true;sync()}});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pageshow',sync);
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
new IntersectionObserver(([entry])=>{shown=entry.isIntersecting&&entry.intersectionRatio>=.15;sync()},{threshold:[0,.15]}).observe(root);
state();
})();
