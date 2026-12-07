/* ==================================================================
   CONFIGURAÇÃO TMDB
=================================================================== */
const TMDB_KEY = '08287678dc08277496ea21a083e27c32';
const API      = 'https://api.themoviedb.org/3';
const IMG      = 'https://image.tmdb.org/t/p';
const LANG     = 'pt-BR';
const REGION   = 'BR';
const LIST_KEY = 'emsflix:list';

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const app = $('#app');

const escapeHTML = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtVotos = n => !n ? '—' : (n >= 1000 ? Math.round(n/1000) + 'K' : String(n));
const yearOf = s => (s || '').slice(0,4) || '—';
const initials = s => String(s||'?').trim().slice(0,2).toUpperCase();

const LANG_NAMES = { pt:'Português', en:'Inglês', es:'Espanhol', fr:'Francês', it:'Italiano', de:'Alemão',
  ja:'Japonês', ko:'Coreano', zh:'Chinês', hi:'Hindi', ru:'Russo', ar:'Árabe', sv:'Sueco', da:'Dinamarquês' };
const COUNTRY_NAMES = { BR:'Brasil', US:'EUA', GB:'Reino Unido', FR:'França', IT:'Itália', ES:'Espanha',
  DE:'Alemanha', JP:'Japão', KR:'Coreia do Sul', IN:'Índia', MX:'México', AR:'Argentina', CA:'Canadá', AU:'Austrália' };

