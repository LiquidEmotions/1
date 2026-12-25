/* Tap a card's notes to see them as an animated note pyramid. New perfumes work automatically. */
(()=>{
// Your own artwork: 'bergamot':'images/notes/bergamot.png'
const PNG={};
// Colour per note family; first match wins
const RULES=[
['orange blossom|neroli|jasmine|tuberose|lily|gardenia|freesia|white|magnolia|aldehyde','#e9e1cc'],['rose|peony|geranium|hibiscus','#b4566a'],['lavender|violet|iris|orris|orchid|davana|plum|fig','#83709f'],
['green|apple|pear\\b|lime\\b|bergamot|mint|basil|sage|rosemary|lemongrass|herb|artemisia|cardamom|coriander|cypress|petitgrain|melon|rhubarb','#8fa36b'],
['lemon|citr|pineapple|mango|chinotto|verbena','#d8b84e'],['orange|mandarin|tang|grapefruit|peach|apricot|saffron|pomelo|aperol','#cc7c3e'],
['currant|berr|raspberry|cherry|watermelon|pepper|pimento','#9e3f45'],['marine|water|aquatic|ozon|sea|snow|ice\\b|mineral|metal|crystal|juniper','#7197a8'],
['vanilla|tonka|almond|praline|cream|milk|coconut|sugar|salt','#d9c29a'],['amber(?!gris|wood)|honey|benzoin|caramel|toffee|labdanum|resin|whisk|bourbon|brandy|rum','#b7802f'],
['wood|cedar|sandal|oud|agar|birch|cashmer|guaiac|leather|suede|tobacco|cinnamon|nutmeg|clove|cumin|spice|chocolate|cacao|coffee','#86583a'],
['moss|patchouli|vetiver|tea\\b|leaf','#5f7254'],['musk|ambroxan|ambergris|powder|incense|olibanum|bakhoor|elemi|smok','#aaa49a']];
const colourFor=n=>(RULES.find(([w])=>new RegExp('\\b(?:'+w+')','i').test(n))||RULES.find(([w])=>new RegExp(w,'i').test(n))||[0,'#c2a46d'])[1];

const css=document.createElement('style');
css.textContent=`.notes{cursor:pointer}
#nb{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);display:flex;align-items:flex-end;justify-content:center}
#nb>div{background:#15110e;color:#eee6d6;border-top:1px solid #a88a55;font-family:Georgia,serif;width:100%;max-width:440px;max-height:85%;overflow:auto;border-radius:18px 18px 0 0;padding:16px 12px calc(20px + env(safe-area-inset-bottom));text-align:center}
#nb h3{font-weight:400;letter-spacing:.04em}
#nb h4{margin:18px 0 10px;text-align:left;font-weight:400;font-size:.7rem;letter-spacing:.25em;text-transform:uppercase;color:#a88a55;border-bottom:1px solid #a88a5544;padding-bottom:6px}
#nb .g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:.72rem;line-height:1.3}
#nb canvas{width:72px;max-width:100%;aspect-ratio:1;display:block;margin:0 auto 2px}
#nb button{float:right;border:0;background:none;font-size:1.6rem;color:inherit}`;
document.head.append(css);

const S=160,STEP=3;
function open(card){
  const wrap=document.createElement('div');wrap.id='nb';
  const box=document.createElement('div');wrap.append(box);
  const el=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
  const close=el('button','×',box);close.setAttribute('aria-label','Close');
  el('h3',card.querySelector('.card-name')?.textContent||'Notes',box);
  const items=[];
  card.querySelectorAll('.notes div').forEach(row=>{
    const [label,...rest]=row.textContent.split('—');
    el('h4',label.trim(),box);const g=el('div','',box);g.className='g';
    rest.join('—').split(',').map(s=>s.trim()).filter(Boolean).forEach(name=>{
      const cell=el('div','',g),c=document.createElement('canvas'),img=document.createElement('canvas');
      cell.append(c,name);c.width=c.height=img.width=img.height=S;
      const it={x:c.getContext('2d'),img,dots:[],start:0};items.push(it);
      const ic=img.getContext('2d',{willReadFrequently:true});
      const prep=()=>{
        const d=ic.getImageData(0,0,S,S).data;
        for(let y=0;y<S;y+=STEP)for(let x=0;x<S;x+=STEP){const i=(y*S+x)*4;
          if(d[i+3]>40){const a=Math.random()*6.283,r=Math.random()*38;
            it.dots.push([x,y,Math.cos(a)*r,Math.sin(a)*r,`rgba(${d[i]},${d[i+1]},${d[i+2]},${d[i+3]/255})`])}}
        draw(it,0);
      };
      const orb=()=>{const col=colourFor(name),g=ic.createRadialGradient(62,58,4,80,80,52);
        g.addColorStop(0,'#fff6e6');g.addColorStop(.35,col);g.addColorStop(1,'#2a211a');
        ic.fillStyle=g;ic.beginPath();ic.arc(S/2,S/2,48,0,7);ic.fill();
        ic.strokeStyle='#a88a55';ic.lineWidth=3;ic.beginPath();ic.arc(S/2,S/2,56,0,7);ic.stroke();prep()};
      const src=PNG[name.toLowerCase()];
      if(src){const im=new Image();im.onload=()=>{ic.drawImage(im,20,20,120,120);prep()};im.onerror=orb;im.src=src}else orb();
      c.onclick=()=>it.start=performance.now();
    });
  });
  let next=0,frame;
  const timer=matchMedia('(prefers-reduced-motion:reduce)').matches?0:
    setInterval(()=>{if(items.length)items[next++%items.length].start=performance.now()},900);
  (function loop(now){
    for(const it of items)if(it.start){const t=Math.min(Math.max(now-it.start,0)/1300,1);draw(it,t<1?Math.sin(Math.PI*t):0);if(t==1)it.start=0}
    frame=requestAnimationFrame(loop);
  })(0);
  const shut=()=>{clearInterval(timer);cancelAnimationFrame(frame);wrap.remove();document.removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key=='Escape')shut()};
  close.onclick=shut;wrap.onclick=e=>{if(e.target==wrap)shut()};
  document.addEventListener('keydown',esc);
  document.body.append(wrap);
}
function draw(it,p){
  const x=it.x;x.clearRect(0,0,S,S);
  if(!p)return x.drawImage(it.img,0,0);
  x.globalAlpha=1-p*.4;
  for(const [a,b,dx,dy,col] of it.dots){x.fillStyle=col;x.fillRect(a+dx*p,b+dy*p,STEP,STEP)}
  x.globalAlpha=1;
}
document.addEventListener('click',e=>{
  const n=e.target.closest('.card .notes');
  if(n){e.stopPropagation();open(n.closest('.card'))}
},true);
})();
