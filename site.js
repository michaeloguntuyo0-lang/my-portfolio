const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const button=document.querySelector('button'), motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
// Sample a circular tube along a trefoil using its tangent and horizontal normal.
const points=[]
for(let j=0;j<310;j++){
  const t=j*2*PI/310, r=2+.84*cos(3*t), dr=-2.52*sin(3*t)
  const x=r*cos(2*t), y=r*sin(2*t), z=1.22*sin(3*t)
  const dx=dr*cos(2*t)-2*y, dy=dr*sin(2*t)+2*x, dz=3.66*cos(3*t)
  const h=Math.hypot(dx,dy), l=Math.hypot(h,dz)
  for(let k=0;k<56;k++){
    const a=k*PI/28, u=.63*cos(a), v=.63*sin(a)
    points.push([x-u*dy/h-v*dx*dz/h/l,y+u*dx/h-v*dy*dz/h/l,z+v*h/l])
  }
}
let angle=0,tilt=0,target=0,visible=true,paused=motion.matches,frame,last=0
function draw(now){
  if(!paused)angle+=Math.min(now-last,50)*.00019
  last=now
  if(!paused)tilt+=(target-tilt)*.05
  const c=cos(angle-.7),s=sin(angle-.7),a=.47+.32*sin(angle*2)+tilt
  const ca=cos(a),sa=sin(a),size=canvas.width
  ctx.clearRect(0,0,size,size)
  ctx.setTransform(size/7.65,0,0,size/7.65,size/2,size/2)
  ctx.fillStyle='#ff6122'
  for(const [x,y,z] of points){
    const b=x*s+y*c, depth=(b*sa+z*ca+3)/6, d=.009+.033*depth
    ctx.globalAlpha=Math.min(1,.12+.87*depth)
    ctx.fillRect(x*c-y*s,b*ca-z*sa,d,d)
  }
  ctx.resetTransform()
  if(!paused && visible)frame=requestAnimationFrame(draw)
}
function refresh(){
  cancelAnimationFrame(frame)
  button.textContent=paused?'▶':'Ⅱ'
  button.setAttribute('aria-label',paused?'Play animation':'Pause animation')
  draw(performance.now())
}
button.onclick=()=>{paused=!paused;refresh()}
motion.onchange=()=>{paused=motion.matches;refresh()}
canvas.onpointermove=e=>target=e.offsetY/canvas.clientHeight-.5
canvas.onpointerleave=()=>target=0
new ResizeObserver(()=>{
  canvas.width=canvas.height=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))
  refresh()
}).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    if(!motion.matches)target.animate([{opacity:0,transform:'translateY(22px)'}, {opacity:1,transform:'none'}],{duration:650,easing:'ease-out'})
    reveal.unobserve(target)
  }
})
document.querySelectorAll('article,.row,h2').forEach(el=>reveal.observe(el))