/* ==================================================================
   CLIENTE TMDB (com cache em memória)
=================================================================== */
const cache = new Map();
async function api(path, params = {}){
  const url = new URL(API + path);
  url.searchParams.set('api_key', TMDB_KEY);
  url.searchParams.set('language', LANG);
  for (const [k,v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const href = url.toString();
  if (cache.has(href)) return cache.get(href);
  const res = await fetch(href, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error('TMDB ' + res.status);
  const json = await res.json();
  cache.set(href, json);
  return json;
}

const GENRES = { movie: {}, tv: {} };
async function loadGenres(){
  if (Object.keys(GENRES.movie).length) return;
  try {
    const [m, t] = await Promise.all([api('/genre/movie/list'), api('/genre/tv/list')]);
    (m.genres || []).forEach(g => GENRES.movie[g.id] = g.name);
    (t.genres || []).forEach(g => GENRES.tv[g.id] = g.name);
  } catch (e) { console.warn('Gêneros:', e); }
}
const genreName = (type, id) => GENRES[type]?.[id] || '';

/* ==================================================================
   MODELO / ESTADO
=================================================================== */
let token = 0;                 // invalida renders antigos
const registry = new Map();    // key -> card completo
const trailerMap = new Map();  // key -> trailer do YouTube (ou null)

function toCard(item, type){
  const date = (type === 'tv' ? item.first_air_date : item.release_date) || '';
  return {
    key: type + '-' + item.id,
    id: item.id,
    type,
    title: item.title || item.name || item.original_title || item.original_name || 'Sem título',
    year: yearOf(date),
    date,
    rating: Number(item.vote_average) || 0,
    votes: Number(item.vote_count) || 0,
    poster: item.poster_path ? IMG + '/w500' + item.poster_path : null,
    backdrop: item.backdrop_path ? IMG + '/w1280' + item.backdrop_path : null,
    genres: (item.genre_ids || []).map(id => genreName(type, id)).filter(Boolean),
    overview: item.overview || ''
  };
}
const remember = card => { registry.set(card.key, card); return card; };

let myList = (() => {
  try { const v = JSON.parse(localStorage.getItem(LIST_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch { return []; }
})();
const saveList = () => localStorage.setItem(LIST_KEY, JSON.stringify(myList));
const inList = key => myList.some(x => x.key === key);

function toggleList(key){
  const card = registry.get(key) || myList.find(x => x.key === key);
  if (!card) return;
  if (inList(key)) {
    myList = myList.filter(x => x.key !== key);
    toast(`"${card.title}" saiu da Minha Lista`);
  } else {
    myList.push(card);
    toast(`"${card.title}" adicionado à Minha Lista`);
  }
  saveList();
  syncListButtons(key);
  if (location.hash.startsWith('#/minha-lista') || location.hash.startsWith('#/perfil')) route();
}
function syncListButtons(key){
  const on = inList(key);
  $$(`[data-add="${key}"]`).forEach(b => {
    b.innerHTML = on ? '✓' : '+';
    b.classList.toggle('bg-ems-red', on);
    b.classList.toggle('border-ems-red', on);
  });
}
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ==================================================================
   COMPONENTES
=================================================================== */
/* título com filme completo liberado no YouTube (estante em data/free.json) */
const temGratis = key => !!(window.EMS_FREE && window.EMS_FREE[key]);

function ratingBadge(m){
  return m.rating > 0
    ? `<span class="absolute top-2 left-2 rounded-md bg-black/65 backdrop-blur px-1.5 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-white/10">★ ${m.rating.toFixed(1)}</span>`
    : `<span class="absolute top-2 left-2 rounded-md bg-black/65 backdrop-blur px-1.5 py-0.5 text-[10px] font-bold text-white/60 ring-1 ring-white/10">SEM NOTA</span>`;
}

function movieCard(m, fluid=false){
  remember(m);
  const added = inList(m.key);
  return `
  <div data-open="${m.key}" class="${fluid ? 'w-full' : 'shrink-0 w-[148px] sm:w-[166px] md:w-[188px]'} group cursor-pointer select-none">
    <div class="relative aspect-[2/3] rounded-xl overflow-hidden bg-ems-surface ring-1 ring-white/5
                transition-all duration-300 ease-out group-hover:ring-ems-red/60 group-hover:-translate-y-2
                group-hover:shadow-[0_24px_48px_-16px_rgba(0,0,0,.95)]">
      ${m.poster
        ? `<img src="${m.poster}" alt="${escapeHTML(m.title)}" loading="lazy"
                class="absolute inset-0 w-full h-full object-cover transition duration-700 group-hover:scale-[1.07]"
                onerror="this.remove()">`
        : `<div class="absolute inset-0 poster-fallback"><span>${escapeHTML(initials(m.title))}</span></div>`}
      <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/15 to-transparent"></div>
      ${ratingBadge(m)}
      ${temGratis(m.key) ? `<span class="absolute top-9 left-2 inline-flex items-center gap-1 rounded-md bg-ems-red px-1.5 py-0.5 text-[10px] font-bold text-white ring-1 ring-white/25 shadow-lg shadow-ems-red/30">
        <svg class="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> YOUTUBE
      </span>` : ''}
      <span class="absolute top-2 right-2 rounded-md bg-black/65 backdrop-blur px-1.5 py-0.5 text-[10px] font-bold text-white/70 ring-1 ring-white/10">${m.type === 'tv' ? 'SÉRIE' : 'FILME'}</span>
      <div class="absolute inset-x-0 bottom-0 p-2.5 flex gap-1.5 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
        <button data-free="${m.key}" class="flex-1 rounded-md bg-white text-black text-[11px] font-bold py-1.5 hover:bg-white/85 active:scale-95 transition">▶ Assistir</button>
        <button data-add="${m.key}" title="Minha Lista" class="w-8 h-8 grid place-items-center rounded-md border border-white/40 bg-black/45 backdrop-blur text-sm font-bold hover:border-white active:scale-95 transition ${added ? 'bg-ems-red border-ems-red' : ''}">${added ? '✓' : '+'}</button>
      </div>
    </div>
    <div class="mt-2 px-0.5">
      <h3 class="text-[13px] font-semibold truncate transition group-hover:text-ems-red">${escapeHTML(m.title)}</h3>
      <p class="text-[11px] text-white/40 truncate">${m.year}${m.genres[0] ? ' · ' + escapeHTML(m.genres[0]) : ''}</p>
    </div>
  </div>`;
}

function carouselSection(title, movies, href='#/filmes'){
  if (!movies || !movies.length) return '';
  return `
  <section class="relative py-4 md:py-5">
    <div class="max-w-[1600px] mx-auto px-4 md:px-10 flex items-end justify-between mb-3">
      <h2 class="font-display text-2xl md:text-[32px] tracking-wide leading-none">${title}</h2>
      <a href="${href}" class="text-[11px] font-semibold tracking-wide text-white/35 hover:text-ems-red transition whitespace-nowrap">VER TUDO →</a>
    </div>
    <div class="relative carousel-wrap group/c">
      <div class="edge-fade-l"></div><div class="edge-fade-r"></div>
      <button data-dir="-1" aria-label="Anterior" class="carousel-arrow absolute left-3 top-[38%] z-20 w-10 h-10 rounded-full bg-black/75 backdrop-blur border border-white/15 grid place-items-center hover:bg-ems-red hover:border-ems-red transition">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="carousel flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-4 md:px-10 pb-4">
        ${movies.map(m => movieCard(m)).join('')}
      </div>
      <button data-dir="1" aria-label="Próximo" class="carousel-arrow absolute right-3 top-[38%] z-20 w-10 h-10 rounded-full bg-black/75 backdrop-blur border border-white/15 grid place-items-center hover:bg-ems-red hover:border-ems-red transition">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>
  </section>`;
}

const movieGrid = list => list.map(m => movieCard(m, true)).join('');

const emptyState = (title, text) => `
  <div class="col-span-full py-24 text-center">
    <div class="w-16 h-16 mx-auto rounded-2xl bg-ems-surface grid place-items-center mb-5 ring-1 ring-white/5">
      <svg class="w-7 h-7 text-white/25" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>
    </div>
    <p class="font-display text-2xl tracking-wide">${title}</p>
    <p class="text-white/35 text-sm mt-2">${text}</p>
  </div>`;
