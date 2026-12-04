(async()=>{
  const root=document.querySelector('.grid-work');
  const container=root.querySelector('.tiles');
  const toggle=root.querySelector('.motion-toggle');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const images=await fetch('projects.json').then(r=>r.json());
  images.forEach(src=>{const img=new Image();img.src=src});
  const palette={blue:'#94d5ec',red:'#ed1940',yellow:'#eaff2c',pink:'#f39db6',gray:'#b7b7b7'};
  // An invisible square lattice: all changes stay aligned to it.
  const board=root.querySelector('.board');
  const bounds=board.getBoundingClientRect();
  const cols=Math.max(16,Math.floor(bounds.width/18));
  const rows=Math.max(16,Math.floor(bounds.height/18));
  const protectedArea={};
  function measure(){const b=board.getBoundingClientRect();const cell=Math.min(b.width/cols,b.height/rows);board.style.setProperty('--cell',cell+'px');const logo=root.querySelector('.logo').getBoundingClientRect();Object.assign(protectedArea,{x:(logo.left-b.left-18)/cell,y:(logo.top-b.top-18)/cell,w:(logo.width+36)/cell,h:(logo.height+36)/cell})}
  measure();new ResizeObserver(measure).observe(board);
  const tileCount=Math.max(20,Math.min(60,Math.round(bounds.width*bounds.height/19000)));
  // Distribute starts across the whole field, with new positions within each region.
  const sectors=Array.from({length:40},(_,i)=>i).sort(()=>Math.random()-.5);
  const seeds=[];
  const colors=Object.keys(palette);
  // Fresh layout on each load; keep a small buffer between starting squares.
  for(let attempts=0;seeds.length<tileCount&&attempts<4000;attempts++){
    const sector=sectors[attempts%sectors.length];
    const x=Math.min(cols-2,1+Math.floor(((sector%8)+Math.random())*(cols-3)/8));
    const y=Math.min(rows-2,1+Math.floor((Math.floor(sector/8)+Math.random())*(rows-3)/5));
    if(overlaps({x:x-1,y:y-1,w:3,h:3},protectedArea))continue;
    if(seeds.some(([sx,sy])=>Math.abs(sx-x)<3&&Math.abs(sy-y)<3))continue;
    seeds.push([x,y,colors[Math.floor(Math.random()*colors.length)]]);
  }
  const tiles=seeds.map(([x,y,color],i)=>{
    const el=document.createElement('a');el.className='tile';
    el.style.setProperty('--color',palette[color]);el.tabIndex=-1;el.setAttribute('aria-hidden','true');
    const img=document.createElement('img');img.alt='';el.append(img);container.append(el);
    const tile={el,img,x,y,w:1,h:1,home:{x,y,w:1,h:1},busy:false};paint(tile);return tile;
  });
  // Expansions keep the same protected whitespace around the logo.
  let paused=reduced.matches;let generation=0;let active=null;let lastTile=-1;let lastImage=-1;
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const random=list=>list[Math.floor(Math.random()*list.length)];
  function paint(t){for(const key of ['x','y','w','h'])t.el.style.setProperty('--'+key,t[key])}
  function overlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
  function fits(t,rect){return rect.x>=1&&rect.y>=1&&rect.x+rect.w<=cols-1&&rect.y+rect.h<=rows-1&&!overlaps(rect,protectedArea)&&tiles.every(other=>other===t||!overlaps(rect,other.sweep||other))}
  function candidates(t,sizes){const list=[];for(const [w,h]of sizes){for(const x of [t.home.x,t.home.x-w+1])for(const y of [t.home.y,t.home.y-h+1]){const rect={x,y,w,h};if(fits(t,rect))list.push(rect)}}return list}
  function reset(t){delete t.sweep;Object.assign(t,t.home);paint(t);t.busy=false}
  function enablePreview(t,imageIndex){t.img.src=images[imageIndex];t.img.alt='Project preview '+(imageIndex+1);t.el.href='https://www.aashitaverma.com/work';t.el.target='_top';t.el.tabIndex=0;t.el.removeAttribute('aria-hidden');t.el.setAttribute('aria-label','View project work');t.el.setAttribute('data-image','')}
  function disablePreview(t){t.el.removeAttribute('data-image');t.el.removeAttribute('data-closing');t.el.removeAttribute('href');t.el.removeAttribute('aria-label');t.el.tabIndex=-1;t.el.setAttribute('aria-hidden','true');t.img.alt=''}
  async function revealLoop(token){await sleep(1700);while(!paused&&token===generation){
    const options=tiles.flatMap((t,i)=>t.busy||i===lastTile?[]:candidates(t,[[16,10],[14,10],[14,8],[12,9],[10,7]]).map(rect=>({t,i,rect})));
    if(!options.length){await sleep(1000);continue}
    const {t,i,rect}=random(options);lastTile=i;t.busy=true;active=t;
    // Expand from the original square into free neighboring grid cells.
    Object.assign(t,rect);paint(t);const imageIndex=random(images.map((_,i)=>i).filter(i=>i!==lastImage));lastImage=imageIndex;enablePreview(t,imageIndex);
    await sleep(4800);
    while((t.el.matches(':hover')||t.el===document.activeElement)&&!paused&&token===generation)await sleep(250);
    if(paused||token!==generation)break;
    t.el.setAttribute('data-closing','');await sleep(400);
    if(paused||token!==generation)break;
    Object.assign(t,t.home);paint(t);await sleep(1300);disablePreview(t);t.busy=false;active=null;
    await sleep(1300+Math.random()*1200);
  }}
  async function mergeLoop(token,delay=0){await sleep(400+delay);while(!paused&&token===generation){
    const available=tiles.filter(t=>!t.busy);
    const t=available.length?random(available):null;
    if(t){
      const move=Math.random()<.65;
      const steps=[[-4,0],[4,0],[0,4],[0,-4],[-2,2],[2,-2],[2,2],[-2,-2],[-6,0],[6,0]];
      const options=move?steps.map(([dx,dy])=>({x:t.x+dx,y:t.y+dy,w:1,h:1})).filter(rect=>fits(t,{x:Math.min(t.x,rect.x),y:Math.min(t.y,rect.y),w:Math.abs(rect.x-t.x)+1,h:Math.abs(rect.y-t.y)+1})):candidates(t,[[2,1],[1,2],[3,1],[1,3],[2,2],[4,1]]);
      if(options.length){const rect=random(options);t.busy=true;
        if(move)t.sweep={x:Math.min(t.x,rect.x),y:Math.min(t.y,rect.y),w:Math.abs(rect.x-t.x)+1,h:Math.abs(rect.y-t.y)+1};
        Object.assign(t,rect);paint(t);await sleep(move?1450:1900+Math.random()*700);
        if(paused||token!==generation)break;
        delete t.sweep;
        if(move){t.home={...rect};t.busy=false}else{Object.assign(t,t.home);paint(t);await sleep(1300);if(paused||token!==generation)break;t.busy=false}
      }
    }
    await sleep(300+Math.random()*900);
  }}
  function setPaused(value){paused=value;generation++;toggle.textContent=paused?'Play':'Pause';toggle.setAttribute('aria-label',paused?'Play animation':'Pause animation');toggle.setAttribute('aria-pressed',String(paused));if(!paused){for(const t of tiles){disablePreview(t);reset(t)}active=null;revealLoop(generation);mergeLoop(generation);mergeLoop(generation,900);if(tileCount>30)mergeLoop(generation,1700)}}
  toggle.addEventListener('click',()=>setPaused(!paused));
  reduced.addEventListener('change',e=>setPaused(e.matches));
  // Retain the Webflow cursor bridge for a future embed, without publishing V2.
  if(parent!==window){const allowed=['https://aashitaverma.webflow.io','https://www.aashitaverma.com','https://aashitaverma.com'];document.addEventListener('pointermove',e=>allowed.forEach(origin=>parent.postMessage({type:'aashita-logo:pointermove',x:e.clientX,y:e.clientY},origin)),{passive:true})}
  setPaused(paused);
})();
