/* ==================================================================
   DETALHE
=================================================================== */
function detailSkeleton(){
  return `
  <div class="fade-in">
    <div class="relative h-[52vh] min-h-[360px] w-full skeleton"></div>
    <div class="relative max-w-[1400px] mx-auto px-4 md:px-10 -mt-40 md:-mt-56">
      <div class="flex flex-col md:flex-row gap-7 md:gap-10">
        <div class="w-36 sm:w-44 md:w-60 shrink-0 mx-auto md:mx-0"><div class="aspect-[2/3] rounded-xl skeleton"></div></div>
        <div class="flex-1 md:pt-32 space-y-4">
          <div class="h-4 w-24 rounded skeleton"></div>
          <div class="h-12 w-2/3 rounded skeleton"></div>
          <div class="h-4 w-1/2 rounded skeleton"></div>
          <div class="h-10 w-56 rounded skeleton mt-6"></div>
        </div>
      </div>
    </div>
  </div>`;
}

function trailerFrom(videos){
  const list = (videos?.results || []).filter(v => v.site === 'YouTube');
  const pick = list.find(v => v.type === 'Trailer' && v.official)
            || list.find(v => v.type === 'Trailer')
            || list.find(v => v.type === 'Teaser')
            || list[0];
  return pick ? pick.key : null;
}

