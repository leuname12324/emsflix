/* ==================================================================
   HOME
=================================================================== */
function homeSkeleton(){
  const row = () => `
    <div class="py-5"><div class="max-w-[1600px] mx-auto px-4 md:px-10">
      <div class="h-7 w-52 rounded-md skeleton mb-4"></div>
      <div class="flex gap-4 overflow-hidden">${Array(8).fill(0).map(() => `
        <div class="shrink-0 w-[148px] md:w-[188px]"><div class="aspect-[2/3] rounded-xl skeleton"></div>
        <div class="h-3 w-3/4 mt-3 rounded skeleton"></div><div class="h-2.5 w-1/2 mt-2 rounded skeleton"></div></div>`).join('')}</div>
    </div></div>`;
  return `<section class="relative h-[92vh] min-h-[560px] skeleton"></section><div class="pb-10">${row()}${row()}${row()}</div>`;
}

async function renderHome(){
  const my = ++token;
  app.innerHTML = homeSkeleton();
  await loadGenres();
  const safe = p => p.catch(() => null);
  const [trend, nowPlaying, topRated, tvPop, classics, action, comedy, drama, scifi, horror, animation, docs] = await Promise.all([
    safe(api('/trending/all/week')),
    safe(api('/movie/now_playing', { region: REGION })),
    safe(api('/movie/top_rated')),
    safe(api('/tv/popular')),
    safe(api('/discover/movie', { sort_by:'vote_count.desc', 'primary_release_date.lte':'1970-12-31', 'vote_count.gte':500 })),
    safe(api('/discover/movie', { with_genres:28, sort_by:'popularity.desc', 'vote_count.gte':100 })),
    safe(api('/discover/movie', { with_genres:35, sort_by:'popularity.desc', 'vote_count.gte':100 })),
    safe(api('/discover/movie', { with_genres:18, sort_by:'popularity.desc', 'vote_count.gte':200 })),
    safe(api('/discover/movie', { with_genres:878, sort_by:'popularity.desc', 'vote_count.gte':100 })),
    safe(api('/discover/movie', { with_genres:27, sort_by:'popularity.desc', 'vote_count.gte':100 })),
    safe(api('/discover/movie', { with_genres:16, sort_by:'popularity.desc', 'vote_count.gte':100 })),
    safe(api('/discover/movie', { with_genres:99, sort_by:'popularity.desc', 'vote_count.gte':50 }))
  ]);
  if (my !== token) return;

  const cards = (res, type) => (res?.results || []).map(r => remember(toCard(r, type)));
  const trending = (trend?.results || [])
    .filter(r => r.media_type === 'movie' || r.media_type === 'tv')
    .map(r => remember(toCard(r, r.media_type)));

  const hero = trending.find(c => c.backdrop) || cards(topRated, 'movie')[0];
  if (!hero) {
    app.innerHTML = `<div class="min-h-screen grid place-items-center px-6 text-center">
      <div><p class="font-display text-3xl tracking-wide">Catálogo indisponível</p>
      <p class="text-white/40 text-sm mt-3">Não foi possível falar com o TMDB agora. Recarregue a página em instantes.</p></div></div>`;
    return;
  }

  app.innerHTML = `
    <section class="relative h-[92vh] min-h-[560px] w-full">
      <div class="absolute inset-0 overflow-hidden">
        ${hero.backdrop
          ? `<img src="${hero.backdrop}" alt="" class="w-full h-full object-cover scale-105">`
          : `<div class="w-full h-full bg-gradient-to-br from-ems-surface to-black"></div>`}
        <div class="absolute inset-0 bg-gradient-to-r from-ems-dark via-ems-dark/85 to-transparent"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-ems-dark via-ems-dark/10 to-ems-dark/70"></div>
      </div>
      <div class="relative h-full max-w-[1600px] mx-auto px-4 md:px-10 flex flex-col justify-end pb-20 md:pb-28">
        <div class="max-w-2xl fade-up">
          <span class="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase mb-4"><span class="w-8 h-px bg-ems-red"></span> Destaque Emsflix</span>
          <h1 class="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.88] tracking-wide drop-shadow-2xl">${escapeHTML(hero.title)}</h1>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-2 mt-5 text-[13px] text-white/70">
            ${hero.rating > 0 ? `<span class="flex items-center gap-1 text-emerald-400 font-bold">★ ${hero.rating.toFixed(1)}</span><span class="text-white/25">|</span>` : ''}
            <span>${hero.year}</span>
            <span class="px-1.5 py-0.5 border border-white/30 rounded text-[11px] leading-none">${hero.type === 'tv' ? 'Série' : 'Filme'}</span>
            ${hero.genres.length ? `<span class="text-white/25">•</span><span>${hero.genres.join(' · ')}</span>` : ''}
          </div>
          ${hero.overview ? `<p class="mt-5 text-[15px] leading-relaxed text-white/65 max-w-xl line-clamp-3">${escapeHTML(hero.overview)}</p>` : ''}
          <div class="mt-8 flex flex-wrap gap-3">
            <button data-play="${hero.key}" class="inline-flex items-center gap-2.5 rounded-lg bg-ems-red px-6 md:px-8 py-3 md:py-3.5 font-bold text-sm md:text-base shadow-xl shadow-ems-red/30 hover:bg-[#f6121d] hover:shadow-ems-red/50 active:scale-[.97] transition-all">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Assistir trailer
            </button>
            <a href="#/titulo/${hero.key}" class="inline-flex items-center gap-2.5 rounded-lg border border-white/30 bg-white/5 backdrop-blur px-6 md:px-8 py-3 md:py-3.5 font-semibold text-sm md:text-base hover:bg-white/15 hover:border-white/60 active:scale-[.97] transition-all">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-linecap="round"/></svg> Mais informações
            </a>
          </div>
          <p class="mt-8 text-[11px] tracking-[0.2em] text-white/25 font-display text-base">MILHARES DE TÍTULOS · DE 1895 AOS DIAS DE HOJE</p>
        </div>
      </div>
    </section>
    <div class="relative -mt-8 md:-mt-12 pb-6">
      ${carouselSection('Em Alta Agora', trending.slice(0, 18))}
      ${carouselSection('Lançamentos nos Cinemas', cards(nowPlaying, 'movie').slice(0, 18), '#/novidades')}
      ${carouselSection('Séries em Alta', cards(tvPop, 'tv').slice(0, 18), '#/series')}
      ${carouselSection('Mais Bem Avaliados', cards(topRated, 'movie').slice(0, 18))}
      ${carouselSection('Clássicos do Cinema', cards(classics, 'movie').slice(0, 18), '#/filmes?ordem=nota')}
      ${carouselSection('Ação e Aventura', cards(action, 'movie').slice(0, 16), '#/filmes?genero=28')}
      ${carouselSection('Comédia', cards(comedy, 'movie').slice(0, 16), '#/filmes?genero=35')}
      ${carouselSection('Drama', cards(drama, 'movie').slice(0, 16), '#/filmes?genero=18')}
      ${carouselSection('Ficção Científica', cards(scifi, 'movie').slice(0, 16), '#/filmes?genero=878')}
      ${carouselSection('Terror', cards(horror, 'movie').slice(0, 16), '#/filmes?genero=27')}
      ${carouselSection('Animação', cards(animation, 'movie').slice(0, 16), '#/filmes?genero=16')}
      ${carouselSection('Documentários', cards(docs, 'movie').slice(0, 16), '#/filmes?genero=99')}
    </div>`;
}

