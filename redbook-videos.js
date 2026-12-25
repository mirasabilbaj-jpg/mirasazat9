/* V46: video navigation and mutually exclusive media playback. */
(()=>{'use strict';
const section=document.getElementById('redbook-videos'),jump=document.querySelector('.rb-video-jump'),header=document.querySelector('header');
if(!section||!jump)return;
const videos=Array.from(section.querySelectorAll('video'));
const soundtrack=document.querySelector('.qw-music audio');
for(const video of videos){
  video.addEventListener('play',()=>{
    if(soundtrack&&!soundtrack.paused)soundtrack.pause();
    for(const other of videos)if(other!==video&&!other.paused)other.pause();
  });
}
soundtrack?.addEventListener('play',()=>{for(const video of videos)if(!video.paused)video.pause();});
function updateOffset(){section.style.setProperty('--rb-scroll-offset',`${(header?.getBoundingClientRect().height||0)+16}px`)}
updateOffset();window.addEventListener('resize',updateOffset);
if(header&&'ResizeObserver'in window)new ResizeObserver(updateOffset).observe(header);
jump.addEventListener('click',event=>{event.preventDefault();updateOffset();section.focus({preventScroll:true});section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});
})();
