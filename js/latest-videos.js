
(() => {
  'use strict';

  const CONFIG = {
    containerId: 'latestVideosContainer',
    maxVideos: 6,
    jsonPaths: [
      'dados/videos.json',
      'data/videos.json',
      'config/videos.json'
    ]
  };

  let previousBodyOverflow = '';

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

  function getVideoUrl(video) {
    return String(video.link || video.url || '').trim();
  }

  function getVideoTitle(video) {
    return video.titulo || video.title || 'Vídeo sem título';
  }

  function getYouTubeId(url) {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
      let id = '';

      if (host === 'youtu.be') {
        id = parsed.pathname.split('/').filter(Boolean)[0] || '';

      } else if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'youtube-nocookie.com'
      ) {
        if (parsed.pathname === '/watch') {
          id = parsed.searchParams.get('v') || '';
        } else {
          const parts = parsed.pathname.split('/').filter(Boolean);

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

  function getEmbedInfo(rawUrl) {
    let url;

    try {
      url = new URL(rawUrl);
    } catch {
      return { type: 'invalid', url: '' };
    }

    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    // YOUTUBE
    const youtubeId = getYouTubeId(rawUrl);

    if (youtubeId) {
      return {
        type: 'iframe',
        url: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`
      };
    }

    // GOOGLE DRIVE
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

    // VIMEO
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

    // ARQUIVOS DE VÍDEO DIRETOS
    if (/\.(mp4|m4v|webm|ogv|ogg|mov)(\?.*)?$/i.test(rawUrl)) {
      return {
        type: 'video',
        url: rawUrl
      };
    }

    // OUTROS LINKS
    return {
      type: 'iframe',
      url: rawUrl
    };
  }

  function getThumbnail(video) {
    if (video.thumb || video.thumbnail || video.imagem) {
      return video.thumb || video.thumbnail || video.imagem;
    }

    const youtubeId = getYouTubeId(getVideoUrl(video));

    if (youtubeId) {
      return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
    }

    return '';
  }

  // =====================================================
  // PLAYER MODAL
  // =====================================================


function ensurePlayer() {
  let style = document.getElementById('latest-video-player-style');

  if (!style) {
    style = document.createElement('style');
    style.id = 'latest-video-player-style';

    style.textContent = `
      #latestVideoPlayer {
        position: fixed !important;
        inset: 0 !important;
        z-index: 2147483647 !important;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(0, 0, 0, .88);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }

      #latestVideoPlayer.is-open {
        display: flex !important;
      }

      #latestVideoPlayer[hidden] {
        display: none !important;
      }

      #latestVideoPlayer .latest-player-box {
        position: relative;
        width: min(100%, 1000px);
        max-height: 95vh;
        background: #111;
        border: 1px solid rgba(255, 107, 26, .5);
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 20px 70px rgba(0, 0, 0, .6);
      }

      #latestVideoPlayer .latest-player-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        padding: 13px 18px;
        color: #fff;
      }

      #latestVideoPlayerTitle {
        margin: 0;
        color: #fff;
        font-size: 16px;
        font-weight: 600;
      }

      #latestVideoPlayerContent {
        width: 100%;
        aspect-ratio: 16 / 9;
        background: #000;
      }

      #latestVideoPlayerContent iframe,
      #latestVideoPlayerContent video {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
        background: #000;
      }

      #latestVideosContainer .video-card {
        cursor: pointer;
      }

      #latestVideosContainer .video-card:focus-visible {
        outline: 3px solid #ff6b1a;
        outline-offset: 4px;
      }

      @media (max-width: 600px) {
        #latestVideoPlayer {
          padding: 10px;
        }

        #latestVideoPlayer .latest-player-box {
          width: 100%;
        }

        #latestVideoPlayer .latest-player-head {
          padding: 10px;
        }

        #latestVideoPlayerTitle {
          font-size: 14px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  let modal = document.getElementById('latestVideoPlayer');

  // Cria o modal somente quando ele não existe no HTML.
  if (!modal) {
    modal = document.createElement('div');

    modal.id = 'latestVideoPlayer';
    modal.hidden = true;

    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Reprodutor de vídeo');

    modal.innerHTML = `
      <div class="latest-player-box">
        <div class="latest-player-head">
          <h2 id="latestVideoPlayerTitle">Reproduzindo vídeo</h2>

          <button
            type="button"
            class="latest-player-close"
            data-player-close
            aria-label="Fechar vídeo"
            title="Fechar vídeo">
            &times;
          </button>
        </div>

        <div id="latestVideoPlayerContent"></div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  // Evita registrar os mesmos eventos mais de uma vez.
  if (modal.dataset.closeEventsInitialized !== 'true') {
    modal.dataset.closeEventsInitialized = 'true';

    // Fechar pelo X, aceitando as classes e atributos antigos e atuais.
    modal.addEventListener('click', event => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const closeButton = target.closest(
        '[data-player-close], .latest-player-close, .latest-video-player__close'
      );

      if (closeButton && modal.contains(closeButton)) {
        event.preventDefault();
        event.stopPropagation();
        closePlayer();
        return;
      }

      // Fechar ao clicar diretamente no fundo escuro.
      if (target === modal) {
        closePlayer();
      }
    });

    // Também permite fechar pelo clique no fundo em dispositivos touch.
    modal.addEventListener('pointerdown', event => {
      if (event.target === modal) {
        closePlayer();
      }
    });

    // Fechar com ESC.
    document.addEventListener('keydown', event => {
      if (
        event.key === 'Escape' &&
        modal.classList.contains('is-open')
      ) {
        closePlayer();
      }
    });
  }

  return modal;
}


  // =====================================================
  // ABRIR PLAYER
  // =====================================================

  function openPlayer(video) {
    const modal = ensurePlayer();

    const title = document.getElementById('latestVideoPlayerTitle');
    const content = document.getElementById('latestVideoPlayerContent');

    const info = getEmbedInfo(getVideoUrl(video));

    // Preserva o overflow original da página
    if (!modal.classList.contains('is-open')) {
      previousBodyOverflow = document.body.style.overflow;
    }

    title.textContent = getVideoTitle(video);

    content.replaceChildren();

    if (!info.url) {
      content.textContent =
        'Não foi possível identificar o link deste vídeo.';

    } else if (info.type === 'video') {

      const player = document.createElement('video');

      player.src = info.url;
      player.controls = true;
      player.autoplay = true;
      player.playsInline = true;
      player.preload = 'metadata';

      content.appendChild(player);

    } else {

      const iframe = document.createElement('iframe');

      iframe.src = info.url;
      iframe.title = getVideoTitle(video);

      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

      iframe.allowFullscreen = true;

      content.appendChild(iframe);
    }

    modal.hidden = false;
    modal.classList.add('is-open');

    document.body.style.overflow = 'hidden';
  }

  // =====================================================
  // FECHAR PLAYER
  // =====================================================

  function closePlayer() {
    const modal = document.getElementById('latestVideoPlayer');

    const content = document.getElementById('latestVideoPlayerContent');

    if (!modal || !modal.classList.contains('is-open')) {
      return;
    }

    // Remove a classe de abertura
    modal.classList.remove('is-open');

    // Remove o modal da exibição
    modal.hidden = true;

    // Remove iframe ou vídeo e interrompe a reprodução
    if (content) {

      const player = content.querySelector('video');

      if (player) {
        player.pause();
        player.removeAttribute('src');
        player.load();
      }

      content.replaceChildren();
    }

    // Restaura o scroll original da página
    document.body.style.overflow = previousBodyOverflow;
  }

  // =====================================================
  // CARREGAMENTO DOS VÍDEOS
  // =====================================================

  async function loadVideos() {
    const container = document.getElementById(CONFIG.containerId);

    if (!container) return;

    let videos = null;

    for (const path of CONFIG.jsonPaths) {

      try {

        const response = await fetch(`${path}?t=${Date.now()}`, {
          cache: 'no-store'
        });

        if (!response.ok) continue;

        const data = await response.json();

        if (Array.isArray(data)) {
          videos = data;
          break;
        }

      } catch (error) {

        console.warn(
          `Não foi possível carregar ${path}:`,
          error
        );

      }
    }

    if (!videos) {

      container.innerHTML =
        '<div class="video-card-skeleton">Não foi possível carregar os vídeos.</div>';

      return;
    }

    // ORDENAÇÃO POR ID DECRESCENTE
    videos.sort((a, b) => {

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

    // LIMITA AOS SEIS ÚLTIMOS
    videos = videos.slice(0, CONFIG.maxVideos);

    if (!videos.length) {

      container.innerHTML =
        '<div class="video-card-skeleton">Nenhum vídeo cadastrado.</div>';

      return;
    }

    // ===================================================
    // HTML DOS CARDS
    // UTILIZA AS CLASSES ORIGINAIS DO STYLE.CSS
    // ===================================================

    container.innerHTML = videos.map((video, index) => {

      const title = getVideoTitle(video);

      const category =
        video.tipo || video.categoria || 'Vídeo';

      const thumb = getThumbnail(video);

      return `
        <article
          class="video-card"
          data-video-index="${index}"
          tabindex="0"
          role="button"
          aria-label="Assistir ${esc(title)}">

          <div class="video-thumb-wrapper">

            ${
              thumb
                ? `
                  <img
                    src="${esc(thumb)}"
                    alt="${esc(title)}"
                    loading="lazy"
                      onerror="this.src='img/showcase/dm.png'">`
                : `
                  <div style="
                    width:100%;
                    height:100%;
                    display:grid;
                    place-items:center;
                    color:#ff6b1a;
                    font-size:48px;
                  ">
                    <i class="fa-solid fa-circle-play"></i>
                  </div>
                `
            }

            <span class="play-overlay">
              <i class="fa-solid fa-circle-play"></i>
            </span>

          </div>

          <div class="video-info">

            <span class="video-category">
              ${esc(category)}
            </span>

            <h3>${esc(title)}</h3>

            <button
              type="button"
              class="btn-watch"
              aria-label="Assistir ${esc(title)}">

              Assistir agora
              <i class="fa-solid fa-arrow-right"></i>

            </button>

          </div>

        </article>
      `;

    }).join('');

    // ===================================================
    // EVENTOS DOS CARDS
    // ===================================================

    container.querySelectorAll('.video-card').forEach(card => {

      const play = () => {

        const video = videos[
          Number(card.dataset.videoIndex)
        ];

        if (video) {
          openPlayer(video);
        }

      };

      card.addEventListener('click', play);

      card.addEventListener('keydown', event => {

        if (
          event.key === 'Enter' ||
          event.key === ' '
        ) {

          event.preventDefault();
          play();

        }

      });

    });

  }

  // =====================================================
  // INICIALIZAÇÃO
  // =====================================================

  function init() {
    loadVideos();
  }

  if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', init, {
      once: true
    });

  } else {

    init();

  }

})();