/* ==================================================================
   CATÁLOGO (discover paginado)
=================================================================== */
const SORT = {
  relevancia: { movie: 'popularity.desc',          tv: 'popularity.desc' },
  recentes:   { movie: 'primary_release_date.desc', tv: 'first_air_date.desc' },
  antigos:    { movie: 'primary_release_date.asc',  tv: 'first_air_date.asc' },
  nota:       { movie: 'vote_average.desc',         tv: 'vote_average.desc' },
  az:         { movie: 'original_title.asc',        tv: 'first_air_date.asc' }
};

const cat = {
  mode: 'discover', type: 'movie', page: 1, pages: 1, items: [], loading: false,
  genres: [], anoDe: '', anoAte: '', notaMin: 0, duracao: '', idioma: '', pais: '',
  ordem: 'relevancia', q: '', token: 0
};

function discoverParams(page){
  const p = { page, include_adult: 'false', sort_by: SORT[cat.ordem][cat.type] };
  if (cat.ordem === 'nota') p['vote_count.gte'] = 100;
  if (cat.genres.length) p.with_genres = cat.genres.join(',');
  const dateKey = cat.type === 'tv' ? 'first_air_date' : 'primary_release_date';
  if (cat.anoDe)  p[dateKey + '.gte'] = cat.anoDe + '-01-01';
  if (cat.anoAte) p[dateKey + '.lte'] = cat.anoAte + '-12-31';
  if (cat.notaMin > 0) p['vote_average.gte'] = cat.notaMin;
  if (cat.type === 'movie' && cat.duracao) {
    if (cat.duracao === 'curto') { p['with_runtime.lte'] = 90; }
    if (cat.duracao === 'medio') { p['with_runtime.gte'] = 90; p['with_runtime.lte'] = 150; }
    if (cat.duracao === 'longo') { p['with_runtime.gte'] = 150; }
  }
  if (cat.idioma) p.with_original_language = cat.idioma;
  if (cat.pais)   p.with_origin_country = cat.pais;
  return p;
}

