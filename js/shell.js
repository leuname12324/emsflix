/* ==================================================================
   CATEGORIAS / MINHA LISTA / PERFIL / NOVIDADES / 404
=================================================================== */
function renderCategories(){
  const tiles = (type, offset) => Object.entries(GENRES[type])
    .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
    .map(([id, name], i) => {
      const hue = ((i + offset) * 43) % 360;
      return `<a href="#/${type === 'tv' ? 'series' : 'filmes'}?genero=${id}" class="group relative rounded-2xl overflow-hidden ring-1 ring-white/8 p-5 md:p-6 h-32 md:h-36 flex flex-col justify-end transition-all duration-300 hover:ring-ems-red/60 hover:-translate-y-1.5 hover:shadow-2xl" style="background:linear-gradient(140deg,hsl(${hue} 55% 20%),hsl(${(hue + 60) % 360} 65% 7%))">
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
        <div class="absolute -right-3 -top-3 w-24 h-24 rounded-full bg-white/5 blur-2xl group-hover:bg-ems-red/25 transition duration-500"></div>
        <div class="relative"><h3 class="font-display text-2xl md:text-3xl tracking-wide leading-none">${escapeHTML(name)}</h3><p class="text-[11px] text-white/45 mt-1.5">${type === 'tv' ? 'Séries' : 'Filmes'}</p></div>
        <span class="absolute top-4 right-4 text-white/20 group-hover:text-ems-red group-hover:translate-x-1 transition">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span></a>`;
    }).join('');

  app.innerHTML = `
  <div class="pt-24 md:pt-32 pb-12 max-w-[1600px] mx-auto px-4 md:px-10">
    <div class="fade-up">
      <span class="text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase">Explorar</span>
      <h1 class="font-display text-4xl md:text-6xl tracking-wide mt-2 leading-none">Categorias</h1>
      <p class="text-white/40 text-sm mt-3 max-w-xl">Navegue por todos os gêneros do catálogo.</p>
    </div>
    <h2 class="font-display text-2xl md:text-3xl tracking-wide mt-12 mb-5">Filmes</h2>
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 stagger">${tiles('movie', 0)}</div>
    <h2 class="font-display text-2xl md:text-3xl tracking-wide mt-14 mb-5">Séries</h2>
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 stagger">${tiles('tv', 5)}</div>
  </div>`;
}

function renderMyList(){
  app.innerHTML = `
  <div class="pt-24 md:pt-32 pb-12 max-w-[1600px] mx-auto px-4 md:px-10">
    <div class="fade-up">
      <span class="text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase">Sua coleção</span>
      <h1 class="font-display text-4xl md:text-6xl tracking-wide mt-2 leading-none">Minha Lista</h1>
      <p class="text-white/40 text-sm mt-3">${myList.length} título${myList.length === 1 ? '' : 's'} salvo${myList.length === 1 ? '' : 's'}</p>
    </div>
    <div class="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-3 gap-y-6">
      ${myList.length
        ? movieGrid(myList)
        : `<div class="col-span-full py-24 text-center"><div class="w-16 h-16 mx-auto rounded-2xl bg-ems-surface grid place-items-center mb-5 ring-1 ring-white/5"><svg class="w-7 h-7 text-white/25" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg></div><p class="font-display text-2xl tracking-wide">Sua lista está vazia</p><p class="text-white/35 text-sm mt-2 mb-7">Adicione filmes e séries para rever depois.</p><a href="#/filmes" class="inline-block rounded-lg bg-ems-red px-7 py-3 text-sm font-bold hover:bg-[#f6121d] active:scale-95 transition">Explorar catálogo</a></div>`}
    </div>
  </div>`;
}

