/* Tap a card's notes: names form from gold dust. New perfumes work automatically. */
(()=>{
const css=document.createElement('style');
css.textContent=`.notes{cursor:pointer}
#nb{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);display:flex;align-items:flex-end;justify-content:center}
#nb>div{background:#15110e;color:#eee6d6;border-top:1px solid #a88a55;font-family:Georgia,serif;width:100%;max-width:440px;max-height:85%;overflow:auto;border-radius:18px 18px 0 0;padding:16px 12px calc(20px + env(safe-area-inset-bottom));text-align:center}
#nb h3{font-weight:400;letter-spacing:.04em}
#nb h4{margin:18px 0 10px;text-align:center;font-weight:400;font-size:.7rem;letter-spacing:.25em;text-transform:uppercase;color:#a88a55;border-bottom:1px solid #a88a5544;padding-bottom:6px}

#nb canvas{width:100%;max-width:360px;height:auto;display:block;margin:0 auto}
#nb button{float:right;border:0;background:none;font-size:1.6rem;color:inherit}`;
document.head.append(css);

const W=720,H=68,STEP=2;
function open(card){
  const wrap=document.createElement('div');wrap.id='nb';
  const box=document.createElement('div');wrap.append(box);
  const el=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
  const close=el('button','×',box);close.setAttribute('aria-label','Close');
  el('h3',card.querySelector('.card-name')?.textContent||'Notes',box);
  const items=[];
  card.querySelectorAll('.notes div').forEach(row=>{
    const [label,...rest]=row.textContent.split('—');
    el('h4',label.trim(),box);
    rest.join('—').split(',').map(s=>s.trim()).filter(Boolean).forEach(name=>{
      const c=el('canvas','',box),img=document.createElement('canvas');
      c.width=img.width=W;c.height=img.height=H;c.setAttribute('role','img');c.setAttribute('aria-label',name);
      const it={x:c.getContext('2d'),img,dots:[],start:0};items.push(it);
      const ic=img.getContext('2d',{willReadFrequently:true});
      ic.font='38px Georgia,serif';ic.textAlign='center';ic.textBaseline='middle';ic.fillStyle='#e6d3a8';
      ic.fillText(name,W/2,H/2,W-80);
      const d=ic.getImageData(0,0,W,H).data;
      for(let y=0;y<H;y+=STEP)for(let x=0;x<W;x+=STEP){const i=(y*W+x)*4;
        if(d[i+3]>60)it.dots.push([x,y,(Math.random()-.3)*90,(Math.random()-.7)*40,`rgba(230,211,168,${d[i+3]/255})`])}
      draw(it,1);it.start=performance.now()+items.length*140;it.intro=true;
      c.onclick=()=>{it.intro=false;it.start=performance.now()};
    });
  });
  let frame;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  (function loop(now){
    for(const it of items)if(it.start){
      const t=still?1:Math.min(Math.max(now-it.start,0)/1400,1);
      draw(it,t==1?0:it.intro?Math.pow(1-t,3):Math.sin(Math.PI*t));
      if(t==1)it.start=0;
    }
    frame=requestAnimationFrame(loop);
  })(performance.now());
  const shut=()=>{cancelAnimationFrame(frame);wrap.remove();document.removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key=='Escape')shut()};
  close.onclick=shut;wrap.onclick=e=>{if(e.target==wrap)shut()};
  document.addEventListener('keydown',esc);
  document.body.append(wrap);
}
function draw(it,p){
  const x=it.x;x.clearRect(0,0,W,H);
  if(!p)return x.drawImage(it.img,0,0);
  x.globalAlpha=1-p;
  for(const [a,b,dx,dy,col] of it.dots){x.fillStyle=col;x.fillRect(a+dx*p,b+dy*p,STEP,STEP)}
  x.globalAlpha=1;
}
document.addEventListener('click',e=>{
  const n=e.target.closest('.card .notes');
  if(n){e.stopPropagation();open(n.closest('.card'))}
},true);
})();