function catalogShell({ title, subtitle }){
  const type = cat.type;
  const genreChecks = Object.entries(GENRES[type]).sort((a,b) => a[1].localeCompare(b[1],'pt-BR')).map(([id, name]) => `
    <label class="flex items-center gap-2.5 py-1.5 cursor-pointer group">
      <input type="checkbox" name="genero" value="${id}" ${cat.genres.includes(Number(id)) ? 'checked' : ''} class="w-4 h-4 rounded bg-ems-card border-white/20">
      <span class="text-[13px] text-white/55 group-hover:text-white transition">${escapeHTML(name)}</span>
    </label>`).join('');

  return `
  <div class="pt-24 md:pt-32 pb-10 max-w-[1600px] mx-auto px-4 md:px-10">
    <div class="fade-up">
      <span class="text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase">Catálogo Emsflix</span>
      <h1 class="font-display text-4xl md:text-6xl tracking-wide mt-2 leading-none">${escapeHTML(title)}</h1>
      <p class="text-white/35 text-sm mt-3">${subtitle}</p>
    </div>
    <div class="mt-8 grid grid-cols-1 lg:grid-cols-[268px_1fr] gap-8 lg:gap-10">
      <aside class="lg:sticky lg:top-28 lg:self-start lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto scrollbar-hide">
        <button id="filterToggle" class="lg:hidden w-full flex items-center justify-between rounded-xl border border-white/10 bg-ems-surface px-4 py-3 text-sm font-semibold mb-3">
          <span>Filtros avançados</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" stroke-linecap="round"/></svg>
        </button>
        <div id="filterPanel" class="hidden lg:block rounded-2xl border border-white/8 bg-ems-surface/70 backdrop-blur p-5 space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="font-display text-xl tracking-wide">Filtros</h3>
            <button id="clearFilters" class="text-[11px] font-semibold text-ems-red hover:text-white transition">LIMPAR</button>
          </div>
          <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-2">Gênero</h4>
            <div class="max-h-56 overflow-y-auto pr-1 scrollbar-hide">${genreChecks}</div></div>
          <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-3">Ano</h4>
            <div class="flex items-center gap-2">
              <input id="fAnoDe" type="number" min="1895" max="2030" placeholder="1895" value="${cat.anoDe}" class="w-full rounded-lg bg-ems-card border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
              <span class="text-white/25 text-sm">—</span>
              <input id="fAnoAte" type="number" min="1895" max="2030" placeholder="2026" value="${cat.anoAte}" class="w-full rounded-lg bg-ems-card border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
            </div></div>
          <div><div class="flex items-center justify-between mb-3"><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase">Nota mínima</h4><span id="fNotaVal" class="text-[12px] font-bold text-ems-red">${cat.notaMin.toFixed(1)}</span></div>
            <input id="fNota" type="range" min="0" max="10" step="0.5" value="${cat.notaMin}" class="w-full"></div>
          ${type === 'movie' ? `
          <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-3">Duração</h4>
            <select id="fDuracao" class="w-full rounded-lg bg-ems-card border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
              <option value="">Qualquer</option>
              <option value="curto" ${cat.duracao==='curto'?'selected':''}>Até 90 min</option>
              <option value="medio" ${cat.duracao==='medio'?'selected':''}>90 – 150 min</option>
              <option value="longo" ${cat.duracao==='longo'?'selected':''}>Mais de 150 min</option>
            </select></div>` : ''}
          <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-3">Idioma original</h4>
            <select id="fIdioma" class="w-full rounded-lg bg-ems-card border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
              <option value="">Todos</option>
              ${Object.entries(LANG_NAMES).map(([k,v]) => `<option value="${k}" ${cat.idioma===k?'selected':''}>${v}</option>`).join('')}
            </select></div>
          <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-3">País de origem</h4>
            <select id="fPais" class="w-full rounded-lg bg-ems-card border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
              <option value="">Todos</option>
              ${Object.entries(COUNTRY_NAMES).map(([k,v]) => `<option value="${k}" ${cat.pais===k?'selected':''}>${v}</option>`).join('')}
            </select></div>
        </div>
      </aside>
      <div>
        <div class="flex flex-wrap items-center justify-between gap-4 mb-5">
          <p id="catCountTop" class="text-sm text-white/40">Carregando…</p>
          <select id="fOrdem" class="rounded-lg bg-ems-surface border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
            <option value="relevancia" ${cat.ordem==='relevancia'?'selected':''}>Relevância</option>
            <option value="recentes" ${cat.ordem==='recentes'?'selected':''}>Mais recentes</option>
            <option value="antigos" ${cat.ordem==='antigos'?'selected':''}>Mais antigos</option>
            <option value="nota" ${cat.ordem==='nota'?'selected':''}>Melhor avaliados</option>
            <option value="az" ${cat.ordem==='az'?'selected':''}>A – Z</option>
          </select>
        </div>
        <div id="catGrid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-3 gap-y-6"></div>
        <div id="catMore" class="mt-10 text-center"></div>
      </div>
    </div>
  </div>`;
}

