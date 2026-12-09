/* ==================================================================
   ESTANTE REPRODUZÍVEL (todos os filmes do site tocam no YouTube)
=================================================================== */
const EST = { tudo: [], visivel: [], lista: [], vistos: 0, genero: 0, de: '', ate: '', nota: 0, dub: false, ordem: 'avaliacao' };
const EST_PASSO = 60;

/* Lista única de filmes da estante, com gêneros já resolvidos */
function shelfItens(){
  const out = [];
  for (const [key, info] of Object.entries(window.EMS_FREE || {})) {
    const id = Number(key.split('-')[1]);
    if (!id) continue;
    out.push({
      key, id, type: 'movie',
      title: info.t || 'Filme',
      altTitle: info.ot || '',
      year: info.y || '—',
      rating: Number(info.r) || 0,
      poster: info.p ? IMG + '/w342' + info.p : null,
      canal: info.c || 'YouTube',
      dub: !!info.d,
      hidden: !!info.o,
      genres: String(info.g || '').split(',').filter(Boolean).map(Number)
    });
  }
  return out;
}

function estantePainel(){
  const cont = {};
  for (const c of EST.visivel) for (const g of c.genres) cont[g] = (cont[g] || 0) + 1;
  const generos = Object.entries(GENRES.movie)
    .filter(([id]) => cont[id])
    .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
    .map(([id, nome]) => `
      <label class="flex items-center gap-2.5 py-1 cursor-pointer group">
        <input type="checkbox" data-gen="${id}" ${Number(EST.genero) === Number(id) ? 'checked' : ''} class="w-4 h-4 rounded bg-ems-card border-white/20">
        <span class="text-[13px] text-white/55 group-hover:text-white transition">${escapeHTML(nome)}</span>
        <span class="ml-auto text-[11px] text-white/25">${cont[id]}</span>
      </label>`).join('');

  const decadas = [1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
  const chip = d => `<button data-dec="${d}" class="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/60 hover:border-ems-red/60 hover:text-white transition">${d}s</button>`;

  return `
    <div class="flex items-center justify-between">
      <h3 class="font-display text-xl tracking-wide">Filtros</h3>
      <button id="estClear" class="text-[11px] font-semibold text-ems-red hover:text-white transition">LIMPAR</button>
    </div>
    <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-2">Gênero</h4>
      <div class="max-h-64 overflow-y-auto pr-1 scrollbar-hide">${generos}</div></div>
    <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-2">Década</h4>
      <div class="flex flex-wrap gap-1.5">${decadas.map(chip).join('')}</div></div>
    <div><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase mb-2">Ano de lançamento</h4>
      <div class="flex items-center gap-2">
        <input id="estDe" type="number" min="1895" max="2030" placeholder="1895" value="${EST.de}" class="w-full rounded-lg bg-ems-card border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
        <span class="text-white/25 text-sm">—</span>
        <input id="estAte" type="number" min="1895" max="2030" placeholder="2026" value="${EST.ate}" class="w-full rounded-lg bg-ems-card border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
      </div></div>
    <label class="flex items-center gap-2.5 cursor-pointer">
      <input id="estDub" type="checkbox" ${EST.dub ? 'checked' : ''} class="w-4 h-4 rounded bg-ems-card border-white/20">
      <span class="text-[13px] text-white/60">Só dublados em português</span>
    </label>
    <div><div class="flex items-center justify-between mb-2"><h4 class="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase">Nota mínima</h4><span id="estNotaVal" class="text-[12px] font-bold text-ems-red">${EST.nota.toFixed(1)}</span></div>
      <input id="estNota" type="range" min="0" max="10" step="0.5" value="${EST.nota}" class="w-full"></div>`;
}

function estanteFiltrar(){
  const g = Number(EST.genero) || 0;
  const de = Number(EST.de) || 0, ate = Number(EST.ate) || 0;
  let l = EST.visivel.filter(c => {
    if (g && !c.genres.includes(g)) return false;
    const a = Number(c.year) || 0;
    if (de && a < de) return false;
    if (ate && a > ate) return false;
    if (EST.nota > 0 && c.rating < EST.nota) return false;
    if (EST.dub && !c.dub) return false;
    return true;
  });
  const ordem = EST.ordem;
  l.sort((a, b) => {
    if (ordem === 'recentes') return (Number(b.year) || 0) - (Number(a.year) || 0);
    if (ordem === 'antigos') return (Number(a.year) || 9999) - (Number(b.year) || 9999);
    if (ordem === 'az') return a.title.localeCompare(b.title, 'pt-BR');
    return (b.rating || 0) - (a.rating || 0);
  });
  EST.lista = l;
  EST.vistos = 0;
  pintarEstante(true);
}

function pintarEstante(reset){
  const grid = $('#estGrid');
  if (!grid) return;
  if (reset) grid.innerHTML = '';
  const lote = EST.lista.slice(EST.vistos, EST.vistos + EST_PASSO);
  EST.vistos += lote.length;
  if (!EST.lista.length) {
    grid.innerHTML = `<p class="col-span-full py-20 text-center text-white/35 text-sm">Nenhum filme com esses filtros. Tente outra combinação.</p>`;
  } else {
    grid.insertAdjacentHTML('beforeend', lote.map(c => cardGratis(c, true)).join(''));
  }
  const mais = $('#estMore'), conta = $('#estCount');
  if (mais) mais.classList.toggle('hidden', EST.vistos >= EST.lista.length);
  if (conta) conta.textContent = EST.lista.length
    ? `Mostrando ${EST.vistos} de ${EST.lista.length} filme${EST.lista.length === 1 ? '' : 's'}`
    : 'Nenhum filme';
}

async function renderEstante({ titulo = 'Filmes', genero = null, de = '', ate = '', ordem = 'avaliacao' } = {}){
  const my = ++token;
  app.innerHTML = `<div class="pt-32 grid place-items-center"><p class="text-white/35 text-sm">Carregando filmes…</p></div>`;
  await Promise.all([loadFreeMap(), loadGenres()]);
  if (my !== token) return;

  EST.tudo = shelfItens();
  EST.visivel = EST.tudo.filter(c => !c.hidden);
  Object.assign(EST, { genero: genero ? Number(genero) : 0, de: de || '', ate: ate || '', nota: 0, dub: false, ordem });

  app.innerHTML = `
  <div class="pt-24 md:pt-32 pb-10 max-w-[1600px] mx-auto px-4 md:px-10">
    <div class="fade-up">
      <span class="text-[11px] font-bold tracking-[0.28em] text-ems-red uppercase">Catálogo Emsflix</span>
      <h1 class="font-display text-4xl md:text-6xl tracking-wide mt-2 leading-none">${escapeHTML(titulo)}</h1>
      <p class="text-white/40 text-sm mt-3 max-w-2xl">Todos os filmes abaixo tocam completos aqui, no player do YouTube. Filtre por gênero, década ou ano de lançamento.</p>
      <p class="text-[11px] text-white/25 mt-2">${EST.visivel.length} filme${EST.visivel.length === 1 ? '' : 's'} · ${EST.visivel.filter(c => c.dub).length} dublado${EST.visivel.filter(c => c.dub).length === 1 ? '' : 's'} em português</p>
    </div>
    <div class="mt-8 grid grid-cols-1 lg:grid-cols-[268px_1fr] gap-8 lg:gap-10">
      <aside class="lg:sticky lg:top-28 lg:self-start lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto scrollbar-hide">
        <button id="estToggle" class="lg:hidden w-full flex items-center justify-between rounded-xl border border-white/10 bg-ems-surface px-4 py-3 text-sm font-semibold mb-3">
          <span>Filtros</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" stroke-linecap="round"/></svg>
        </button>
        <div id="estFiltros" class="hidden lg:block rounded-2xl border border-white/8 bg-ems-surface/70 backdrop-blur p-5 space-y-6">
          ${estantePainel()}
        </div>
      </aside>
      <div>
        <div class="flex flex-wrap items-center justify-between gap-4 mb-5">
          <p id="estCount" class="text-sm text-white/40"></p>
          <select id="estOrdem" class="rounded-lg bg-ems-surface border border-white/10 text-sm px-3 py-2 focus:border-ems-red focus:outline-none">
            <option value="avaliacao" ${EST.ordem === 'avaliacao' ? 'selected' : ''}>Melhor avaliados</option>
            <option value="recentes" ${EST.ordem === 'recentes' ? 'selected' : ''}>Mais recentes</option>
            <option value="antigos" ${EST.ordem === 'antigos' ? 'selected' : ''}>Mais antigos</option>
            <option value="az" ${EST.ordem === 'az' ? 'selected' : ''}>A – Z</option>
          </select>
        </div>
        <div id="estGrid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-3 gap-y-6"></div>
        <div class="mt-10 text-center">
          <button id="estMore" data-est-mais class="hidden rounded-lg border border-white/15 bg-white/5 px-8 py-3 text-sm font-semibold hover:bg-white/10 active:scale-95 transition">Mostrar mais filmes</button>
        </div>
      </div>
    </div>
  </div>`;

  const panel = $('#estFiltros');
  $('#estToggle')?.addEventListener('click', () => panel.classList.toggle('hidden'));

  const lerFiltros = () => {
    const marcado = $('input[data-gen]:checked', panel);
    EST.genero = marcado ? Number(marcado.dataset.gen) : 0;
    EST.de = $('#estDe')?.value || '';
    EST.ate = $('#estAte')?.value || '';
    EST.dub = !!$('#estDub')?.checked;
    EST.nota = parseFloat($('#estNota')?.value || '0') || 0;
    EST.ordem = $('#estOrdem')?.value || 'avaliacao';
    const val = $('#estNotaVal');
    if (val) val.textContent = EST.nota.toFixed(1);
  };

  panel?.addEventListener('click', e => {
    const botao = e.target.closest('[data-dec]');
    if (!botao) return;
    const d = Number(botao.dataset.dec);
    EST.de = String(d); EST.ate = String(d + 9);
    const de = $('#estDe'), ate = $('#estAte');
    if (de) de.value = EST.de;
    if (ate) ate.value = EST.ate;
    lerFiltros();
    estanteFiltrar();
  });
  panel?.addEventListener('change', e => {
    if (e.target.matches('input[data-gen]')) {
      // um gênero por vez: desmarca os outros
      $$('input[data-gen]', panel).forEach(i => { if (i !== e.target) i.checked = false; });
    }
    lerFiltros();
    estanteFiltrar();
  });
  panel?.addEventListener('input', e => {
    if (e.target.id === 'estNota' || e.target.id === 'estDe' || e.target.id === 'estAte') {
      lerFiltros();
      estanteFiltrar();
    }
  });
  $('#estClear')?.addEventListener('click', () => {
    $$('input[data-gen]', panel).forEach(i => (i.checked = false));
    ['estDe', 'estAte'].forEach(id => { const el = $('#' + id); if (el) el.value = ''; });
    const dub = $('#estDub'); if (dub) dub.checked = false;
    const nota = $('#estNota'); if (nota) nota.value = 0;
    const val = $('#estNotaVal'); if (val) val.textContent = '0.0';
    EST.de = ''; EST.ate = ''; EST.dub = false; EST.nota = 0; EST.genero = 0;
    estanteFiltrar();
  });
  $('#estOrdem')?.addEventListener('change', () => { lerFiltros(); estanteFiltrar(); });
  $('#estMore')?.addEventListener('click', () => pintarEstante(false));

  estanteFiltrar();
}

function shelfBuscar(q){
  const alvo = String(q || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  if (!alvo) return [];
  const termos = alvo.split(/\s+/);
  const fonte = EST.tudo.length ? EST.tudo : shelfItens();
  return fonte.filter(c => {
    const t = (c.title + ' ' + (c.altTitle || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return termos.every(p => t.includes(p));
  });
}
