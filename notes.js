/* Tap a card's notes: shows ingredient photos. New perfumes work automatically. */
(()=>{
const css=document.createElement('style');
css.textContent=`.notes{cursor:pointer}
#nb{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);display:flex;align-items:flex-end;justify-content:center}
#nb>div{background:#15110e;color:#eee6d6;border-top:1px solid #a88a55;font-family:Georgia,serif;width:100%;max-width:440px;max-height:85%;overflow:auto;border-radius:18px 18px 0 0;padding:16px 12px calc(20px + env(safe-area-inset-bottom));text-align:center}
#nb h3{font-weight:400;letter-spacing:.04em}
#nb h4{margin:18px 0 10px;text-align:center;font-weight:400;font-size:.7rem;letter-spacing:.25em;text-transform:uppercase;color:#a88a55;border-bottom:1px solid #a88a5544;padding-bottom:6px}

#nb .g{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
#nb figure{margin:0;width:76px;font-size:.75rem;line-height:1.3}
#nb span{display:block;width:68px;height:68px;margin:0 auto 6px;border-radius:50%;border:1px solid #a88a55;overflow:hidden;background:#241d17}
#nb img{width:100%;height:100%;object-fit:cover}
#nb button{float:right;border:0;background:none;font-size:1.6rem;color:inherit}`;
document.head.append(css);

const DIR='images/notes/'; // e.g. images/notes/bergamot.jpg, pink-pepper.jpg
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Wikipedia article to use where the note name alone gives the wrong picture
const WIKI={'amber':'Amber','musk':'Musk','cedar':'Cedrus','tonka bean':'Dipteryx odorata','pink pepper':'Pink peppercorn','vanilla':'Vanilla','lemon':'Lemon','cardamom':'Cardamom','vetiver':'Chrysopogon zizanioides','oud':'Agarwood','agarwood (oud)':'Agarwood','orange blossom':'Orange blossom','black currant':'Blackcurrant','lavender':'Lavandula','jasmine':'Jasmine','apple':'Apple','orange':'Orange (fruit)','mandarin':'Mandarin orange','incense':'Incense','oakmoss':'Evernia prunastri','white musk':'Musk','ambroxan':'Ambroxide','patchouli':'Patchouli','sandalwood':'Sandalwood','fig':'Fig','mint':'Mentha','sage':'Salvia officinalis','tea':'Tea'};
const seen={};
function wiki(name){
  const k=name.toLowerCase(),title=WIKI[k]||name;
  return seen[k]||(seen[k]=fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_')))
    .then(r=>r.ok?r.json():null).then(j=>j&&j.type==='standard'&&j.thumbnail?{src:j.thumbnail.source,page:j.content_urls.desktop.page}:null)
    .catch(()=>{delete seen[k];return null}));
}
function open(card){
  const wrap=document.createElement('div');wrap.id='nb';
  const box=document.createElement('div');wrap.append(box);
  const el=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
  const close=el('button','×',box);close.setAttribute('aria-label','Close');
  el('h3',card.querySelector('.card-name')?.textContent||'Notes',box);
  card.querySelectorAll('.notes div').forEach(row=>{
    const [label,...rest]=row.textContent.split('—');
    el('h4',label.trim(),box);const g=el('div','',box);g.className='g';
    rest.join('—').split(',').map(s=>s.trim()).filter(Boolean).forEach(name=>{
      const f=el('figure','',g),ph=el('span','',f),im=new Image();
      im.alt='';im.onload=()=>ph.append(im);
      im.onerror=()=>{im.onerror=null;wiki(name).then(w=>{if(!w)return;im.src=w.src;
        ph.style.cursor='pointer';ph.title='Photo source';ph.onclick=()=>window.open(w.page,'_blank','noopener')})};
      im.src=DIR+slug(name)+'.jpg';
      el('figcaption',name,f);
    });
  });
  el('small','Photos: Wikipedia / Wikimedia Commons. Tap a photo for its source.',box).style.cssText='display:block;margin-top:18px;opacity:.5';
  const shut=()=>{wrap.remove();document.removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key=='Escape')shut()};
  close.onclick=shut;wrap.onclick=e=>{if(e.target==wrap)shut()};
  document.addEventListener('keydown',esc);
  document.body.append(wrap);
}
document.addEventListener('click',e=>{
  const n=e.target.closest('.card .notes');
  if(n){e.stopPropagation();open(n.closest('.card'))}
},true);
})();