function readFilters(){
  const panel = $('#filterPanel'); if (!panel) return;
  cat.genres = $$('input[name="genero"]:checked', panel).map(i => Number(i.value));
  cat.anoDe = $('#fAnoDe')?.value || '';
  cat.anoAte = $('#fAnoAte')?.value || '';
  cat.notaMin = parseFloat($('#fNota')?.value || '0');
  cat.duracao = $('#fDuracao')?.value || '';
  cat.idioma = $('#fIdioma')?.value || '';
  cat.pais = $('#fPais')?.value || '';
  cat.ordem = $('#fOrdem')?.value || 'relevancia';
}

async function loadCatalogPage(page, replace){
  const grid = $('#catGrid'), more = $('#catMore');
  if (!grid || cat.loading) return;
  cat.loading = true;
  const my = cat.token;
  try {
    const data = cat.mode === 'search'
      ? await api('/search/multi', { query: cat.q, page })
      : await api('/discover/' + cat.type, discoverParams(page));
    if (my !== cat.token) return;

    const results = data?.results || [];
    const cards = results
      .filter(r => cat.mode === 'search' ? (r.media_type === 'movie' || r.media_type === 'tv') : true)
      .map(r => remember(toCard(r, cat.mode === 'search' ? r.media_type : cat.type)));

    cat.page = page;
    cat.pages = Math.min(data?.total_pages || 1, 500);

    if (replace) {
      cat.items = cards;
      grid.innerHTML = cards.length ? movieGrid(cards) : emptyState('Nenhum resultado', 'Tente ajustar os filtros ou buscar outro título.');
    } else {
      cat.items.push(...cards);
      grid.insertAdjacentHTML('beforeend', movieGrid(cards));
    }

    const count = $('#catCountTop');
    if (count) count.textContent = cat.mode === 'search'
      ? `${cat.items.length} resultado${cat.items.length === 1 ? '' : 's'}`
      : `${cat.items.length} título${cat.items.length === 1 ? '' : 's'} carregado${cat.items.length === 1 ? '' : 's'}`;

    if (more) {
      more.innerHTML = cards.length && cat.page < cat.pages && cat.page < 5
        ? `<button id="loadMore" class="rounded-lg border border-white/15 bg-white/5 px-8 py-3 text-sm font-semibold hover:bg-white/10 hover:border-white/30 active:scale-95 transition">Carregar mais</button>`
        : (cat.items.length
            ? `<p class="text-[11px] tracking-[0.2em] text-white/20 font-display text-sm">FIM DA LISTA</p>`
            : '');
      $('#loadMore')?.addEventListener('click', () => {
        more.innerHTML = `<span class="text-xs text-white/35">Carregando…</span>`;
        loadCatalogPage(cat.page + 1, false);
      });
    }
  } catch (e) {
    console.warn(e);
    if (my === cat.token && replace) {
      grid.innerHTML = emptyState('Não foi possível carregar', 'O TMDB não respondeu agora. Tente novamente em instantes.');
    }
  } finally {
    cat.loading = false;
  }
}

