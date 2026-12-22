(() => {
  'use strict';

  const CAMINHOS_JSON = ['config/home-content.json', 'dados/home-content.json', 'data/home-content.json'];

  let listaArtigos = [];

  const $ = id => document.getElementById(id);

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const urlSegura = v => {
    const s = String(v || '').trim();
    return /^https?:\/\//i.test(s) ? s : '';
  };

  const normalizar = t => String(t || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  const formatarData = v => {
    if (!v) return '';
    const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v);
  };

  const titulo = a => a.title || a.titulo || 'Artigo sem título';
  const categoria = a => a.category || a.categoria || 'Geral';
  const resumo = a => a.summary || a.resumo || a.descricao || '';
  const link = a => urlSegura(a.link || a.url);
  const imagem = a => urlSegura(a.image || a.thumb || a.imagem);

 const IMAGEM_PADRAO = 'img/showcase/dm.png';

function fallbackImagem(img) {
  img.onerror = null;          // evita loop se dm.png também falhar
  img.src = IMAGEM_PADRAO;
}

  function atualizarContador(total) {
    const el = $('contadorArtigos');
    if (el) el.textContent = `${total} ${total === 1 ? 'artigo disponível' : 'artigos disponíveis'}`;
  }

function renderizar(artigos) {
    const grid = $('articleGrid');
    if (!grid) return;

    if (!artigos.length) {
      grid.innerHTML = '<div class="catalog-empty">Nenhum artigo encontrado. Tente alterar sua pesquisa.</div>';
      atualizarContador(0);
      return;
    }

    grid.innerHTML = artigos.map((a) => {
      const cat = categoria(a);
      const url = link(a);
      const data = formatarData(a.date);

      return `
        <article class="artigo-card">
          <div class="artigo-thumb-wrapper">
            <img src="${esc(imagem(a))}" alt="${esc(titulo(a))}" loading="lazy">
            <span class="artigo-tag">${esc(cat)}</span>
          </div>
          <div class="artigo-info">
            ${data ? `<span class="artigo-date"><i class="fa-regular fa-calendar"></i> ${esc(data)}</span>` : ''}
            <h3>${esc(titulo(a))}</h3>
            <p>${esc(resumo(a))}</p>
            ${url
              ? `<a class="btn-read-artigo" href="${esc(url)}" target="_blank" rel="noopener noreferrer"
                    aria-label="Ler ${esc(titulo(a))}">
                   Ler artigo completo <i class="fa-solid fa-arrow-right"></i>
                 </a>`
              : `<span class="btn-read-artigo is-disabled">Link indisponível</span>`}
          </div>
        </article>`;
    }).join('');

    // Fallback: imagem com erro ou artigo sem imagem no JSON
    grid.querySelectorAll('.artigo-thumb-wrapper img').forEach(img => {
      img.addEventListener('error', () => fallbackImagem(img), { once: true });
      if (!img.getAttribute('src')) fallbackImagem(img);
    });

    atualizarContador(artigos.length);
}

  function aplicarFiltros() {
    const termo = normalizar($('buscaArtigo')?.value);
    const cat = normalizar($('categoriaArtigo')?.value);

    renderizar(listaArtigos.filter(a => {
      const texto = normalizar([titulo(a), categoria(a), resumo(a)].join(' '));
      return (!termo || texto.includes(termo)) &&
             (!cat || normalizar(categoria(a)) === cat);
    }));
  }

  function preencherCategorias() {
    const select = $('categoriaArtigo');
    if (!select) return;

    const categorias = [...new Set(listaArtigos.map(categoria))]
      .filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR'));

    select.innerHTML = '<option value="">Todas as categorias</option>';
    categorias.forEach(c => {
      const op = document.createElement('option');
      op.value = c;
      op.textContent = c;
      select.appendChild(op);
    });
  }

  async function carregar() {
    const grid = $('articleGrid');
    if (grid) grid.innerHTML = '<div class="artigo-skeleton">Carregando artigos...</div>';

    let dados = null;
    for (const caminho of CAMINHOS_JSON) {
      try {
        const r = await fetch(`${caminho}?t=${Date.now()}`, { cache: 'no-store' });
        if (!r.ok) continue;
        const json = await r.json();
        const arr = Array.isArray(json) ? json : json.articles;
        if (Array.isArray(arr)) { dados = arr; break; }
      } catch (e) {
        console.warn(`Falha ao carregar ${caminho}:`, e);
      }
    }

    if (!dados) {
      if (grid) grid.innerHTML = '<div class="catalog-empty">Não foi possível carregar os artigos. Verifique o arquivo <strong>config/home-content.json</strong>.</div>';
      atualizarContador(0);
      return;
    }

    // Mais recente primeiro (ID decrescente, como nos vídeos)
    listaArtigos = dados.slice().sort((a, b) => {
      const idA = Number(a.id), idB = Number(b.id);
      if (Number.isFinite(idA) && Number.isFinite(idB) && idA !== idB) return idB - idA;
      return String(b.id || '').localeCompare(String(a.id || ''), 'pt-BR', { numeric: true });
    });

    preencherCategorias();
    $('buscaArtigo')?.addEventListener('input', aplicarFiltros);
    $('categoriaArtigo')?.addEventListener('change', aplicarFiltros);
    aplicarFiltros();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', carregar, { once: true });
  } else {
    carregar();
  }
})();
