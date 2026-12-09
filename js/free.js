/* ==================================================================
   FILMES COMPLETOS E GRÁTIS NO YOUTUBE
   ------------------------------------------------------------------
   Duas fontes, nesta ordem:

   1) ESTANTE (data/free.json): cópias liberadas por distribuidoras e
      canais oficiais (FilmRise, Popcornflix, clássicos de domínio
      público). Funciona sem nenhuma configuração.

   2) BUSCA LICENCIADA (opcional): preencha YT_KEY abaixo com uma chave
      da YouTube Data API v3 (Google Cloud Console → Ativar "YouTube
      Data API v3" → Criar credencial → Chave de API). Com ela o site
      procura o título em todo o YouTube e só aceita resultados que o
      próprio YouTube reconhece como licenciados (Content ID) ou que
      vêm dos canais oficiais listados em FREE_CHANNELS.

   Nada é hospedado aqui: a reprodução acontece no player do YouTube.
=================================================================== */
const YT_KEY      = '';
const YT_API      = 'https://www.googleapis.com/youtube/v3';
const YT_CACHE    = 'emsflix:yt';
const FREE_MAP    = 'data/free.json';

/* Canais cujo conteúdo é distribuído legalmente no YouTube */
const FREE_CHANNELS = new Set([
  'UC8IHAQMuiJdY6ALuhG7iU8Q', // FilmRise Movies
  'UCVFYikepF-avelvuIaQ_lHA', // Popcornflix
  'UCOg0aMAXmF3o5m243PxhE5g', // Timeless Classic Movies
  'UC2u3R3pjOiPZu4LtTlKkxdw', // Maverick Movies
  'UCY4-ZLD8sUcVkHBoexaZU7w', // Stash - Free Movies
  'UCZ_TQq5mPeqavefYEQJHE8A'  // Boxoffice (dublado PT-BR)
]);

let ytMem = (() => {
  try { const v = JSON.parse(localStorage.getItem(YT_CACHE) || '{}'); return v && typeof v === 'object' ? v : {}; }
  catch { return {}; }
})();
function ytRemember(key, value){
  ytMem[key] = value;
  try { localStorage.setItem(YT_CACHE, JSON.stringify(ytMem)); } catch {}
}

let freeMap = null, freeMapLoading = null;

/* A estante grande vem em partes (data/free-1.json, free-2.json, ...) e o
   free.json é só o manifesto. Formato de cada parte:
   { c: [canais], v: [[idTmdb, videoId, iCanal, ano, nota, poster, titulo]] } */
function juntarParte(parte, destino){
  const canais = (parte && parte.c) || [];
  for (const it of (parte && parte.v) || []) {
    const [id, video, iCanal, ano, nota, poster, titulo, dub, gen, oc, ot] = it;
    if (!id || !video) continue;
    destino['movie-' + id] = {
      v: video,
      c: canais[iCanal] || 'YouTube',
      t: titulo || '',
      y: ano ? String(ano) : '',
      r: Number(nota) || 0,
      p: poster || '',
      d: dub ? 1 : 0,
      g: gen || '',
      o: oc ? 1 : 0,  // oculto: só aparece na busca
      ot: ot || ''    // título original (ajuda a busca, ex.: "Leprechaun 3")
    };
  }
}

function loadFreeMap(){
  if (freeMapLoading) return freeMapLoading;
  freeMapLoading = fetch(FREE_MAP, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : {})
    .catch(() => ({}))
    .then(async m => {
      if (m && Array.isArray(m.arquivos) && m.arquivos.length) {
        const versao = m.v ? '?v=' + m.v : '';
        const partes = await Promise.all(m.arquivos.map(arq =>
          fetch('data/' + arq + versao).then(r => r.ok ? r.json() : null).catch(() => null)
        ));
        const junto = {};
        for (const parte of partes) if (parte) juntarParte(parte, junto);
        freeMap = junto;
      } else {
        freeMap = m && typeof m === 'object' ? m : {};
      }
      window.EMS_FREE = freeMap;   // usado pelos cards para marcar "YouTube"
      return freeMap;
    });
  return freeMapLoading;
}

/* ---------- utilidades de comparação ---------- */
const ytNorm = s => String(s || '')
  .toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const YT_STOP = new Set(['the','a','an','of','and','or','to','in','on','o','os','a','as','de','da','do','das','dos','e','em','no','na','um','uma','full','movie','filme','completo','dublado','legendado','hd','4k','official']);
const ytWords = s => ytNorm(s).split(' ').filter(w => w.length > 1 && !YT_STOP.has(w));

function ytScore(videoTitle, card){
  const words = ytWords(card.title);
  if (!words.length) return 0;
  const t = ytNorm(videoTitle);
  const hit = words.filter(w => t.includes(w)).length / words.length;
  const temAno = card.year && card.year !== '—' && t.includes(card.year);
  const ruido = /(trailer|teaser|resenha|review|analise|react|reaction|explicad|explained|top \d)/.test(t) ? 0.6 : 0;
  return hit + (temAno ? 0.2 : 0) - ruido;
}

function ytSeconds(iso){
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0;
}

async function ytGet(resource, params){
  const url = new URL(YT_API + resource);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  url.searchParams.set('key', YT_KEY);
  const res = await fetch(url.toString());
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error?.message || ('YouTube ' + res.status));
  return json;
}

/* Busca um filme completo nos resultados do YouTube, aceitando apenas
   conteúdo licenciado ou de canal oficial. */
async function ytBuscar(card){
  const q = [card.title, card.year !== '—' ? card.year : '', 'filme completo'].filter(Boolean).join(' ');
  const busca = await ytGet('/search', {
    part: 'snippet', type: 'video', videoDuration: 'long',
    maxResults: 12, regionCode: REGION, relevanceLanguage: 'pt', q
  });
  const ids = (busca.items || []).map(i => i.id?.videoId).filter(Boolean);
  if (!ids.length) return null;

  const detalhes = await ytGet('/videos', { part: 'snippet,contentDetails,status', id: ids.join(',') });
  const aceitos = (detalhes.items || []).map(item => {
    const st = item.status || {}, cd = item.contentDetails || {};
    if (st.privacyStatus && st.privacyStatus !== 'public') return null;
    if (st.embeddable === false) return null;
    if (ytSeconds(cd.duration) < 40 * 60) return null;
    if ((cd.regionRestriction?.blocked || []).includes(REGION)) return null;
    if (!(cd.licensedContent === true || FREE_CHANNELS.has(item.snippet?.channelId))) return null;
    const nota = ytScore(item.snippet?.title, card);
    if (nota < 0.7) return null;
    return { id: item.id, title: item.snippet?.title || card.title, channel: item.snippet?.channelTitle || 'YouTube', origem: 'busca', score: nota };
  }).filter(Boolean).sort((a, b) => b.score - a.score);

  return aceitos[0] || null;
}

/* Retorna { id, title, channel } do vídeo completo gratuito ou null. */
async function findFreeMovie(card){
  if (!card || card.type !== 'movie') return null;
  if (ytMem[card.key]) return ytMem[card.key];

  await loadFreeMap();
  const estante = freeMap[card.key];
  if (estante) {
    const r = { id: estante.v, title: estante.t || card.title, channel: estante.c || 'YouTube', origem: 'estante' };
    ytRemember(card.key, r);
    return r;
  }

  if (!YT_KEY) return null;
  const achado = await ytBuscar(card);
  if (achado) ytRemember(card.key, achado);
  return achado;
}
