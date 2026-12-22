
(() => {
  'use strict';

  let listaVideos = [];
  let videosFiltrados = [];
  let previousBodyOverflow = '';

  const CAMINHOS_JSON = [
    'dados/videos.json',
    'data/videos.json',
    'config/videos.json'
  ];

  const $ = (selector, root = document) => root.querySelector(selector);

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

  function tituloVideo(video) {
    return video.titulo || video.title || 'Vídeo sem título';
  }

  function linkVideo(video) {
    return String(video.link || video.url || '').trim();
  }

  function categoriaVideo(video) {
    return video.tipo || video.categoria || video.category || 'Geral';
  }

  function youtubeId(rawUrl) {
    try {
      const url = new URL(rawUrl);
      const host = url.hostname.replace(/^www\./, '').toLowerCase();
      let id = '';

      if (host === 'youtu.be') {
        id = url.pathname.split('/').filter(Boolean)[0] || '';

      } else if (
        ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)
      ) {
        if (url.pathname === '/watch') {
          id = url.searchParams.get('v') || '';
        } else {
          const parts = url.pathname.split('/').filter(Boolean);

          if (['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
            id = parts[1] || '';
          }
        }
      }

      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';

    } catch {
      return '';
    }
  }

  function resolverVideo(rawUrl) {
    let url;

    try {
      url = new URL(rawUrl);
    } catch {
      return { type: 'invalid', url: '' };
    }

    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube
    const idYoutube = youtubeId(rawUrl);

    if (idYoutube) {
      return {
        type: 'iframe',
        url: `https://www.youtube-nocookie.com/embed/${idYoutube}?autoplay=1&rel=0`
      };
    }

    // Google Drive
    if (host === 'drive.google.com') {
      let fileId = '';

      const match = url.pathname.match(/\/file\/d\/([^/]+)/i);

      if (match) {
        fileId = match[1];

      } else if (
        url.pathname.includes('/open') ||
        url.pathname.includes('/uc')
      ) {
        fileId = url.searchParams.get('id') || '';
      }

      if (fileId) {
        return {
          type: 'iframe',
          url: `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview?autoplay=1`
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const parts = url.pathname.split('/').filter(Boolean);
      const id = parts.find(part => /^\d+$/.test(part));

      if (id) {
        return {
          type: 'iframe',
          url: `https://player.vimeo.com/video/${id}?autoplay=1`
        };
      }
    }

    // Arquivos diretos
    if (/\.(mp4|m4v|webm|ogv|ogg|mov)(\?.*)?$/i.test(rawUrl)) {
      return {
        type: 'video',
        url: rawUrl
      };
    }

    return {
      type: 'iframe',
      url: rawUrl
    };
  }

  function thumbnailVideo(video) {
    const thumb = video.thumb || video.thumbnail || video.imagem;

    if (thumb) return thumb;

    const id = youtubeId(linkVideo(video));

    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
  }

  // --------------------------------------------------
  // PLAYER / MODAL
  // --------------------------------------------------

  function prepararModal() {
    let modal = document.getElementById('videoModal');

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'videoModal';
      modal.className = 'video-modal-overlay';

      modal.innerHTML = `
        <div class="video-modal-content">
          <div class="video-modal-header">
            <h2 id="modalTitle">Reproduzindo vídeo</h2>

            <button
              type="button"
              id="fecharVideoModal"
              class="modal-close-btn"
              data-close-modal
              aria-label="Fechar vídeo"
              title="Fechar vídeo">
              &times;
            </button>
          </div>

          <div class="iframe-responsive-box"></div>
        </div>
      `;

      document.body.appendChild(modal);
    }

    // Registra os eventos uma única vez no modal.
    if (modal.dataset.eventsInitialized !== 'true') {
      modal.dataset.eventsInitialized = 'true';

      // Fechar pelo X.
      modal.addEventListener('click', event => {
        const target = event.target;

        if (!(target instanceof Element)) return;

        const closeButton = target.closest(
          '#fecharVideoModal, .modal-close-btn, .video-modal-close, .close-modal, [data-close-modal]'
        );

        if (closeButton && modal.contains(closeButton)) {
          event.preventDefault();
          event.stopPropagation();
          fecharVideoModal();
          return;
        }

        // Fechar ao clicar fora da caixa do player.
        if (target === modal) {
          fecharVideoModal();
        }
      });

      // Fechar pelo fundo em dispositivos touch.
      modal.addEventListener('pointerdown', event => {
        if (event.target === modal) {
          fecharVideoModal();
        }
      });
    }

    return modal;
  }

  function abrirVideoModal(video) {
    const modal = prepararModal();

    const url = linkVideo(video);
    const info = resolverVideo(url);

    const titulo =
      $('#modalTitle', modal) ||
      $('#videoModalTitle', modal) ||
      $('#videoTitle', modal);

    const area =
      $('.iframe-responsive-box', modal) ||
      $('.video-modal-player', modal) ||
      $('#modalPlayer', modal);

    if (!area) {
      console.error('Área do player não encontrada no modal.');
      return;
    }

    // Preserva o scroll original somente na primeira abertura.
    if (!modal.classList.contains('active')) {
      previousBodyOverflow = document.body.style.overflow;
    }

    if (titulo) {
      titulo.textContent = tituloVideo(video);
    }

    area.replaceChildren();

    if (!info.url) {
      area.textContent = 'Não foi possível identificar o link deste vídeo.';

    } else if (info.type === 'video') {
      const player = document.createElement('video');

      player.src = info.url;
      player.controls = true;
      player.autoplay = true;
      player.playsInline = true;
      player.preload = 'metadata';
      player.style.cssText = 'width:100%;height:100%;background:#000;';

      area.appendChild(player);

      const playPromise = player.play();

      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }

    } else {
      const iframe = document.createElement('iframe');

      iframe.src = info.url;
      iframe.title = tituloVideo(video);

      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

      iframe.allowFullscreen = true;
      iframe.style.cssText = 'width:100%;height:100%;border:0;';

      area.appendChild(iframe);
    }

    modal.style.display = 'flex';
    modal.classList.add('active', 'is-open', 'show');

    document.body.style.overflow = 'hidden';

    const closeButton = modal.querySelector(
      '#fecharVideoModal, .modal-close-btn, .video-modal-close, [data-close-modal]'
    );

    if (closeButton) {
      closeButton.focus();
    }
  }

  function fecharVideoModal() {
    const modal = document.getElementById('videoModal');

    if (!modal) return;

    const area =
      $('.iframe-responsive-box', modal) ||
      $('.video-modal-player', modal) ||
      $('#modalPlayer', modal);

    if (area) {
      const player = area.querySelector('video');

      if (player) {
        player.pause();
        player.removeAttribute('src');
        player.load();
      }

      // Remove iframe e vídeo, interrompendo a reprodução.
      area.replaceChildren();
    }

    modal.classList.remove('active', 'is-open', 'show');
    modal.style.display = 'none';

    // Restaura o scroll original da página.
    document.body.style.overflow = previousBodyOverflow;
  }

  // --------------------------------------------------
  // LISTAGEM E CARDS
  // --------------------------------------------------

  function localizarGrid() {
    return (
      document.getElementById('videoGrid') ||
      document.getElementById('listaVideos') ||
      document.getElementById('videosGrid') ||
      document.querySelector('.video-grid') ||
      document.querySelector('.videos-grid')
    );
  }

  function renderizarVideos(videos) {
    const grid = localizarGrid();

    if (!grid) {
      console.warn('Não foi encontrado o container da lista de vídeos.');
      return;
    }

    if (!videos.length) {
      grid.innerHTML = `
        <div class="catalog-empty sem-resultados">
          Nenhum vídeo encontrado. Tente alterar sua pesquisa.
        </div>
      `;

      atualizarContador(0);
      return;
    }

    grid.innerHTML = videos.map((video, index) => {
      const titulo = tituloVideo(video);
      const categoria = categoriaVideo(video);
      const thumb = thumbnailVideo(video);

      return `
        <article class="video-card" data-video-index="${index}">

          <div class="video-thumb-wrapper">

            ${
              thumb
                ? `
                  <img
                    src="${esc(thumb)}"
                    alt="${esc(titulo)}"
                    loading="lazy"
                    onerror="this.src='img/showcase/dm.png'">
                `
                : `
                  <div class="video-thumb-placeholder">
                    <i class="fa-solid fa-film"></i>
                  </div>
                `
            }

            <!-- Ícone de play exibido pelo CSS no hover -->
            <div class="play-overlay" aria-hidden="true">
              <i class="fa-solid fa-circle-play"></i>
            </div>

          </div>

          <div class="video-info">

            <span class="video-category">
              ${esc(categoria)}
            </span>

            <h3>${esc(titulo)}</h3>

            <p>
              ${esc(video.descricao || video.description || '')}
            </p>

            <button
              type="button"
              class="btn-watch"
              data-play-index="${index}"
              aria-label="Assistir ${esc(titulo)}">

              Assistir Agora
              <i class="fa-solid fa-play"></i>

            </button>

          </div>

        </article>
      `;
    }).join('');

    // Eventos dos botões Assistir Agora.
    grid.querySelectorAll('.btn-watch').forEach(button => {
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();

        const video = videos[Number(button.dataset.playIndex)];

        if (video) {
          abrirVideoModal(video);
        }
      });
    });

    // Clique na miniatura ou em qualquer área do card.
    grid.querySelectorAll('.video-card').forEach(card => {
      card.addEventListener('click', event => {
        if (event.target.closest('button')) return;

        const video = videos[Number(card.dataset.videoIndex)];

        if (video) {
          abrirVideoModal(video);
        }
      });
    });

    atualizarContador(videos.length);
  }

  function atualizarContador(total) {
    const contador =
      document.getElementById('contadorVideos') ||
      document.getElementById('videoCount') ||
      document.getElementById('catalogCount');

    if (contador) {
      contador.textContent =
        `${total} ${total === 1 ? 'vídeo disponível' : 'vídeos disponíveis'}`;
    }
  }

  // --------------------------------------------------
  // FILTROS E PESQUISA
  // --------------------------------------------------

  function normalizar(texto) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function aplicarFiltros() {
    const busca =
      document.getElementById('buscaVideo') ||
      document.getElementById('videoSearch') ||
      document.getElementById('catalogSearch') ||
      document.getElementById('globalSearch');

    const categoria =
      document.getElementById('categoriaVideo') ||
      document.getElementById('categoryFilter') ||
      document.getElementById('videoCategory');

    const termo = normalizar(busca?.value || '');
    const categoriaSelecionada = normalizar(categoria?.value || '');

    videosFiltrados = listaVideos.filter(video => {
      const textoVideo = normalizar([
        tituloVideo(video),
        categoriaVideo(video),
        video.descricao,
        video.description,
        ...(Array.isArray(video.palavrasChave) ? video.palavrasChave : [])
      ].join(' '));

      const correspondeBusca =
        !termo || textoVideo.includes(termo);

      const correspondeCategoria =
        !categoriaSelecionada ||
        categoriaSelecionada === 'todos' ||
        normalizar(categoriaVideo(video)) === categoriaSelecionada;

      return correspondeBusca && correspondeCategoria;
    });

    renderizarVideos(videosFiltrados);
  }

  function preencherCategorias() {
    const select =
      document.getElementById('categoriaVideo') ||
      document.getElementById('categoryFilter') ||
      document.getElementById('videoCategory');

    if (!select) return;

    const selecionada = select.value;

    const categorias = [...new Set(listaVideos.map(categoriaVideo))]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'pt-BR'));

    select.innerHTML = '<option value="">Todas as categorias</option>';

    categorias.forEach(categoria => {
      const option = document.createElement('option');

      option.value = categoria;
      option.textContent = categoria;

      select.appendChild(option);
    });

    if (categorias.includes(selecionada)) {
      select.value = selecionada;
    }
  }

  function configurarFiltros() {
    const busca =
      document.getElementById('buscaVideo') ||
      document.getElementById('videoSearch') ||
      document.getElementById('catalogSearch') ||
      document.getElementById('globalSearch');

    const categoria =
      document.getElementById('categoriaVideo') ||
      document.getElementById('categoryFilter') ||
      document.getElementById('videoCategory');

    if (busca && !busca.dataset.listenerAdded) {
      busca.dataset.listenerAdded = 'true';
      busca.addEventListener('input', aplicarFiltros);
    }

    if (categoria && !categoria.dataset.listenerAdded) {
      categoria.dataset.listenerAdded = 'true';
      categoria.addEventListener('change', aplicarFiltros);
    }

    // Compatibilidade com botões de categoria existentes.
    document.querySelectorAll(
      '.categorias button, .category-filter button'
    ).forEach(button => {
      if (button.dataset.listenerAdded) return;

      button.dataset.listenerAdded = 'true';

      button.addEventListener('click', () => {
        const valor =
          button.dataset.category || button.textContent.trim();

        document.querySelectorAll(
          '.categorias button, .category-filter button'
        ).forEach(item => {
          item.classList.remove('ativo', 'active');
        });

        button.classList.add('ativo', 'active');

        if (categoria) {
          categoria.value =
            normalizar(valor) === 'todos' ? '' : valor;
        }

        aplicarFiltros();
      });
    });
  }

  // --------------------------------------------------
  // CARREGAMENTO DO JSON
  // --------------------------------------------------

  async function carregarVideos() {
    const grid = localizarGrid();

    if (grid) {
      grid.innerHTML =
        '<div class="video-card-skeleton">Carregando vídeos...</div>';
    }

    let dados = null;

    for (const caminho of CAMINHOS_JSON) {
      try {
        const resposta = await fetch(`${caminho}?t=${Date.now()}`, {
          cache: 'no-store'
        });

        if (!resposta.ok) continue;

        const json = await resposta.json();

        if (Array.isArray(json)) {
          dados = json;
          break;
        }

      } catch (erro) {
        console.warn(`Falha ao carregar ${caminho}:`, erro);
      }
    }

    if (!dados) {
      if (grid) {
        grid.innerHTML = `
          <div class="catalog-empty">
            Não foi possível carregar os vídeos. Verifique o arquivo
            <strong>dados/videos.json</strong>.
          </div>
        `;
      }

      atualizarContador(0);
      return;
    }

    listaVideos = dados.filter(video => linkVideo(video));

    listaVideos.sort((a, b) => {
      const idA = Number(a.id);
      const idB = Number(b.id);

      if (Number.isFinite(idA) && Number.isFinite(idB)) {
        return idB - idA;
      }

      return String(b.id || '').localeCompare(
        String(a.id || ''),
        'pt-BR',
        { numeric: true }
      );
    });

    prepararModal();
    preencherCategorias();
    configurarFiltros();
    aplicarFiltros();

    // Atualiza a referência global após carregar os dados.
    window.listaVideos = listaVideos;
  }

  // --------------------------------------------------
  // INICIALIZAÇÃO
  // --------------------------------------------------

  function inicializar() {
    prepararModal();

    carregarVideos();
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const modal = document.getElementById('videoModal');

      if (
        modal &&
        modal.classList.contains('active')
      ) {
        fecharVideoModal();
      }
    }
  });

  // Compatibilidade com chamadas existentes no HTML.
  window.abrirVideoModal = abrirVideoModal;
  window.fecharVideoModal = fecharVideoModal;
  window.filtrarVideos = aplicarFiltros;
  window.listaVideos = listaVideos;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar, {
      once: true
    });
  } else {
    inicializar();
  }

})();
