'use strict';

// Concept inventory for the preview. No prices, payment credentials or order endpoints.
const pieces = [
  { id:'fragrance-1', name:'Velvet Rose', type:'Eau de parfum', color:'Black rose, plum and oud', alt:'Ruby black glass bottle with red roses', copy:'Dark plum gives way to black rose. A trace of oud stays warm on the skin long after the first spray.' },
  { id:'fragrance-2', name:'Golden Hour', type:'Eau de parfum', color:'Bergamot, amber and tonka', alt:'Amber perfume in a rounded glass bottle on bronze satin', copy:'Bright bergamot opens into a heart of golden amber. Tonka bean leaves a soft, toasted sweetness.' },
  { id:'fragrance-3', name:'Skin to Skin', type:'Eau de parfum', color:'Pear, jasmine and white musk', alt:'Blush perfume with a black cap and jasmine blossoms', copy:'A sheer touch of pear, white jasmine and a whisper of musk. A scent she’ll notice when she leans in.' },
  { id:'clothing-1', name:'Midnight Slip', type:'Cowl-back dress', color:'Onyx', alt:'Black satin dress with a draped open back', copy:'Fine straps frame a low, draped back. The black satin catches the light with every step.' },
  { id:'clothing-2', name:'The Muse', type:'Double-breasted blazer', color:'Oxblood', alt:'Tailored oxblood blazer with sculpted shoulders', copy:'A strong shoulder and a sharply defined waist give this double-breasted jacket its shape. Covered buttons keep the lines clean.' },
  { id:'clothing-3', name:'Champagne Silk', type:'Draped blouse', color:'Champagne', alt:'Luminous champagne blouse with draped neckline and full sleeves', copy:'A fluid neckline falls into soft folds. Long, full sleeves gather at the wrists for a little drama.' }
].map(item => ({...item, kind:item.id.split('-')[0], image:'assets/' + item.id + '.jpg'}));