function bindCatalogEvents(){
  const panel = $('#filterPanel');
  $('#filterToggle')?.addEventListener('click', () => panel.classList.toggle('hidden'));
  $('#clearFilters')?.addEventListener('click', () => {
    $$('input[name="genero"]', panel).forEach(i => i.checked = false);
    if ($('#fAnoDe')) $('#fAnoDe').value = '';
    if ($('#fAnoAte')) $('#fAnoAte').value = '';
    if ($('#fNota')) $('#fNota').value = 0;
    if ($('#fNotaVal')) $('#fNotaVal').textContent = '0.0';
    if ($('#fDuracao')) $('#fDuracao').value = '';
    if ($('#fIdioma')) $('#fIdioma').value = '';
    if ($('#fPais')) $('#fPais').value = '';
    if ($('#fOrdem')) $('#fOrdem').value = 'relevancia';
    readFilters();
    cat.items = []; loadCatalogPage(1, true);
  });
  panel?.addEventListener('input', e => {
    if (e.target.id === 'fNota') $('#fNotaVal').textContent = parseFloat(e.target.value).toFixed(1);
    readFilters(); loadCatalogPage(1, true);
  });
  panel?.addEventListener('change', () => { readFilters(); loadCatalogPage(1, true); });
  $('#fOrdem')?.addEventListener('change', () => { readFilters(); loadCatalogPage(1, true); });
}

async function renderCatalog({ title, type = 'movie', genre = null, ordem = 'relevancia' }){
  await loadGenres();
  cat.token = ++token;
  Object.assign(cat, {
    mode: 'discover', type, page: 1, pages: 1, items: [],
    genres: genre ? [Number(genre)] : [], anoDe: '', anoAte: '', notaMin: 0,
    duracao: '', idioma: '', pais: '', ordem, q: ''
  });
  app.innerHTML = catalogShell({
    title,
    subtitle: type === 'tv' ? 'Todas as séries do catálogo TMDB.' : 'Todos os filmes do catálogo TMDB, com filtros por gênero, ano, nota e mais.'
  });
  bindCatalogEvents();
  loadCatalogPage(1, true);
}

async function renderSearch(q){
  await loadGenres();
  cat.token = ++token;
  Object.assign(cat, { mode: 'search', type: 'movie', page: 1, pages: 1, items: [], q, genres: [] });
  app.innerHTML = `
  <div class="pt-24 md:pt-32 pb-12 max-w-[1600px] mx-auto px-4 md:px-10">
    <div class="fade-up">
      <span class="text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase">Busca</span>
      <h1 class="font-display text-4xl md:text-6xl tracking-wide mt-2 leading-none">“${escapeHTML(q)}”</h1>
      <p id="catCountTop" class="text-white/35 text-sm mt-3">Buscando no catálogo completo…</p>
    </div>
    <div id="catGrid" class="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-3 gap-y-6"></div>
    <div id="catMore" class="mt-10 text-center"></div>
  </div>`;
  loadCatalogPage(1, true);
}