async function renderDetail(type, id){
  const my = ++token;
  app.innerHTML = detailSkeleton();
  await loadGenres();
  let d;
  try {
    d = await api(`/${type}/${id}`, { append_to_response: 'videos,credits,watch/providers,similar,reviews' });
  } catch (e) {
    if (my === token) render404();
    return;
  }
  if (my !== token) return;

  const date = type === 'tv' ? d.first_air_date : d.release_date;
  const card = remember({
    key: type + '-' + d.id, id: d.id, type,
    title: d.title || d.name || 'Sem título',
    year: yearOf(date), date: date || '',
    rating: Number(d.vote_average) || 0, votes: Number(d.vote_count) || 0,
    poster: d.poster_path ? IMG + '/w500' + d.poster_path : null,
    backdrop: d.backdrop_path ? IMG + '/w1280' + d.backdrop_path : null,
    genres: (d.genres || []).map(g => g.name),
    overview: d.overview || ''
  });
  const trailerKey = trailerFrom(d.videos);
  trailerMap.set(card.key, trailerKey);

  const providers = d['watch/providers']?.results?.[REGION] || null;
  const flatrate = providers?.flatrate || [];
  const rentbuy = [...(providers?.rent || []), ...(providers?.buy || [])]
    .filter((p, i, arr) => arr.findIndex(x => x.provider_id === p.provider_id) === i);
  const watchLink = providers?.link || `https://www.themoviedb.org/${type}/${d.id}/watch?locale=BR`;

  const creators = type === 'tv' ? (d.created_by || []).map(c => c.name) : [];
  const director = (d.credits?.crew || []).find(c => c.job === 'Director')?.name;
  const runtime = type === 'movie'
    ? (d.runtime ? `${d.runtime} min` : '—')
    : `${d.number_of_seasons || 1} temporada${(d.number_of_seasons || 1) > 1 ? 's' : ''}`;
  const country = (d.production_countries || []).map(c => c.name).slice(0, 2).join(', ') || '—';
  const language = LANG_NAMES[d.original_language] || (d.spoken_languages?.[0]?.name) || d.original_language || '—';
  const cast = (d.credits?.cast || []).slice(0, 10);
  const similar = (d.similar?.results || []).slice(0, 14)
    .map(r => remember(toCard(r, type))).filter(c => c.poster && temGratis(c.key));
  const reviews = (d.reviews?.results || []).slice(0, 3);
  const added = inList(card.key);

  app.innerHTML = `
  <div class="fade-in">
    <div class="relative h-[52vh] min-h-[360px] w-full">
      ${card.backdrop
        ? `<img src="${card.backdrop}" alt="" class="absolute inset-0 w-full h-full object-cover">`
        : `<div class="absolute inset-0 bg-gradient-to-br from-ems-surface to-black"></div>`}
      <div class="absolute inset-0 bg-gradient-to-t from-ems-dark via-ems-dark/75 to-ems-dark/40"></div>
      <div class="absolute inset-0 bg-gradient-to-r from-ems-dark/95 via-transparent to-transparent"></div>
    </div>

    <div class="relative max-w-[1400px] mx-auto px-4 md:px-10 -mt-40 md:-mt-56">
      <div class="flex flex-col md:flex-row gap-7 md:gap-10">
        <div class="w-36 sm:w-44 md:w-60 shrink-0 mx-auto md:mx-0">
          <div class="aspect-[2/3] rounded-xl overflow-hidden ring-1 ring-white/10 bg-ems-surface shadow-[0_30px_60px_-15px_rgba(0,0,0,.9)] relative">
            ${card.poster
              ? `<img src="${card.poster}" alt="${escapeHTML(card.title)}" class="absolute inset-0 w-full h-full object-cover">`
              : `<div class="absolute inset-0 poster-fallback"><span>${escapeHTML(initials(card.title))}</span></div>`}
          </div>
        </div>

        <div class="flex-1 md:pt-28 lg:pt-36">
          <div class="flex flex-wrap items-center gap-2 mb-3">
            <span class="rounded-md bg-ems-red/15 text-ems-red text-[10px] font-bold tracking-[0.15em] px-2.5 py-1 uppercase">${type === 'tv' ? 'Série' : 'Filme'}</span>
            ${card.genres.map(g => `<span class="rounded-md bg-white/8 text-white/60 text-[10px] font-semibold tracking-wide px-2.5 py-1">${escapeHTML(g)}</span>`).join('')}
          </div>
          <h1 class="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[0.9] tracking-wide">${escapeHTML(card.title)}</h1>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-2 mt-4 text-[13px] text-white/60">
            <span>${card.year}</span><span class="text-white/20">•</span><span>${runtime}</span>
            <span class="text-white/20">•</span><span>${escapeHTML(country)}</span>
            <span class="text-white/20">•</span><span>${escapeHTML(language)}</span>
          </div>
          <div class="flex items-center gap-4 mt-5">
            ${card.rating > 0 ? `
            <div class="flex items-baseline gap-1.5"><span class="text-3xl font-extrabold text-emerald-400">★ ${card.rating.toFixed(1)}</span><span class="text-white/30 text-xs">/10</span></div>
            <div class="h-8 w-px bg-white/10"></div>` : ''}
            <p class="text-white/40 text-xs leading-tight"><span class="block font-bold text-white/70">${fmtVotos(card.votes)} avaliações</span>no TMDB</p>
          </div>
          <div class="flex flex-wrap gap-3 mt-7">
            <button data-free="${card.key}" class="inline-flex items-center gap-2.5 rounded-lg bg-ems-red px-6 py-3 font-bold text-sm shadow-xl shadow-ems-red/25 hover:bg-[#f6121d] active:scale-[.97] transition-all">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Assistir grátis
            </button>
            <button data-play="${card.key}" class="inline-flex items-center gap-2.5 rounded-lg border border-white/25 bg-white/5 px-5 py-3 font-semibold text-sm hover:bg-white/12 hover:border-white/50 active:scale-[.97] transition-all">
              ${trailerKey ? 'Ver trailer' : 'Trailer'}
            </button>
            <a href="${watchLink}" target="_blank" rel="noopener"
               class="inline-flex items-center gap-2.5 rounded-lg border border-white/25 bg-white/5 px-5 py-3 font-semibold text-sm hover:bg-white/12 hover:border-white/50 active:scale-[.97] transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round"/></svg> Onde assistir
            </a>
            <button data-add="${card.key}" class="inline-flex items-center gap-2.5 rounded-lg border px-5 py-3 font-semibold text-sm active:scale-[.97] transition-all ${added ? 'bg-ems-red border-ems-red text-white' : 'border-white/25 bg-white/5 hover:bg-white/12'}">
              <span class="font-bold">${added ? '✓' : '+'}</span> ${added ? 'Na Minha Lista' : 'Minha Lista'}
            </button>
          </div>
        </div>
      </div>

      <div class="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">
        <div>
          <h2 class="font-display text-2xl md:text-3xl tracking-wide mb-4">Sinopse</h2>
          <p class="text-white/65 leading-relaxed text-[15px] max-w-3xl">${escapeHTML(card.overview || 'Sinopse ainda não disponível em português.')}</p>

          ${cast.length ? `
          <h2 class="font-display text-2xl md:text-3xl tracking-wide mt-12 mb-5">Elenco principal</h2>
          <div class="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide pb-2">
            ${cast.map(p => `
              <div class="flex flex-col items-center gap-2.5 w-24 shrink-0 group">
                <div class="relative w-20 h-20 rounded-full overflow-hidden ring-2 ring-white/10 group-hover:ring-ems-red transition duration-300 bg-ems-surface grid place-items-center">
                  ${p.profile_path
                    ? `<img src="${IMG}/w185${p.profile_path}" alt="${escapeHTML(p.name)}" loading="lazy" class="w-full h-full object-cover">`
                    : `<span class="text-white/35 text-sm font-bold">${escapeHTML(initials(p.name))}</span>`}
                </div>
                <div class="text-center">
                  <p class="text-[11px] text-white/70 leading-tight">${escapeHTML(p.name)}</p>
                  <p class="text-[10px] text-white/30 leading-tight mt-0.5 line-clamp-1">${escapeHTML(p.character || '')}</p>
                </div>
              </div>`).join('')}
          </div>` : ''}

          <div class="mt-12">
            <h2 class="font-display text-2xl md:text-3xl tracking-wide mb-4">Onde assistir no Brasil</h2>
            <div class="rounded-2xl border border-white/10 bg-ems-surface/60 p-5">
              ${(flatrate.length || rentbuy.length) ? `
                ${flatrate.length ? `<p class="text-[11px] uppercase tracking-[0.16em] text-white/35 mb-3">Incluído na assinatura</p>
                <div class="flex flex-wrap gap-3 mb-5">${flatrate.map(p => `
                  <a href="${watchLink}" target="_blank" rel="noopener" title="${escapeHTML(p.provider_name)}" class="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/40 px-3 py-2 hover:border-ems-red/60 transition">
                    <img src="${IMG}/w92${p.logo_path}" alt="${escapeHTML(p.provider_name)}" class="w-7 h-7 rounded-md object-cover">
                    <span class="text-[12px] text-white/70 group-hover:text-white">${escapeHTML(p.provider_name)}</span>
                  </a>`).join('')}</div>` : ''}
                ${rentbuy.length ? `<p class="text-[11px] uppercase tracking-[0.16em] text-white/35 mb-3">Alugar ou comprar</p>
                <div class="flex flex-wrap gap-3">${rentbuy.map(p => `
                  <a href="${watchLink}" target="_blank" rel="noopener" title="${escapeHTML(p.provider_name)}" class="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/40 px-3 py-2 hover:border-ems-red/60 transition">
                    <img src="${IMG}/w92${p.logo_path}" alt="${escapeHTML(p.provider_name)}" class="w-7 h-7 rounded-md object-cover">
                    <span class="text-[12px] text-white/70 group-hover:text-white">${escapeHTML(p.provider_name)}</span>
                  </a>`).join('')}</div>` : ''}
                <p class="text-[11px] text-white/30 mt-5">Disponibilidade fornecida pelo JustWatch via TMDB. Os links abrem a página oficial do título no serviço.</p>
              ` : `
                <p class="text-sm text-white/45">Nenhum serviço de streaming listado para este título no Brasil no momento.</p>
                <a href="${watchLink}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 text-[12px] font-semibold text-ems-red hover:text-white transition mt-3">Verificar no TMDB
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>`}
            </div>
          </div>
        </div>

        <aside class="rounded-2xl border border-white/8 bg-ems-surface/60 p-5 h-fit lg:sticky lg:top-28">
          <h3 class="font-display text-xl tracking-wide mb-4">Ficha técnica</h3>
          <dl class="space-y-3.5 text-[13px]">
            ${(type === 'tv' ? creators : [director]).filter(Boolean).length ? `<div><dt class="text-white/35 text-[11px] uppercase tracking-wider mb-0.5">${type === 'tv' ? 'Criação' : 'Direção'}</dt><dd class="text-white/85 font-medium">${escapeHTML((type === 'tv' ? creators : [director]).filter(Boolean).join(', '))}</dd></div>` : ''}
            <div><dt class="text-white/35 text-[11px] uppercase tracking-wider mb-0.5">Estreia</dt><dd class="text-white/85 font-medium">${card.date ? card.date.split('-').reverse().join('/') : '—'}</dd></div>
            <div><dt class="text-white/35 text-[11px] uppercase tracking-wider mb-0.5">${type === 'tv' ? 'Temporadas' : 'Duração'}</dt><dd class="text-white/85 font-medium">${runtime}</dd></div>
            <div><dt class="text-white/35 text-[11px] uppercase tracking-wider mb-0.5">País</dt><dd class="text-white/85 font-medium">${escapeHTML(country)}</dd></div>
            <div><dt class="text-white/35 text-[11px] uppercase tracking-wider mb-0.5">Idioma</dt><dd class="text-white/85 font-medium">${escapeHTML(language)}</dd></div>
            <div><dt class="text-white/35 text-[11px] uppercase tracking-wider mb-0.5">Gêneros</dt><dd class="text-white/85 font-medium">${escapeHTML(card.genres.join(', ') || '—')}</dd></div>
            ${d.status ? `<div><dt class="text-white/35 text-[11px] uppercase tracking-wider mb-0.5">Situação</dt><dd class="text-white/85 font-medium">${escapeHTML(d.status)}</dd></div>` : ''}
          </dl>
        </aside>
      </div>

      ${reviews.length ? `
      <h2 class="font-display text-2xl md:text-3xl tracking-wide mt-16 mb-5">Avaliações do público</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${reviews.map(r => `
          <div class="rounded-2xl border border-white/8 bg-ems-surface/60 p-5 hover:border-white/15 transition">
            <div class="flex items-center gap-3 mb-3">
              <span class="w-9 h-9 rounded-full bg-gradient-to-br from-ems-red to-ems-redDark grid place-items-center text-xs font-bold">${escapeHTML(initials(r.author))}</span>
              <div class="min-w-0">
                <p class="text-[13px] font-semibold truncate">${escapeHTML(r.author_details?.name || r.author || 'Anônimo')}</p>
                <p class="text-[11px] text-amber-300">${r.author_details?.rating ? '★ ' + r.author_details.rating + '/10' : 'Sem nota'}</p>
              </div>
            </div>
            <p class="text-[13px] text-white/55 leading-relaxed">${escapeHTML((r.content || '').slice(0, 420))}${(r.content || '').length > 420 ? '…' : ''}</p>
          </div>`).join('')}
      </div>` : ''}
    </div>

    <div class="mt-8">
      ${carouselSection('Títulos semelhantes', similar, '#/filmes')}
    </div>
  </div>`;
}
