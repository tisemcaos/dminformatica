
document.addEventListener('DOMContentLoaded', async () => {
  // Aparência do botão de download (ícone) nos cards de programas.
  if (!document.getElementById('program-download-button-style')) {
    const style = document.createElement('style');
    style.id = 'program-download-button-style';
    style.textContent = `
      .catalog-card-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .catalog-card-actions .catalog-action {
        flex: 1;
        min-width: 0;
      }
      .catalog-download-icon {
        width: 44px;
        height: 44px;
        flex: 0 0 44px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        border: 1px solid rgba(46, 190, 120, .7);
        background: linear-gradient(135deg, #16834f, #0e6039);
        color: #fff;
        text-decoration: none;
        font-size: 1.05rem;
        transition: transform .2s ease, box-shadow .2s ease, filter .2s ease;
      }
      .catalog-download-icon:hover {
        transform: translateY(-2px);
        filter: brightness(1.12);
        box-shadow: 0 5px 18px rgba(22, 131, 79, .3);
      }
      .catalog-download-icon:focus-visible {
        outline: 2px solid #fff;
        outline-offset: 3px;
      }
    `;
    document.head.appendChild(style);
  }

  const type = window.DM_CATALOG_TYPE || 'downloads';
  const grid = document.getElementById('catalogGrid');
  const search = document.getElementById('catalogSearch');
  const count = document.getElementById('catalogCount');
  const categorySelect = document.getElementById('catalogCategories');

  let items = [];
  let activeCategory = '';

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

  try {
    const response = await fetch('config/catalog.json', {
      cache: 'no-store'
    });

    if (!response.ok) throw Error();

    const data = await response.json();
    items = data[type] || [];

    // Nos programas, mantém os cadastros mais recentes no início da lista.
    if (type === 'programs') {
      items.sort((a, b) => {
        const idA = Number(a.id);
        const idB = Number(b.id);
        if (Number.isFinite(idA) && Number.isFinite(idB)) return idB - idA;
        return String(b.id || '').localeCompare(String(a.id || ''), 'pt-BR', { numeric: true });
      });
    }

    if (categorySelect) {
      const categories = [...new Set(
        items.map(item => String(item.category || '').trim()).filter(Boolean)
      )].sort((a, b) => a.localeCompare(b, 'pt-BR'));

      categorySelect.innerHTML =
        '<option value="">Todas as categorias</option>' +
        categories.map(category =>
          `<option value="${esc(category)}">${esc(category)}</option>`
        ).join('');
    }

  } catch {
    grid.innerHTML = `
      <div class="catalog-empty">
        Não foi possível carregar o catálogo.
        Tente novamente mais tarde.
      </div>
    `;

    count.textContent = 'Erro ao carregar';
    return;
  }

  // Normaliza acentos e caixa para que a busca funcione com nomes,
  // categorias, descrições, palavras-chave e termos com/sem acento.
  const normalize = value => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();

  function render() {
    const query = normalize(search?.value || '');

    const filtered = items.filter(item => {
      const keywordFields = [
        item.palavrasChave,
        item.palavras_chave,
        item.keywords,
        item.tags
      ];

      const searchableText = [
        item.name,
        item.category,
        item.description,
        item.version,
        item.size,
        item.id,
        ...keywordFields.flatMap(value =>
          Array.isArray(value) ? value : (value ? [value] : [])
        )
      ].filter(Boolean).join(' ');

      const matchesSearch = !query || normalize(searchableText).includes(query);
      const matchesCategory = !activeCategory ||
        normalize(item.category) === normalize(activeCategory);

      return matchesSearch && matchesCategory;
    });

    count.textContent = `${filtered.length} ${
      filtered.length === 1
        ? 'item disponível'
        : 'itens disponíveis'
    }`;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="catalog-empty">
          Nenhum item encontrado.
          Tente outro termo de busca.
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(item => {
      const url = item.url || '#';
      const name = item.name || 'Item sem nome';

      // Ícone padrão para todos os itens.
      const icon = item.icon || 'fa-laptop-code';

      // Imagem opcional cadastrada no catálogo.
      const image = item.image || '';

      // Imagem com ícone de fallback.
      const visual = `
        <div class="catalog-thumb-wrapper">

          <div class="catalog-thumb-icon">
            <i class="fa-solid ${esc(icon)}"></i>
          </div>

          ${image ? `
            <img
              src="${esc(image)}"
              alt="Imagem de ${esc(name)}"
              loading="lazy"
              onerror="this.remove()"
            >
          ` : ''}

        </div>
      `;

      const category = item.category || (
        type === 'programs'
          ? 'Programa'
          : 'Arquivo'
      );

      // Identificação da plataforma (Windows ou Android), quando cadastrada.
      const platform = String(item.platform || '').trim().toLowerCase();
      const platformBadge = platform === 'android'
        ? '<span class="catalog-platform catalog-platform-android"><i class="fa-brands fa-android" aria-hidden="true"></i> Android</span>'
        : platform === 'windows'
          ? '<span class="catalog-platform catalog-platform-windows"><i class="fa-brands fa-windows" aria-hidden="true"></i> Windows</span>'
          : '';

      const actionText = type === 'programs'
        ? 'Saiba mais'
        : 'Baixar arquivo';

      const actionIcon = type === 'programs'
        ? 'fa-arrow-up-right-from-square'
        : 'fa-download';

      return `
        <article class="catalog-card">

          ${visual}

          <div class="catalog-info">

            <div class="catalog-card-tags">
              <span class="category">
                ${esc(category)}
              </span>
              ${platformBadge}
            </div>

            <h2>${esc(name)}</h2>

            <p>
              ${esc(
                item.description ||
                'Consulte o link para mais informações.'
              )}
            </p>

            <div class="meta">
              ${item.version
                ? 'Versão ' + esc(item.version) + ' · '
                : ''
              }
              ${esc(item.size || '')}
            </div>

            <div class="catalog-card-actions">
              <a
                class="catalog-action"
                href="${esc(url)}"
                ${url !== '#'
                  ? 'target="_blank" rel="noopener noreferrer"'
                  : ''
                }
              >
                ${actionText}
                <i class="fa-solid ${actionIcon}"></i>
              </a>

              ${type === 'programs' && String(item.download || '').trim()
                ? `
                  <a
                    class="catalog-download-icon"
                    href="${esc(String(item.download).trim())}"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Baixar ${esc(name)}"
                    aria-label="Baixar ${esc(name)}">
                    <i class="fa-solid fa-download" aria-hidden="true"></i>
                  </a>
                `
                : ''
              }
            </div>

          </div>

        </article>
      `;
    }).join('');
  }

  search.addEventListener('input', render);

  if (categorySelect) {
    categorySelect.addEventListener('change', () => {
      activeCategory = categorySelect.value;
      render();
    });
  }

  render();
});