function renderProfile(){
  const stat = (v, l) => `<div class="rounded-2xl border border-white/8 bg-ems-surface/60 p-5 text-center"><p class="font-display text-4xl tracking-wide text-ems-red leading-none">${v}</p><p class="text-[11px] uppercase tracking-[0.15em] text-white/35 mt-2">${l}</p></div>`;
  const movies = myList.filter(m => m.type === 'movie').length;
  const series = myList.filter(m => m.type === 'tv').length;

  app.innerHTML = `
  <div class="pt-24 md:pt-32 pb-12 max-w-[1400px] mx-auto px-4 md:px-10">
    <div class="flex flex-col sm:flex-row items-center sm:items-end gap-6 fade-up">
      <div class="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-gradient-to-br from-ems-red to-ems-redDark grid place-items-center font-display text-4xl md:text-5xl ring-1 ring-white/10 shadow-2xl shadow-ems-red/20">EM</div>
      <div class="text-center sm:text-left">
        <h1 class="font-display text-4xl md:text-5xl tracking-wide leading-none">Visitante</h1>
        <p class="text-white/40 text-sm mt-2">Sua lista e preferências ficam salvas neste navegador.</p>
        <span class="inline-block mt-3 rounded-md bg-ems-red/15 text-ems-red text-[10px] font-bold tracking-[0.15em] px-2.5 py-1 uppercase">Catálogo completo · Trailers oficiais</span>
      </div>
    </div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10 stagger">
      ${stat(myList.length, 'Na Minha Lista')}${stat(movies, 'Filmes salvos')}${stat(series, 'Séries salvas')}${stat('TMDB', 'Fonte do catálogo')}
    </div>
    <h2 class="font-display text-2xl md:text-3xl tracking-wide mt-14 mb-5">Sua coleção</h2>
    ${myList.length
      ? carouselSection('', myList.slice(0, 18), '#/minha-lista')
      : `<p class="text-white/35 text-sm">Você ainda não salvou nenhum título. <a href="#/filmes" class="text-ems-red hover:underline">Explorar catálogo →</a></p>`}
  </div>`;
}

function render404(){
  app.innerHTML = `
  <div class="min-h-screen grid place-items-center px-6 pt-24">
    <div class="text-center max-w-lg fade-up">
      <p class="font-display text-[120px] md:text-[180px] leading-none bg-gradient-to-b from-ems-red to-ems-redDark bg-clip-text text-transparent">404</p>
      <h1 class="font-display text-3xl md:text-4xl tracking-wide -mt-4">Cena não encontrada</h1>
      <p class="text-white/40 text-sm mt-4 leading-relaxed">O título que você procura pode ter saído do catálogo — ou o link está fora de foco.</p>
      <div class="flex flex-wrap gap-3 justify-center mt-8">
        <a href="#/" class="rounded-lg bg-ems-red px-7 py-3 text-sm font-bold hover:bg-[#f6121d] active:scale-95 transition">Voltar ao início</a>
        <a href="#/filmes" class="rounded-lg border border-white/25 bg-white/5 px-7 py-3 text-sm font-semibold hover:bg-white/12 active:scale-95 transition">Ver catálogo</a>
      </div>
    </div>
  </div>`;
}

