(function(){
  const allClickable='button,.btn,.tab,.menu-item,.sidebar-item,.market-card,.motion-nav,.category-chip,.story';
  function ripple(e){
    const el=e.currentTarget;
    const r=el.getBoundingClientRect();
    const wave=document.createElement('span'); wave.className='motion-ripple';
    const size=Math.max(r.width,r.height)*1.4;
    wave.style.width=wave.style.height=size+'px';
    wave.style.left=(e.clientX-r.left-size/2)+'px';
    wave.style.top=(e.clientY-r.top-size/2)+'px';
    el.querySelectorAll('.motion-ripple').forEach(x=>x.remove()); el.appendChild(wave);
    wave.addEventListener('animationend',()=>wave.remove());
  }
  function bind(root=document){root.querySelectorAll(allClickable).forEach(el=>{if(!el.dataset.motionBound){el.dataset.motionBound='1';el.addEventListener('pointerdown',ripple,{passive:true});}})}
  bind();
  const obs=new MutationObserver(()=>bind()); obs.observe(document.documentElement,{childList:true,subtree:true});

  function moveDockLight(btn){
    const light=document.getElementById('dockLight'); if(!light||!btn) return;
    const dock=btn.closest('.motion-dock'); if(!dock) return;
    const dockRect=dock.getBoundingClientRect(), btnRect=btn.getBoundingClientRect();
    const glow=getComputedStyle(btn).getPropertyValue('--glow').trim()||'#3AA6FF';
    light.style.width=Math.max(36,btnRect.width*0.6)+'px';
    light.style.left=(btnRect.left-dockRect.left+btnRect.width/2-parseFloat(light.style.width)/2)+'px';
    light.style.background=glow; light.style.boxShadow=`0 0 10px 2px ${glow},0 0 22px 4px ${glow}`;
    dock.closest('.motion-dock-wrap')?.style.setProperty('--dock-glow',glow);
  }
  function setActive(btn){document.querySelectorAll('.motion-nav').forEach(x=>x.classList.remove('active')); if(btn){btn.classList.add('active'); moveDockLight(btn);}}
  window.addEventListener('resize',()=>{const a=document.querySelector('.motion-nav.active'); if(a) moveDockLight(a);});
  window.addEventListener('load',()=>{const a=document.querySelector('.motion-nav.active'); if(a) moveDockLight(a);});
  setTimeout(()=>{const a=document.querySelector('.motion-nav.active'); if(a) moveDockLight(a);},50);
  const oldHome=window.switchToHome, oldProfile=window.switchToProfile;
  window.switchToHome=function(btn){ if(typeof oldHome==='function') oldHome(btn); setActive(btn&&btn.classList&&btn.classList.contains('motion-nav')?btn:document.querySelector('[data-target="home"]')); closeSearchPanel(); };
  window.switchToProfile=function(btn){ if(typeof oldProfile==='function') oldProfile(btn); setActive(btn&&btn.classList&&btn.classList.contains('motion-nav')?btn:document.querySelector('[data-target="profile"]')); closeSearchPanel(); };
  const oldTg=window.openTelegram;
  window.openTelegram=function(){ if(typeof oldTg==='function') oldTg(); setActive(document.querySelector('[data-target="messages"]')); closeSearchPanel(); };

  // ===== TOFO dock sync (explore tab) =====
  const oldOpenTofo=window.openTofo, oldCloseTofo=window.closeTofo;
  window.openTofo=function(){ if(typeof oldOpenTofo==='function') oldOpenTofo(); setActive(document.querySelector('[data-target="explore"]')); closeSearchPanel(); };
  window.closeTofo=function(){ if(typeof oldCloseTofo==='function') oldCloseTofo(); setActive(document.querySelector('[data-target="home"]')); };

  window.openSearchPanel=function(){const p=document.getElementById('motionSearchPanel');p.classList.add('open');p.setAttribute('aria-hidden','false');setActive(document.querySelector('[data-target="search"]'));setTimeout(()=>document.getElementById('searchInput')?.focus(),100)};
  window.closeSearchPanel=function(){const p=document.getElementById('motionSearchPanel');p.classList.remove('open');p.setAttribute('aria-hidden','true')};

  const catalog={
    food:[['🍔','Burger Supreme','وجبة برجر مميزة'],['🍕','Pizza Night','بيتزا ساخنة'],['🥤','Fresh Drinks','مشروبات باردة']],
    clothes:[['👕','Urban Style','ملابس عصرية'],['🧥','Street Jacket','جاكيتات'],['👖','Everyday Fit','إطلالات يومية']],
    shoes:[['👟','Runner X','أحذية رياضية'],['🥾','Explorer','أحذية للمغامرة'],['👞','Classic','ستايل رسمي']],
    market:[['🛍️','Nexora Market','كل ما تحتاجه'],['📱','Tech','تقنية وإكسسوارات'],['🎁','Gifts','هدايا مميزة']]
  };
  window.showUniverseSection=function(type){const sec=document.getElementById('universeSection'),body=document.getElementById('universeBody');const title={food:'🍔 الوجبات',clothes:'👕 الملابس',shoes:'👟 الأحذية',market:'🛍️ السوق'}[type]||'Nexora';const items=catalog[type]||catalog.market;body.innerHTML=`<div class="market-section"><div class="market-hero"><div><h1>${title}</h1><p>واجهة مستقلة بتصميم زجاجي وحركة ضغط سلسة.</p></div></div><div class="market-grid">${items.map(x=>`<article class="market-card" onclick="showNotification && showNotification('تم اختيار ${x[1]}')"><div class="product-emoji">${x[0]}</div><h3>${x[1]}</h3><p>${x[2]}</p><button class="btn">استكشاف</button></article>`).join('')}</div></div>`;sec.classList.add('open');sec.setAttribute('aria-hidden','false');bind(body)};
  window.closeUniverseSection=function(){const sec=document.getElementById('universeSection');sec.classList.remove('open');sec.setAttribute('aria-hidden','true')};

  // ===== populate the homepage market grid so it's never empty =====
  function fillHomeMarket(){
    const grid=document.getElementById('marketGrid');
    if(!grid || grid.dataset.filled) return;
    grid.dataset.filled='1';
    const items=[...catalog.market,...catalog.food.slice(0,1),...catalog.clothes.slice(0,1),...catalog.shoes.slice(0,1)];
    grid.innerHTML=items.map(x=>`<article class="market-card" onclick="showNotification && showNotification('تم اختيار ${x[1]}')"><div class="product-emoji">${x[0]}</div><h3>${x[1]}</h3><p>${x[2]}</p><button class="btn">استكشاف</button></article>`).join('');
    bind(grid);
  }
  document.addEventListener('DOMContentLoaded',fillHomeMarket);
  if(document.readyState!=='loading') fillHomeMarket();

  // ===== mirror the user's avatar into the composer + header everywhere it appears =====
  const oldUpdateProfileUI=window.updateProfileUI;
  window.updateProfileUI=function(user){
    if(typeof oldUpdateProfileUI==='function') oldUpdateProfileUI(user);
    if(!user) return;
    const avatarHtml=user.avatarUrl?`<img src="${user.avatarUrl}">`:(user.avatar||'👤');
    const c=document.getElementById('composerAvatar'); if(c) c.innerHTML=avatarHtml;
  };
})();
