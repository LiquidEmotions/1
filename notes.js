/* Tap a card's notes to see them as bursting icons. New perfumes work automatically. */
(()=>{
// Your own artwork: 'bergamot':'images/notes/bergamot.png'
const PNG={};
// First match wins: [words to look for, icon]
const RULES=[
['cardamom|artemisia|coriander|cypriol|herbal|ambrette|papyrus','🌿'],['hibiscus|gardenia|magnolia','🌺'],['brandy','🥃'],['star anise','⭐'],['snow|ice\\b','❄️'],['roasted nut','🌰'],['rhubarb','🌱'],['myrtyle|myrtle','🫐'],['mineral','🪨|💎'],['aldehyde','✨'],['oriental|aromatic|mystikal','✨'],
['orange blossom|neroli|jasmine|tuberose|freesia|white flower|floral|frangipani','🌼'],['lily','💮'],['rose|peony','🌹'],['lavender|violet|iris|orris|orchid','🪻|💜'],['geranium|davana|blossom|flower','🌸'],
['pineapple','🍍'],['green apple|granny','🍏'],['apple','🍎'],['pear\\b','🍐'],['bergamot|lime\\b|petitgrain','🍋‍🟩|🍏'],['lemon|citr|chinotto|verbena','🍋'],['orange|mandarin|tang|grapefruit|pomelo|aperol','🍊'],
['currant|juniper|berr|raspberry|grape','🫐'],['plum|fig|date','🍇'],['peach|apricot','🍑'],['mango','🥭'],['coconut','🥥'],['watermelon','🍉'],['melon|dragon','🍈'],['cherry','🍒'],
['vanilla','🍦'],['tonka|almond|praline|nut\\b|bean','🌰'],['nutmeg','🌰'],['caramel|toffee|sugar|candied','🍬'],['chocolate|cacao','🍫'],['honey|benzoin|amber(?!gris|wood)|labdanum|resin','🍯'],['coffee','☕'],['cream|milk|lactonic','🥛'],
['ginger','🫚|🟤'],['pepper|pimento|chili','🌶️'],['salt','🧂'],['cinnamon|clove|cumin|spice|saffron','🟤'],
['mint|basil|sage|rosemary|lemongrass|davana|green|leaf|cypress','🌿'],['tea\\b','🍵'],['moss|patchouli|vetiver','🍃'],
['wood|cedar|sandal|oud|agar|birch|cashmer|guaiac|drywood','🪵'],['incense|olibanum|frankincense|bakhoor|opoponax|elemi|smok','💨'],
['marine|water|aquatic|ozon|sea','🌊'],['musk|ambroxan|powder|hedione|iso e','☁️'],['ambergris','🐚'],['leather|suede|animal','👜'],['tobacco','🍂'],['whisk|bourbon|rum|cognac','🥃'],['metal|crystal','💎']];

const test=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
test.canvas.width=test.canvas.height=20;test.font='16px serif';test.textBaseline='top';
function supported(e){ // older phones lack some emoji
  test.clearRect(0,0,20,20);test.fillText(e,0,0);
  return test.measureText(e).width<24 && test.getImageData(0,0,20,20).data.some((v,i)=>i%4==3&&v);
}
function iconFor(n){
  const r=RULES.find(([w])=>new RegExp('\\b(?:'+w+')','i').test(n))
        ||RULES.find(([w])=>new RegExp(w,'i').test(n));
  if(!r)return '💧';
  return r[1].split('|').find(supported)||'💧';
}

const css=document.createElement('style');
css.textContent=`.notes{cursor:pointer}
#nb{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}
#nb>div{background:#f7e7b4;color:#3b2415;width:100%;max-width:440px;max-height:85%;overflow:auto;border-radius:18px 18px 0 0;padding:16px 12px calc(20px + env(safe-area-inset-bottom));text-align:center}
#nb h4{margin:12px 0 4px;text-align:left}
#nb .g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:.75rem}
#nb canvas{width:100%;aspect-ratio:1;display:block}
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
      const emoji=()=>{ic.font='88px serif';ic.textAlign='center';ic.textBaseline='middle';ic.fillText(iconFor(name),S/2,S/2+5);prep()};
      const src=PNG[name.toLowerCase()];
      if(src){const im=new Image();im.onload=()=>{ic.drawImage(im,30,30,100,100);prep()};im.onerror=emoji;im.src=src}else emoji();
      c.onclick=()=>it.start=performance.now();
    });
  });
  let next=0,frame;
  const timer=matchMedia('(prefers-reduced-motion:reduce)').matches?0:
    setInterval(()=>{if(items.length)items[next++%items.length].start=performance.now()},600);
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
