(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(p)p.append(e);return e};
document.head.append(el('style','',`
.card{padding-bottom:18px}.card-body{gap:16px}
.card .notes{display:none}.card.ux-open .notes{display:block}
.ux-nt{background:none;border:0;border-bottom:1px solid var(--line);font:inherit;font-size:.75rem;letter-spacing:.12em;text-transform:uppercase;color:var(--amber-bright);padding:4px 0;margin:8px 0;cursor:pointer}
.ux-best{box-shadow:inset 0 -3px var(--amber-bright)}
.ux-key{font-size:.75rem;opacity:.7;margin:6px 0}
.ux-bar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:14px}
.ux-btn{border:1px solid var(--amber-bright);background:none;color:var(--amber-bright);border-radius:99px;padding:8px 16px;font:inherit;font-size:.85rem;cursor:pointer}
.ux-steps{text-align:center;font-size:.8rem;color:var(--parchment-dim);padding:0 14px 10px}
.ux-find{position:fixed;right:14px;top:calc(100px + env(safe-area-inset-top));z-index:900;background:var(--ink);box-shadow:0 4px 14px #0003}
.ux-ov{position:fixed;inset:0;z-index:950;background:#0008;display:flex;align-items:flex-end;justify-content:center}
.ux-ov>div{background:var(--ink);color:var(--parchment);width:100%;max-width:480px;max-height:80%;overflow:auto;padding:20px;border-radius:16px 16px 0 0}
.ux-row{display:flex;justify-content:space-between;gap:10px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:12px 0;font:inherit;color:inherit;cursor:pointer}`));

// line icons in the header
const icon=d=>`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" style="vertical-align:-3px" aria-hidden="true"><path d="${d}"/></svg>`;
$$('.cart-pill>span:first-child').forEach(s=>{
  s.innerHTML=s.innerHTML.replace('🛒',icon('M5 8h14l-1 13H6zM9 8a3 3 0 016 0')).replace('♡',icon('M12 20C5 15 3 12 3 8.5a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3.5-2 6.500-9 11.500z'))});

// cards: collapsible notes + best value size
function polish(){
  $$('.card:not([data-ux])').forEach(c=>{
    c.dataset.ux=1;
    const n=$('.notes',c);
    if(n){const b=el('button','ux-nt','Notes +');b.type='button';n.before(b);
      b.onclick=e=>{e.stopPropagation();b.textContent=c.classList.toggle('ux-open')?'Notes −':'Notes +'}}
    let best,low=Infinity,count=0;
    $$('.size-chip:not(.partial):not(.sold)',c).forEach(ch=>{
      const f=leFragranceById(c.dataset.id),s=ch.dataset.size,v=f&&f.prices[s]/parseInt(s);
      if(v){count++;if(v<low){low=v;best=ch}}});
    if(best&&count>1){best.classList.add('ux-best');best.title='Best value per ml';0}
  });
}
new MutationObserver(polish).observe(document.body,{childList:true,subtree:true});polish();

function sheet(title){
  const o=el('div','ux-ov','',document.body),b=el('div','','',o);
  const x=el('button','ux-btn','Close',b);x.style.cssText='float:right;position:sticky;top:0;background:var(--ink)';x.onclick=()=>o.remove();
  o.onclick=e=>{if(e.target===o)o.remove()};el('h3','',title,b);return {o,b};
}
const avail=()=>LE_ALL_FRAGRANCES.filter(f=>!f.hidden&&!f.soldOut&&!f.comingSoon&&Object.keys(f.prices).some(s=>!leIsSoldOut(f.id,s)));
const from=f=>Math.min(...Object.keys(f.prices).filter(s=>!/-P$/.test(s)&&!leIsSoldOut(f.id,s)).map(s=>f.prices[s]));
const notes=f=>Object.values(f.notes).join(' ').toLowerCase();
const inSeason=(f,s)=>[].concat(f.season||[]).includes(s);
const FRESH=/bergamot|lemon|marine|mint|citrus|apple|grapefruit/,WARM=/vanilla|amber|oud|tonka|leather|cinnamon|tobacco/;
function row(f,b,o){const r=el('button','ux-row','',b);el('span','',f.name+' · '+f.house,r);el('span','',isFinite(from(f))?'from ₹'+from(f):'',r);r.onclick=()=>{o.remove();leOpenProductModal(f.id)}}
function list(title,test){
  const {o,b}=sheet(title),m=avail().filter(test);
  el('p','ux-key',m.length+' perfumes',b);m.forEach(f=>row(f,b,o));
}
function quiz(){
  const Q=[['Mood?',{'Fresh and clean':f=>FRESH.test(notes(f)),'Warm and rich':f=>WARM.test(notes(f))}],
    ['Season?',{Summer:f=>inSeason(f,'Summer'),Winter:f=>inSeason(f,'Winter'),Spring:f=>inSeason(f,'Spring')}],
    ['Budget for the smallest size?',{'Under ₹200':f=>from(f)<200,'Under ₹400':f=>from(f)<400,'Any':()=>true}]];
  const {o,b}=sheet('Help me choose'),body=el('div','','',b),tests=[];
  (function step(i){
    body.textContent='';
    if(i<Q.length){el('p','',Q[i][0],body);for(const [k,t] of Object.entries(Q[i][1])){const x=el('button','ux-btn',k,body);x.style.margin='0 8px 8px 0';x.onclick=()=>{tests.push(t);step(i+1)}}return}
    // best matches first, random among equals
    const top=avail().filter(tests[2]).map(f=>[tests[0](f)+tests[1](f)+Math.random()/2,f]).sort((a,c)=>c[0]-a[0]).slice(0,3);
    el('p','',top.length?'Three to try:':'Nothing in that budget right now.',body);top.forEach(([,f])=>row(f,body,o));
  })(0);
}

// quick picks, order steps and a floating search button
const sort=$('#sortSelect'),search=sort&&$('[role=combobox]');
if(search){
  const host=$('#filtersBtn').parentElement,bar=el('div','ux-bar');host.after(bar);
  const chip=(t,fn)=>{const x=el('button','ux-btn',t,bar);x.type='button';x.onclick=fn};
  chip('Help me choose',quiz);
  chip('Summer',()=>list('Summer picks',f=>inSeason(f,'Summer')));
  chip('Office',()=>list('Office friendly (fresh notes)',f=>FRESH.test(notes(f))&&!WARM.test(notes(f))));
  chip('Date night',()=>list('Date night (warm notes)',f=>WARM.test(notes(f))));
  chip('Under ₹300',()=>list('Starts under ₹300',f=>from(f)<300));
  const ship=typeof LE_SHIP_ACTIVE!=='undefined'&&LE_SHIP_ACTIVE?'Next shipping date: '+LE_SHIP_DATE:'Dispatch within 48 hours';
  bar.after(el('div','ux-steps','1. Add to cart → 2. Pay → 3. '+ship+' · Underlined size = best value per ml'));
  const fab=el('button','ux-btn ux-find','Search',document.body);fab.hidden=true;
  fab.onclick=()=>{search.scrollIntoView({block:'center'});search.focus({preventScroll:true})};
  addEventListener('scroll',()=>fab.hidden=search.getBoundingClientRect().bottom>0,{passive:true});
}
})();
