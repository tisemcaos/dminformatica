
(() => {
  'use strict';

  const paths = {
    videos: 'dados/videos.json',
    articles: 'config/home-content.json',
    programs: 'config/catalog.json',
    downloads: 'config/catalog.json',
    services: 'config/services.json'
  };

  const titles = {
    videos: ['Vídeos', 'BIBLIOTECA DE VÍDEOS', 'Cadastre links do YouTube, Vimeo ou arquivos MP4.'],
    articles: ['Artigos', 'ARTIGOS E NOTÍCIAS', 'Gerencie os artigos exibidos na página inicial.'],
    programs: ['Programas', 'SISTEMAS E PROGRAMAS', 'Cadastre sistemas, ferramentas e páginas de acesso.'],
    downloads: ['Downloads', 'CENTRAL DE DOWNLOADS', 'Disponibilize instaladores, documentos e utilitários.'],
    services: ['Serviços', 'CATÁLOGO DE SERVIÇOS', 'Edite nomes, categorias, preços, ícones e descrições exibidos na página de serviços.']
  };

  const state = {
    videos: [],
    articles: [],
    programs: [],
    downloads: [],
    services: []
  };

  let active = 'videos';
  let editingIndex = -1;

  const $ = id => document.getElementById(id);

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  const defaults = {
    videos: {
      titulo: '',
      link: '',
      thumb: '',
      tipo: 'Tutorial',
      palavrasChave: []
    },

    articles: {
      title: '',
      category: 'Tecnologia',
      date: new Date().toISOString().slice(0, 10),
      image: '',
      summary: '',
      link: ''
    },

    programs: {
      name: '',
      category: 'Sistema',
      description: '',
      url: '',
      download: '',
      image: '',
      icon: 'fa-laptop-code',
      platform: 'windows',
      featured: true,
      palavrasChave: []
    },

    downloads: {
      name: '',
      category: 'Utilitário',
      description: '',
      url: '',
      platform: 'windows',
      image: '',
      version: '1.0',
      size: '',
      date: new Date().toISOString().slice(0, 10),
      featured: true,
      palavrasChave: []
    },

    services: {
      name: '',
      category: 'Suporte técnico',
      price: '0,00',
      icon: 'fa-screwdriver-wrench',
      image: '',
      description: '',
      note: ''
    }
  };

  const schema = {
    videos: [
      ['titulo', 'Título', 'text', 1],
      ['link', 'Link do vídeo (YouTube, Vimeo ou MP4)', 'url', 1],
      ['thumb', 'URL da miniatura', 'url'],
      ['tipo', 'Categoria', 'text', 1],
      ['palavrasChave', 'Palavras-chave (separadas por vírgula)', 'tags']
    ],

    articles: [
      ['title', 'Título', 'text', 1],
      ['category', 'Categoria', 'text', 1],
      ['date', 'Data', 'date'],
      ['image', 'URL da imagem', 'url'],
      ['summary', 'Resumo', 'textarea', 1],
      ['link', 'Link do artigo', 'url', 1]
    ],

    programs: [
      ['name', 'Nome do programa/sistema', 'text', 1],
      ['category', 'Categoria', 'text', 1],
      ['description', 'Descrição', 'textarea', 1],
      ['url', 'Link do artigo / página (Saiba mais)', 'url', 1],
      ['download', 'Link para download (opcional)', 'url'],
      ['image', 'URL da imagem de apresentação', 'url'],
      ['icon', 'Ícone Font Awesome (ex.: fa-laptop-code)', 'text'],
      ['platform', 'Plataforma', 'select'],
      ['featured', 'Exibir em destaque', 'checkbox'],
      ['palavrasChave', 'Palavras-chave para pesquisa (separadas por vírgula)', 'tags']
    ],

    downloads: [
      ['name', 'Nome do arquivo', 'text', 1],
      ['category', 'Categoria', 'text', 1],
      ['description', 'Descrição', 'textarea', 1],
      ['url', 'URL do arquivo para baixar', 'url', 1],
      ['platform', 'Plataforma', 'select'],
      ['image', 'Link da imagem de apresentação (opcional)', 'url'],
      ['version', 'Versão', 'text'],
      ['size', 'Tamanho (ex.: 25 MB)', 'text'],
      ['date', 'Data de publicação', 'date'],
      ['featured', 'Exibir em destaque', 'checkbox'],
      ['palavrasChave', 'Palavras-chave para pesquisa (separadas por vírgula)', 'tags']
    ],

    services: [
      ['name', 'Nome do serviço', 'text', 1],
      ['category', 'Categoria', 'text', 1],
      ['price', 'Preço (ex.: 120,00)', 'text', 1],
      ['icon', 'Ícone Font Awesome (ex.: fa-screwdriver-wrench)', 'text', 1],
      ['image', 'URL da imagem de apresentação', 'url'],
      ['description', 'Descrição', 'textarea', 1],
      ['note', 'Observação curta (opcional)', 'text']
    ]
  };

  // Identifica os campos responsáveis pelas imagens.
  function getImageField(type) {
    return type === 'videos' ? 'thumb' : 'image';
  }

  function normalizeData(type, data) {
    if (type === 'videos') {
      return Array.isArray(data) ? data : [];
    }

    if (type === 'articles') {
      return Array.isArray(data.articles) ? data.articles : [];
    }

    if (type === 'programs') {
      return Array.isArray(data.programs) ? data.programs : [];
    }

    if (type === 'downloads') {
      return Array.isArray(data.downloads) ? data.downloads : [];
    }

    if (type === 'services') {
      return Array.isArray(data) ? data : [];
    }

    return [];
  }

  async function loadInitial() {
    for (const [type, path] of Object.entries(paths)) {
      try {
        const response = await fetch(path, {
          cache: 'no-store'
        });

        if (!response.ok) throw Error();

        state[type] = normalizeData(type, await response.json());

      } catch {
        state[type] = [];
      }
    }

    updateCounts();
    render();
  }

  function updateCounts() {
    Object.keys(state).forEach(key => {
      $('count-' + key).textContent = state[key].length;
    });
  }

  // Atualiza a prévia da imagem no formulário.
  function updateImagePreview(value, fieldKey) {
    const preview = $('imagePreview-' + fieldKey);
    const image = $('imagePreviewElement-' + fieldKey);

    if (!preview || !image) return;

    const url = String(value || '').trim();

    if (!url) {
      image.removeAttribute('src');
      preview.hidden = true;
      return;
    }

    preview.hidden = true;

    image.onload = () => {
      preview.hidden = false;
    };

    image.onerror = () => {
      preview.hidden = true;
    };

    image.src = url;
  }

  // Renderiza a listagem dos conteúdos.
  function render() {
    const title = titles[active];

    $('sectionTitle').textContent = title[0];
    $('sectionEyebrow').textContent = title[1];
    $('sectionDescription').textContent = title[2];

    $('exportBtn').innerHTML =
      `<i class="fa-solid fa-file-arrow-down"></i> Baixar ${paths[active]}`;

    const query = $('itemSearch').value
      .trim()
      .toLocaleLowerCase('pt-BR');

    const list = state[active]
      .map((item, index) => ({
        ...item,
        _i: index
      }))
      .filter(item =>
        JSON.stringify(item)
          .toLocaleLowerCase('pt-BR')
          .includes(query)
      );

    $('itemCount').textContent =
      `${list.length} de ${state[active].length}`;

    const element = $('items');

    if (!list.length) {
      element.innerHTML = `
        <div class="empty">
          <i class="fa-regular fa-folder-open"></i>
          <b>${query ? 'Nenhum resultado' : 'Nenhum item cadastrado'}</b>
          <div>${query
            ? 'Tente outro termo de busca.'
            : 'Clique em “Adicionar” para começar.'}
          </div>
        </div>`;

      return;
    }

    element.innerHTML = list.map(item => {
      const name =
        item.titulo || item.title || item.name || 'Sem título';

      const subtitle = active === 'services'
        ? `${item.category || ''} · R$ ${item.price || ''}`
        : [
            item.tipo || item.category || item.link || item.url || '',
            ['programs', 'downloads'].includes(active)
              ? (item.platform === 'android' ? 'Android APK' : item.platform === 'windows' ? 'Windows' : '')
              : ''
          ].filter(Boolean).join(' · ');

      const image = item[getImageField(active)] || '';

      const icon = active === 'videos' ? 'fa-play'
        : active === 'articles' ? 'fa-newspaper'
        : active === 'programs' 
          ? (item.icon || 'fa-laptop-code')
        : active === 'services'
          ? (item.icon || 'fa-screwdriver-wrench')
          : 'fa-download';

      const thumbnail = image
        ? `
          <img
            class="item-thumb"
            src="${esc(image)}"
            alt="${esc(name)}"
            loading="lazy"
            onerror="this.outerHTML='<div class=&quot;item-thumb&quot; style=&quot;display:grid;place-items:center;color:#ff6b1a&quot;><i class=&quot;fa-solid ${esc(icon)}&quot;></i></div>'"
          >
        `
        : `
          <div class="item-thumb" style="display:grid;place-items:center;color:#ff6b1a">
            <i class="fa-solid ${esc(icon)}"></i>
          </div>
        `;

      return `
        <article class="item">
          ${thumbnail}

          <div class="item-info">
            <b>${esc(name)}</b>
            <small>${esc(subtitle)}</small>
          </div>

          <div class="item-actions">
            <button
              class="icon-btn"
              data-edit="${item._i}"
              aria-label="Editar ${esc(name)}"
              title="Editar">
              <i class="fa-solid fa-pen"></i>
            </button>

            <button
              class="icon-btn delete"
              data-delete="${item._i}"
              aria-label="Excluir ${esc(name)}"
              title="Excluir">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </article>`;
    }).join('');

    element.querySelectorAll('[data-edit]').forEach(button => {
      button.onclick = () =>
        openForm(Number(button.dataset.edit));
    });

    element.querySelectorAll('[data-delete]').forEach(button => {
      button.onclick = () =>
        removeItem(Number(button.dataset.delete));
    });
  }

  // Sugere termos de busca localmente, usando nome, categoria e descrição.
  // Não depende de serviços externos e nunca substitui palavras-chave já cadastradas.
  function suggestKeywords(item, type) {
    const source = [
      item.name || item.titulo || item.title || '',
      item.category || item.tipo || '',
      item.description || item.summary || ''
    ].join(' ');

    const normalize = value => String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR');

    const stopWords = new Set([
      'a','ao','aos','as','com','como','da','das','de','do','dos','e','em',
      'entre','é','para','por','que','se','sem','ser','sua','suas','um','uma',
      'uns','umas','no','na','nos','nas','ou','mais','muito','muitas','gratuito',
      'gratuita','gratuitos','gratuitas','ferramenta','ferramentas','programa',
      'programas','software','sistema','sistemas','utilitario','utilitarios'
    ]);

    const words = normalize(source)
      .replace(/[^a-z0-9+#.\s-]/g, ' ')
      .split(/[\s-]+/)
      .filter(word => word.length > 2 && !stopWords.has(word));

    const keywords = [];
    const add = value => {
      const term = String(value || '').trim();
      if (term && !keywords.some(existing => normalize(existing) === normalize(term))) {
        keywords.push(term);
      }
    };

    // Mantém expressões relevantes do nome e da categoria.
    add(item.name || item.titulo || item.title);
    add(item.category || item.tipo);
    words.forEach(add);

    // Expande alguns termos técnicos comuns para facilitar buscas por sinônimos.
    const dictionary = {
      'compactar': ['zip', 'rar', 'compactador', 'arquivos compactados', '7z'],
      'compactacao': ['zip', 'rar', 'compactador', '7z'],
      'extrair': ['descompactar', 'descompactador', 'zip', 'rar'],
      'remoto': ['acesso remoto', 'suporte remoto', 'controle remoto'],
      'acesso': ['acesso remoto', 'suporte remoto'],
      'video': ['multimidia', 'reprodutor de video'],
      'reprodutor': ['player', 'video', 'multimidia'],
      'planilha': ['excel', 'office', 'documentos'],
      'escritorio': ['office', 'word', 'excel', 'documentos'],
      'limpeza': ['otimizacao', 'manutencao', 'limpar computador'],
      'backup': ['copia de seguranca', 'restauracao'],
      'windows': ['pc', 'computador', 'utilitarios']
    };

    words.forEach(word => (dictionary[word] || []).forEach(add));

    // Palavras-chave curtas e úteis; limita para evitar listas excessivas.
    return keywords.slice(0, 18);
  }

  // Abre o formulário de cadastro ou edição.
  function openForm(index = -1) {
    editingIndex = index;

    const item = index < 0
      ? { ...defaults[active] }
      : { ...defaults[active], ...state[active][index] };

    // Sugere palavras-chave apenas quando o registro ainda não possui nenhuma.
    if (['videos', 'programs', 'downloads'].includes(active)) {
      const existingKeywords = Array.isArray(item.palavrasChave)
        ? item.palavrasChave
        : String(item.palavrasChave || '').split(',').map(value => value.trim()).filter(Boolean);
      if (!existingKeywords.length) {
        item.palavrasChave = suggestKeywords(item, active);
      }
    }

    const itemTitle = active === 'services'
      ? 'serviço'
      : titles[active][0].slice(0, -1);

    $('dialogTitle').textContent = index < 0
      ? 'Adicionar ' + itemTitle
      : 'Editar ' + (active === 'services' ? 'serviço' : 'item');

    $('fields').innerHTML = schema[active].map(
      ([key, label, type, required]) => {

        let value = item[key] ?? defaults[active][key] ?? '';

        if (key === 'palavrasChave') {
          value = Array.isArray(value)
            ? value.join(', ')
            : value;
        }

        const full =
          type === 'textarea' ||
          type === 'url' ||
          key === 'palavrasChave';

        let input = '';

        if (type === 'textarea') {
          input = `
            <textarea
              id="field-${key}"
              ${required ? 'required' : ''}>${esc(value)}</textarea>`;

        } else if (type === 'select' && key === 'platform') {
          input = `
            <select id="field-${key}" style="width:100%">
              <option value="windows" ${value === 'windows' ? 'selected' : ''}>Windows</option>
              <option value="android" ${value === 'android' ? 'selected' : ''}>Android (APK)</option>
            </select>`;

        } else if (type === 'checkbox') {
          input = `
            <input
              id="field-${key}"
              type="checkbox"
              ${value ? 'checked' : ''}
              style="width:18px;height:18px;align-self:flex-start">`;

        } else {
          input = `
            <input
              id="field-${key}"
              type="${type === 'tags' ? 'text' : type}"
              value="${esc(value)}"
              ${required ? 'required' : ''}
              ${type === 'url' ? 'inputmode="url"' : ''}>`;
        }

        // Cria a prévia para todos os campos de imagem.
        const isImageField =
          key === 'image' || key === 'thumb';

        const preview = isImageField
          ? `
            <div
              id="imagePreview-${key}"
              class="image-preview"
              hidden
              style="margin-top:12px">

              <span class="hint">Pré-visualização:</span>

              <img
                id="imagePreviewElement-${key}"
                alt="Pré-visualização da imagem"
                style="
                  display:block;
                  max-width:220px;
                  max-height:220px;
                  width:auto;
                  height:auto;
                  object-fit:contain;
                  border-radius:10px;
                  margin-top:8px;
                  border:1px solid rgba(255,255,255,.12);
                ">
            </div>`
          : '';

        const hint = key === 'palavrasChave'
          ? `<span class="hint">Sugestões automáticas a partir do nome e da descrição. Você pode editar os termos separados por vírgula.</span>
             <button type="button" class="btn-secondary keyword-suggest-btn" data-suggest-keywords style="margin-top:8px">
               <i class="fa-solid fa-wand-magic-sparkles"></i> Gerar sugestões novamente
             </button>`
          : isImageField
            ? '<span class="hint">Cole o endereço direto da imagem (JPG, PNG, WEBP etc.). Campo opcional.</span>'
            : '';

        return `
          <div class="field ${full ? 'full' : ''}">
            <label for="field-${key}">
              ${esc(label)}${required ? ' *' : ''}
            </label>

            ${input}
            ${hint}
            ${preview}
          </div>`;
      }
    ).join('');

    // Sugere termos conforme nome/descrição são preenchidos, mas respeita
    // palavras-chave existentes ou editadas manualmente.
    const suggestButton = $('fields').querySelector('[data-suggest-keywords]');
    const keywordField = $('field-palavrasChave');
    const nameField = $('field-name') || $('field-titulo') || $('field-title');
    const categoryField = $('field-category') || $('field-tipo');
    const descriptionField = $('field-description') || $('field-summary');
    let keywordManuallyEdited = Boolean(
      Array.isArray(item.palavrasChave) && item.palavrasChave.length
    );

    const refreshKeywordSuggestions = () => {
      if (!keywordField || keywordManuallyEdited) return;
      const suggested = suggestKeywords({
        name: nameField?.value || '',
        category: categoryField?.value || '',
        description: descriptionField?.value || ''
      }, active);
      keywordField.value = suggested.join(', ');
    };

    [nameField, categoryField, descriptionField].forEach(field => {
      if (field) field.addEventListener('input', refreshKeywordSuggestions);
    });

    if (keywordField) {
      keywordField.addEventListener('input', () => {
        keywordManuallyEdited = true;
      });
    }

    if (suggestButton) {
      suggestButton.addEventListener('click', () => {
        keywordManuallyEdited = false;
        refreshKeywordSuggestions();
      });
    }

    // Ativa a atualização automática da prévia.
    const imageFieldKey = getImageField(active);
    const imageField = $('field-' + imageFieldKey);

    if (imageField) {
      imageField.addEventListener('input', () => {
        updateImagePreview(
          imageField.value,
          imageFieldKey
        );
      });

      updateImagePreview(
        item[imageFieldKey] || '',
        imageFieldKey
      );
    }

    $('itemDialog').showModal();
  }

  // Próximo id numérico sequencial (maior id existente + 1).
  function nextNumericId(list) {
    const max = list.reduce((acc, item) => {
      const n = Number(item.id);
      return Number.isFinite(n) && n > acc ? n : acc;
    }, 0);

    return String(max + 1);
  }

  // Salva o conteúdo.
  function saveItem(event) { 
    event.preventDefault();

    const item = {
      ...(editingIndex < 0
        ? {}
        : state[active][editingIndex])
    };

    for (const [key, , type] of schema[active]) {
      const element = $('field-' + key);

      if (type === 'checkbox') {
        item[key] = element.checked;

      } else if (type === 'tags') {
        item[key] = element.value
          .split(',')
          .map(value => value.trim())
          .filter(Boolean);

      } else {
        item[key] = element.value.trim();
      }
    }

       if (!item.id) {
      item.id = active === 'articles'
        ? nextNumericId(state.articles)
        : String(Date.now());
    }

    if (editingIndex < 0) {
      state[active].unshift(item);
    } else {
      state[active][editingIndex] = item;
    }

    $('itemDialog').close();

    updateCounts();
    render();

    $('saveStatus').textContent =
      'Alterações locais atualizadas. Baixe o JSON para publicar.';
  }

  // Exclui um conteúdo.
  function removeItem(index) {
    const name =
      state[active][index]?.titulo ||
      state[active][index]?.title ||
      state[active][index]?.name ||
      'este item';

    if (!confirm(
      `Excluir “${name}”? Esta ação só será publicada quando você baixar e enviar o JSON ao GitHub.`
    )) return;

    state[active].splice(index, 1);

    updateCounts();
    render();
  }

  // Exporta os arquivos JSON.
  function exportData() {
    let data;
    const path = paths[active];

    if (active === 'videos') {
      data = state.videos.map((video, index) => ({
        ...video,
        id: String(video.id || index + 1)
      }));
    }

    if (active === 'services') {
      data = state.services;
    }

    if (active === 'articles') {
      const original = window.__siteMeta || {};

      data = {
        ...original,
        articles: state.articles
      };
    }

    if (active === 'programs' || active === 'downloads') {
      data = {
        site: {
          name: 'DM Informática',
          description: 'Tecnologia, ferramentas, tutoriais e suporte em um só lugar.',
          whatsapp: '5531999291567'
        },
        programs: state.programs,
        downloads: state.downloads
      };
    }

    const blob = new Blob(
      [JSON.stringify(data, null, 2) + '\n'],
      { type: 'application/json;charset=utf-8' }
    );

    const anchor = document.createElement('a');

    anchor.href = URL.createObjectURL(blob);
    anchor.download = path.split('/').pop();

    anchor.click();

    setTimeout(() => {
      URL.revokeObjectURL(anchor.href);
    }, 1000);

    $('saveStatus').textContent =
      `Arquivo ${path} baixado. Substitua-o no GitHub e faça commit.`;
  }

  // Eventos dos formulários.
  $('addBtn').onclick = () => openForm();

  $('itemForm').onsubmit = saveItem;

  $('closeDialog').onclick =
    $('cancelBtn').onclick = () => $('itemDialog').close();

  $('itemSearch').oninput = render;

  $('exportBtn').onclick = exportData;

  // Navegação entre categorias.
  document.querySelectorAll('[data-type]').forEach(button => {
    button.onclick = () => {
      active = button.dataset.type;

      document.querySelectorAll('[data-type]').forEach(tab => {
        tab.classList.toggle('active', tab === button);
      });

      $('itemSearch').value = '';

      render();
    };
  });

  // Descarta alterações locais.
  $('resetBtn').onclick = () => {
    if (confirm(
      'Descartar todas as alterações feitas nesta sessão e recarregar os arquivos do repositório?'
    )) {
      location.reload();
    }
  };

  // Importação de JSON.
  $('importBtn').onclick = () => $('importFile').click();

  $('importFile').onchange = async event => {
    const file = event.target.files[0];

    if (!file) return;

    try {
      const data = JSON.parse(await file.text());

      if (active === 'videos') {
        state.videos = normalizeData(active, data);

      } else if (active === 'articles') {
        state.articles = normalizeData(active, data);

        window.__siteMeta = {
          ...data,
          articles: undefined
        };

      } else {
        state[active] = normalizeData(active, data);

        if (data.programs) {
          state.programs = data.programs;
        }

        if (data.downloads) {
          state.downloads = data.downloads;
        }
      }

      updateCounts();
      render();

      $('saveStatus').textContent =
        'JSON importado para edição.';

    } catch {
      alert(
        'Não foi possível ler esse JSON. Confira o arquivo e tente novamente.'
      );
    }

    event.target.value = '';
  };

  loadInitial();

})();