const campaigns = [
  {kicker:'The debut collection', title:'After <em>Dark</em>', subtitle:'A love letter to women, from the Bronx.', label:'Explore the collection', to:'collection'},
  {kicker:'The signature scent', title:'Velvet <em>Rose</em>', subtitle:'Black rose, ripe plum and a trail of oud.', label:'Discover fragrance', to:'fragrance'},
  {kicker:'The tailored edit', title:'The <em>Muse</em>', subtitle:'Sharp shoulders. A soft curve at the waist.', label:'Discover clothing', to:'clothing'}
];
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const findPiece = id => pieces.find(p => p.id === id);
const drawer = $('#drawer'), detail = $('#detail');
const panelTitles = {search:'Search',wishlist:'Wishlist',menu:'Menu',bag:'Shopping bag'};
const sectionTitles = {collection:'The Collection', fragrance:'Fragrance', clothing:'Clothing', boutique:'Boutique',home:'After Dark'};
const savedKey = 'tempest:wishlist:v1';
let saved = new Set(), panel = '', slide = 0;
try { saved = new Set(JSON.parse(localStorage.getItem(savedKey) || '[]').filter(findPiece)); } catch {}
function favoriteButton(item, mini=false) {
  return '<button class="icon-btn ' + (mini ? '' : 'favorite') + '" data-save="' + item.id + '" aria-pressed="' + saved.has(item.id) + '" aria-label="Save ' + item.name + ' to wishlist">' + icon('heart') + '</button>';
}
function renderCard(item, mini=false) {
  const img = '<img src="' + item.image + '" alt="' + item.alt + '" width="642" height="806">';
  const sub = mini || item.kind === 'clothing' ? item.type : item.color;
  return '<article class="' + (mini ? 'mini-card' : 'product') + '"><button class="product-open" data-product="' + item.id + '" aria-label="View ' + item.name + '">' +
    (mini ? img : '<span class="photo">' + img + '</span>') +
    '<span><span class="product-name">' + item.name + '</span><span class="product-sub">' + sub + '</span></span></button>' + favoriteButton(item, mini) + '</article>';
}
function syncSaved() {
  $('.save-indicator').hidden = saved.size === 0;
  $('[data-panel=wishlist]').setAttribute('aria-label',saved.size ? 'Wishlist, ' + saved.size + ' saved' : 'Wishlist');
  $$('[data-save]').forEach(button => {
    const item = findPiece(button.dataset.save);
    const active = saved.has(item.id);
    button.setAttribute('aria-pressed',active);
    button.setAttribute('aria-label',active ? 'Remove ' + item.name + ' from wishlist' : 'Save ' + item.name + ' to wishlist');
    if(button.matches('.save-piece')) button.innerHTML = icon('heart') + (active ? 'Saved to wishlist' : 'Save to wishlist');
  });
}
function toggleSave(id) {
  if (saved.has(id)) saved.delete(id); else saved.add(id);
  try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch {}
  $('#announcement').textContent = findPiece(id).name + (saved.has(id) ? ' saved to wishlist.' : ' removed from wishlist.');
  if (drawer.open && panel === 'wishlist') {
    const focused = document.activeElement;
    const index = $$('#panel-body [data-save]').indexOf(focused);
    renderWish();
    if (index !== -1 && !detail.open) {
      const buttons = $$('#panel-body [data-save]');
      (buttons[Math.min(index,buttons.length-1)] || $('#panel-body a') || $('#drawer [data-close]')).focus();
    }
  }
  syncSaved();
}
function productView(id) {
  const p = findPiece(id);
  if (!p) return;
  detail.dataset.kind = p.kind;
  detail.innerHTML = '<button class="icon-btn close-detail" data-close aria-label="Close details" autofocus>' + icon('close') +
    '</button><img src="' + p.image + '" alt="' + p.alt + '"><div class="piece"><p class="eyelabel">' + p.kind +
    ' preview</p><h2 id="piece-title">' + p.name + '</h2><p class="product-sub">' + p.type + '</p><p class="description">' + p.copy +
    '</p><p class="spec"><b>' + (p.kind==='clothing' ? 'Color' : 'Fragrance notes') + '</b>' + p.color +
    '</p><button class="save-piece" data-save="' + p.id + '"></button><small>Shopping opens soon</small></div>';
  syncSaved();
  detail.showModal();
  detail.scrollTop = 0;
}
function emptyState(symbol,title,copy) {
  return '<div class="empty">' + icon(symbol) + '<h3>' + title + '</h3><p>' + copy + '</p><a class="cta" href="#collection">Explore the collection</a></div>';
}
function renderWish() {
  $('#panel-body').innerHTML = saved.size ? [...saved].map(id => renderCard(findPiece(id),true)).join('') : emptyState('heart','Your wishlist is empty','Tap the heart on a fragrance or look to save it here.');
}
function renderSearch() {
  const query = $('#query').value.trim().toLowerCase().split(/\s+/);
  const matches = pieces.filter(p => {
    const data = [p.kind,p.type,p.name,p.color,p.copy,p.alt,p.kind === 'fragrance' ? 'scent perfume' : 'clothes fashion'].join(' ').toLowerCase();
    return query.every(word => data.includes(word));
  });
  $('#results').innerHTML = matches.map(p=>renderCard(p,true)).join('') || '<p class="no-matches">No pieces found. Try “rose”, “satin” or “blazer”.</p>';
  $('#result-count').textContent = matches.length + ' results';
  syncSaved();
}
function openPanel(name) {
  panel = name;
  $('#panel-heading').textContent = panelTitles[name];
  const body = $('#panel-body');
  if (name==='wishlist') renderWish();
  if (name==='bag') body.innerHTML = emptyState('bag','Shopping opens soon','The collection is open for a first look. Save your favorites to your wishlist while we get ready.');
  if (name==='menu') body.innerHTML = '<nav class="menu-links" aria-label="Mobile navigation"><a href="#home">Home</a><a href="#collection">The Collection</a><a href="#fragrance">Fragrance</a><a href="#clothing">Clothing</a><a href="#boutique">Boutique <span>Coming soon</span></a></nav>';
  if (name==='search') {
    body.innerHTML = '<div class="input-wrap">' + icon('search') + '<input id="query" autofocus type="search" aria-label="Search the collection" placeholder="Search the collection" autocomplete="off"></div><div role="status" class="sr" id="result-count"></div><div id="results"></div>';
    $('#query').addEventListener('input',renderSearch);
    renderSearch();
  }
  syncSaved();
  drawer.showModal();
  drawer.scrollTop = 0;
  if (name==='search') $('#query').focus();
}
function showSlide(n) {
  slide = (n + campaigns.length) % campaigns.length;
  const c = campaigns[slide];
  $$('.scene').forEach((img,i) => {
    img.classList.toggle('current',i===slide);
    img.setAttribute('aria-hidden', i!==slide);
  });
  $$('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',i===slide));
  $('#kicker').textContent = c.kicker;
  $('#title').innerHTML = c.title;
  $('#subtitle').textContent = c.subtitle;
  $('#discover').textContent = c.label;
  $('#discover').href = '#' + c.to;
}
let touch = null;
$('.hero').addEventListener('touchstart', e => {touch = e.touches.length===1 ? e.touches[0] : null}, {passive:true});
$('.hero').addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX-touch.clientX, dy = e.changedTouches[0].clientY-touch.clientY;
  if (Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.6) showSlide(slide+(dx<0 ? 1 : -1));
  touch=null;
},{passive:true});
$('.pagination').addEventListener('keydown',e => {
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  showSlide(slide + (e.key==='ArrowRight' ? 1 : -1));
  $$('[data-slide]')[slide].focus();
});
function navigate(focus=true) {
  const key = location.hash.slice(1);
  if(key==='main') {$('#main').focus(); return;}
  const route = Object.hasOwn(sectionTitles,key) ? key : 'home';
  if (detail.open) detail.close();
  if (drawer.open) drawer.close();
  $('#home').hidden = route!=='home';
  $('#boutique').hidden = route!=='boutique';
  $('#catalog').hidden = ['home','boutique'].includes(route);
  if (!$('#catalog').hidden) {
    $('#catalog-title').textContent=sectionTitles[route];
    $('#products').innerHTML = pieces.filter(p=>route==='collection'||p.kind===route).map(p=>renderCard(p)).join('');
  }
  if(route==='home') showSlide(0);
  document.title = 'Tempest Styles — ' + sectionTitles[route];
  $$('.primary a,.filters a').forEach(a => {
    if(a.hash === '#' + route) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  syncSaved();
  if(focus) $('#main').focus({preventScroll:true});
  window.scrollTo(0,0);
}
document.addEventListener('click',e => {
  const element = e.target.closest('button,a');
  if (!element) return;
  const d = element.dataset;
  if ('panel' in d) openPanel(d.panel);
  if ('close' in d) element.closest('dialog').close();
  if ('save' in d) toggleSave(d.save);
  if ('product' in d) productView(d.product);
  if ('slide' in d) showSlide(Number(d.slide));
  if (element.matches('a[href^="#"]') && element.hash===location.hash) {
    e.preventDefault(); navigate();
  }
});
[drawer,detail].forEach(modal => {
  modal.addEventListener('click',e => {
    if(e.target!==modal) return;
    const r = modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
  });
});
window.addEventListener('hashchange',()=>navigate());
navigate(false);
