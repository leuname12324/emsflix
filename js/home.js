/* ==================================================================
   HOME — só filmes que tocam aqui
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

function shelfRow(titulo, filmes, href = '#/filmes'){
  if (!filmes || !filmes.length) return '';
  return `
  <section class="relative py-4 md:py-5">
    <div class="max-w-[1600px] mx-auto px-4 md:px-10 flex items-end justify-between mb-3">
      <h2 class="font-display text-2xl md:text-[32px] tracking-wide leading-none">${titulo}</h2>
      <a href="${href}" class="text-[11px] font-semibold tracking-wide text-white/35 hover:text-ems-red transition whitespace-nowrap">VER TUDO →</a>
    </div>
    <div class="relative carousel-wrap group/c">
      <div class="edge-fade-l"></div><div class="edge-fade-r"></div>
      <button data-dir="-1" aria-label="Anterior" class="carousel-arrow absolute left-3 top-[38%] z-20 w-10 h-10 rounded-full bg-black/75 backdrop-blur border border-white/15 grid place-items-center hover:bg-ems-red hover:border-ems-red transition">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="carousel flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-4 md:px-10 pb-4">
        ${filmes.map(c => cardGratis(c)).join('')}
      </div>
      <button data-dir="1" aria-label="Próximo" class="carousel-arrow absolute right-3 top-[38%] z-20 w-10 h-10 rounded-full bg-black/75 backdrop-blur border border-white/15 grid place-items-center hover:bg-ems-red hover:border-ems-red transition">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>
  </section>`;
}

async function renderHome(){
  const my = ++token;
  app.innerHTML = homeSkeleton();
  await Promise.all([loadFreeMap(), loadGenres()]);
  if (my !== token) return;

  const todos = shelfItens().filter(c => !c.hidden);
  const comPoster = todos.filter(c => c.poster);
  const pool = comPoster.length ? comPoster : todos;
  const nota = (a, b) => (b.rating || 0) - (a.rating || 0);
  const hero = [...pool].sort(nota)[0];
  if (!hero) {
    app.innerHTML = `<div class="min-h-screen grid place-items-center px-6 text-center">
      <div><p class="font-display text-3xl tracking-wide">Estante vazia</p>
      <p class="text-white/40 text-sm mt-3">Nenhum filme completo liberado agora.</p></div></div>`;
    return;
  }
  const dublados = todos.filter(c => c.dub).sort(nota);
  const porGenero = id => todos.filter(c => c.genres.includes(id)).sort(nota);
  const recentes = [...todos].sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
  const classicos = todos.filter(c => Number(c.year) && Number(c.year) <= 1985).sort(nota);
  const fundo = hero.poster ? hero.poster.replace('/w342', '/w780') : null;
  const generosHero = hero.genres.map(g => GENRES.movie[g]).filter(Boolean).slice(0, 3);
  remember(hero);

  app.innerHTML = `
    <section class="relative h-[92vh] min-h-[560px] w-full">
      <div class="absolute inset-0 overflow-hidden">
        ${fundo
          ? `<img src="${fundo}" alt="" class="w-full h-full object-cover scale-110 blur-[2px] opacity-70">`
          : `<div class="w-full h-full bg-gradient-to-br from-ems-surface to-black"></div>`}
        <div class="absolute inset-0 bg-gradient-to-r from-ems-dark via-ems-dark/85 to-transparent"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-ems-dark via-ems-dark/10 to-ems-dark/70"></div>
      </div>
      <div class="relative h-full max-w-[1600px] mx-auto px-4 md:px-10 flex flex-col justify-end pb-20 md:pb-28">
        <div class="max-w-2xl fade-up">
          <span class="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase mb-4"><span class="w-8 h-px bg-ems-red"></span> Destaque · filme completo</span>
          <h1 class="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.88] tracking-wide drop-shadow-2xl">${escapeHTML(hero.title)}</h1>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-2 mt-5 text-[13px] text-white/70">
            ${hero.rating > 0 ? `<span class="flex items-center gap-1 text-emerald-400 font-bold">★ ${hero.rating.toFixed(1)}</span><span class="text-white/25">|</span>` : ''}
            <span>${hero.year}</span>
            <span class="px-1.5 py-0.5 border border-white/30 rounded text-[11px] leading-none">Filme</span>
            ${generosHero.length ? `<span class="text-white/25">•</span><span>${generosHero.join(' · ')}</span>` : ''}
            ${hero.dub ? `<span class="text-ems-red font-bold">DUBLADO</span>` : ''}
          </div>
          <div class="mt-8 flex flex-wrap gap-3">
            <button data-free="${hero.key}" class="inline-flex items-center gap-2.5 rounded-lg bg-ems-red px-6 md:px-8 py-3 md:py-3.5 font-bold text-sm md:text-base shadow-xl shadow-ems-red/30 hover:bg-[#f6121d] active:scale-[.97] transition-all">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Assistir agora
            </button>
            <a href="#/titulo/${hero.key}" class="inline-flex items-center gap-2.5 rounded-lg border border-white/30 bg-white/5 backdrop-blur px-6 md:px-8 py-3 md:py-3.5 font-semibold text-sm md:text-base hover:bg-white/15 active:scale-[.97] transition-all">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-linecap="round"/></svg> Mais informações
            </a>
          </div>
          <p class="mt-8 text-[11px] tracking-[0.2em] text-white/25 font-display text-base">${todos.length} FILMES COMPLETOS · ${todos.filter(c => c.dub).length} DUBLADOS</p>
        </div>
      </div>
    </section>
    <div class="relative -mt-8 md:-mt-12 pb-6">
      ${shelfRow('Dublados em Português', dublados.slice(0, 20), '#/filmes')}
      ${shelfRow('Mais Bem Avaliados', [...todos].sort(nota).slice(0, 20), '#/filmes')}
      ${shelfRow('Lançamentos', recentes.slice(0, 20), '#/filmes?ordem=recentes')}
      ${shelfRow('Terror', porGenero(27).slice(0, 18), '#/filmes?genero=27')}
      ${shelfRow('Ação', porGenero(28).slice(0, 18), '#/filmes?genero=28')}
      ${shelfRow('Comédia', porGenero(35).slice(0, 18), '#/filmes?genero=35')}
      ${shelfRow('Drama', porGenero(18).slice(0, 18), '#/filmes?genero=18')}
      ${shelfRow('Ficção Científica', porGenero(878).slice(0, 18), '#/filmes?genero=878')}
      ${shelfRow('Clássicos', classicos.slice(0, 18), '#/filmes?ate=1985')}
      ${shelfRow('Documentários', porGenero(99).slice(0, 18), '#/filmes?genero=99')}
    </div>`;
}

/* ==================================================================
   CATÁLOGO (estante)
=================================================================== */
async function renderCatalog({ title, type = 'movie', genre = null, ordem = 'relevancia', de = '', ate = '' }){
  const ordens = { relevancia: 'avaliacao', recentes: 'recentes', antigos: 'antigos', nota: 'avaliacao', az: 'az' };
  return renderEstante({ titulo: title, genero: genre, de, ate, ordem: ordens[ordem] || 'avaliacao' });
}

async function renderSearch(q){
  const my = ++token;
  await heapqFree();
  if (my !== token) return;
  const itens = shelfBuscar(q);
  const lista = itens.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  app.innerHTML = `
  <div class="pt-24 md:pt-32 pb-12 max-w-[1600px] mx-auto px-4 md:px-10">
    <div class="fade-up">
      <span class="text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase">Busca</span>
      <h1 class="font-display text-4xl md:text-6xl tracking-wide mt-2 leading-none">“${escapeHTML(q)}”</h1>
      <p class="text-white/35 text-sm mt-3">${lista.length} filme${lista.length === 1 ? '' : 's'} na estante</p>
    </div>
    <div class="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-3 gap-y-6">
      ${lista.length ? lista.map(c => cardGratis(c, true)).join('')
        : `<p class="col-span-full py-20 text-center text-white/35 text-sm">Nenhum filme com esse nome. Veja o <a href="#/filmes" class="text-ems-red hover:underline">catálogo completo</a>.</p>`}
    </div>
  </div>`;
}

/* carrega a estante e a deixa pronta para busca */
async function heapqFree(){
  await loadFreeMap();
  if (!EST.tudo.length) EST.tudo = shelfItens();
}
