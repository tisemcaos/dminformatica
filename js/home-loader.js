/**
 * Home - Artigos & Inovações (6 últimos artigos do config/home-content.json)
 */
document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('articlesContainer');
  if (!container) return;

  const MAX_ARTIGOS = 6;
  const CAMINHOS = ['config/home-content.json', 'dados/home-content.json', 'data/home-content.json'];

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const urlSegura = v => {
    const s = String(v || '').trim();
    return /^https?:\/\//i.test(s) ? s : '';
  };

  const formatarData = v => {
    if (!v) return '';
    const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v);
  };

  // Mais recente primeiro: ID decrescente (igual aos vídeos)
  const ordenar = (a, b) => {
    const idA = Number(a.id), idB = Number(b.id);
    if (Number.isFinite(idA) && Number.isFinite(idB) && idA !== idB) return idB - idA;
    return String(b.id || '').localeCompare(String(a.id || ''), 'pt-BR', { numeric: true });
  };

  // Fallback de imagem (SVG)
window.handleImageError = function (img) {
  img.onerror = null;
  img.src = 'img/showcase/dm.png';
};

  let data = null;
  for (const caminho of CAMINHOS) {
    try {
      const r = await fetch(`${caminho}?t=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) { data = await r.json(); break; }
    } catch (e) { /* tenta o próximo */ }
  }

  if (!data || !Array.isArray(data.articles) || !data.articles.length) {
    container.innerHTML = '<p class="error-msg">Nenhum artigo disponível no momento.</p>';
    return;
  }

  const artigos = [...data.articles].sort(ordenar).slice(0, MAX_ARTIGOS);

  container.innerHTML = artigos.map(a => {
    const categoria = a.category || 'Inovação';
    const link = urlSegura(a.link) || '#';
    return `
      <article class="article-card">
        <div class="article-img-wrapper">
          <img src="${esc(urlSegura(a.image || a.thumb) || 'img/showcase/dm.png')}" alt="${esc(a.title)}" loading="lazy"
     onerror="handleImageError(this)">
          <span class="article-tag">${esc(categoria)}</span>
        </div>
        <div class="article-content">
          <span class="article-date">${esc(formatarData(a.date))}</span>
          <h3>${esc(a.title)}</h3>
          <p>${esc(a.summary || '')}</p>
          <a href="${esc(link)}" class="btn-read" target="_blank" rel="noopener noreferrer">
            <span>Ler Artigo Completo</span>
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      </article>`;
  }).join('');
});