/* ==================================================================
   PLAYER (trailer oficial)
=================================================================== */
async function openPlayer(key){
  const [type, id] = key.split('-');
  const card = registry.get(key) || myList.find(x => x.key === key);
  const modal = $('#playerModal'), stage = $('#playerStage');
  $('#playerTitle').textContent = card?.title || '';
  $('#playerWatch').href = `https://www.themoviedb.org/${type}/${id}/watch?locale=BR`;
  stage.innerHTML = `<div class="absolute inset-0 grid place-items-center">
    <div class="text-center">
      <div class="w-12 h-12 mx-auto border-4 border-white/10 border-t-ems-red rounded-full animate-spin mb-4"></div>
      <p class="text-white/50 text-sm">Buscando trailer…</p>
    </div></div>`;
  modal.classList.remove('hidden-modal');
  document.body.style.overflow = 'hidden';

  let trailer = trailerMap.has(key) ? trailerMap.get(key) : undefined;
  if (trailer === undefined) {
    try {
      const v = await api(`/${type}/${id}/videos`);
      trailer = trailerFrom(v);
    } catch { trailer = null; }
    trailerMap.set(key, trailer);
  }
  if (modal.classList.contains('hidden-modal')) return; // fechado durante o fetch

  if (trailer) {
    stage.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${trailer}?autoplay=1&rel=0&modestbranding=1&playsinline=1"
      title="Trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen
      style="position:absolute;inset:0;width:100%;height:100%;border:none"></iframe>`;
  } else {
    stage.innerHTML = `<div class="absolute inset-0 grid place-items-center bg-black">
      <div class="text-center px-6 max-w-md">
        <div class="w-16 h-16 mx-auto rounded-full bg-ems-red/15 grid place-items-center mb-4">
          <svg class="w-8 h-8 text-ems-red" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <p class="font-display text-2xl tracking-wide mb-2">Trailer indisponível</p>
        <p class="text-white/50 text-sm leading-relaxed">Este título ainda não tem trailer oficial cadastrado. Use "Onde assistir" para ver os serviços disponíveis.</p>
        <button onclick="closePlayer()" class="mt-6 rounded-lg bg-ems-red px-6 py-2.5 text-sm font-bold hover:bg-[#f6121d] transition">Voltar ao catálogo</button>
      </div></div>`;
  }
}

function closePlayer(){
  const modal = $('#playerModal');
  modal.classList.add('hidden-modal');
  document.body.style.overflow = '';
  $('#playerStage').innerHTML = '';
}
window.closePlayer = closePlayer;

/* ==================================================================
   ROUTER
=================================================================== */
function parseHash(){
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query] = raw.split('?');
  return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(query || '') };
}

function route(){
  const { parts, params } = parseHash();
  const [p0, p1, p2] = parts;
  window.scrollTo(0, 0);
  updateHeaderState();

  switch (p0) {
    case undefined:      return renderHome();
    case 'filmes':       return renderCatalog({ title: 'Filmes', type: 'movie', genre: params.get('genero'), ordem: params.get('ordem') || 'relevancia' });
    case 'series':       return renderCatalog({ title: 'Séries', type: 'tv', genre: params.get('genero'), ordem: params.get('ordem') || 'relevancia' });
    case 'categorias':   return renderCategories();
    case 'minha-lista':  return renderMyList();
    case 'perfil':       return renderProfile();
    case 'novidades':    return renderCatalog({ title: 'Novidades', type: 'movie', ordem: 'recentes' });
    case 'busca':        return renderSearch(params.get('q') || '');
    case 'titulo':
      return (p1 === 'movie' || p1 === 'tv') && p2 ? renderDetail(p1, p2) : render404();
    default:             return render404();
  }
}

function updateHeaderState(){
  const header = $('#header');
  const isHome = !location.hash || location.hash === '#/' || location.hash === '#';
  const scrolled = window.scrollY > 30;
  if (!isHome || scrolled) header.classList.add('solid'); else header.classList.remove('solid');

  const { parts } = parseHash();
  const current = '/' + (parts[0] || '');
  $$('[data-nav]').forEach(a => {
    const active = a.dataset.nav === current;
    a.classList.toggle('active', active);
    a.classList.toggle('text-white', active);
    a.classList.toggle('text-white/70', !active);
  });
}
window.addEventListener('scroll', updateHeaderState, { passive: true });
window.addEventListener('hashchange', route);

/* ==================================================================
   INTERAÇÕES GLOBAIS
=================================================================== */
document.addEventListener('click', e => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) { e.preventDefault(); e.stopPropagation(); toggleList(addBtn.dataset.add); return; }

  const playBtn = e.target.closest('[data-play]');
  if (playBtn) { e.preventDefault(); e.stopPropagation(); openPlayer(playBtn.dataset.play); return; }

  const arrow = e.target.closest('[data-dir]');
  if (arrow) {
    e.preventDefault();
    const carousel = arrow.closest('.carousel-wrap').querySelector('.carousel');
    carousel.scrollBy({ left: carousel.clientWidth * 0.8 * parseInt(arrow.dataset.dir, 10), behavior: 'smooth' });
    return;
  }

  const card = e.target.closest('[data-open]');
  if (card) { location.hash = '#/titulo/' + card.dataset.open; }
});

const searchWrap = $('#searchWrap'), searchInput = $('#searchInput');
$('#searchToggle').addEventListener('click', () => {
  searchWrap.classList.toggle('open');
  if (searchWrap.classList.contains('open')) searchInput.focus();
});
$('#searchForm').addEventListener('submit', e => {
  e.preventDefault();
  const q = searchInput.value.trim(); if (!q) return;
  location.hash = `#/busca?q=${encodeURIComponent(q)}`;
  searchWrap.classList.remove('open'); searchInput.blur();
});
document.addEventListener('click', e => { if (!searchWrap.contains(e.target)) searchWrap.classList.remove('open'); });

$('#mobileMenuBtn').addEventListener('click', () => $('#mobileMenu').classList.toggle('hidden'));
$('#mobileMenu').addEventListener('click', e => { if (e.target.tagName === 'A') $('#mobileMenu').classList.add('hidden'); });

$('#playerClose').addEventListener('click', closePlayer);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePlayer();
  if (e.key === '/' && document.activeElement !== searchInput) {
    e.preventDefault(); searchWrap.classList.add('open'); searchInput.focus();
  }
});

/* ==================================================================
   INICIALIZAÇÃO
=================================================================== */
route();
