(() => {
  const WHATSAPP = '5531999291567';
  const grid = document.querySelector('#servicesGrid');
  const search = document.querySelector('#servicesSearch');
  const count = document.querySelector('#servicesCount');
  const categorySelect = document.querySelector('#serviceCategories');
  let services = [];
  let activeCategory = 'Todos';

  const money = value => 'R$ ' + value;
  const waLink = service => {
    const msg = `Olá! Tenho interesse no serviço: ${service.name}. Valor informado: ${money(service.price)}. Gostaria de mais informações e confirmar disponibilidade/valor final.`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  };

  function loadCategories() {
    // As opções são montadas diretamente dos valores únicos da propriedade "category"
    // existentes no arquivo services.json.
    const categories = [...new Set(
      services
        .map(service => (service.category || '').trim())
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, 'pt-BR'));

    categorySelect.innerHTML = [
      '<option value="Todos">Todas as categorias</option>',
      ...categories.map(category =>
        `<option value="${category.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')}">${category.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</option>`
      )
    ].join('');
  }

  function render() {
    const query = (search.value || '').trim().toLocaleLowerCase('pt-BR');
    const filtered = services.filter(service => {
      const matchesCategory = activeCategory === 'Todos' || service.category === activeCategory;
      const searchable = `${service.name || ''} ${service.category || ''} ${service.description || ''} ${service.note || ''}`.toLocaleLowerCase('pt-BR');
      return matchesCategory && searchable.includes(query);
    });

    count.textContent = `${filtered.length} ${filtered.length === 1 ? 'serviço encontrado' : 'serviços encontrados'}`;

    grid.innerHTML = filtered.length ? filtered.map(service => `
      <article class="service-card">
        <a class="service-card-main" href="${waLink(service)}" target="_blank" rel="noopener noreferrer" aria-label="Consultar ${service.name} pelo WhatsApp">
          <div class="service-card-top">
            <span class="service-icon"><i class="fa-solid ${service.icon || 'fa-screwdriver-wrench'}"></i></span>
            <span class="service-arrow"><i class="fa-solid fa-arrow-up-right-from-square"></i></span>
          </div>
          <span class="service-category">${service.category || ''}</span>
          <h2>${service.name || ''}</h2>
          <p>${service.description || ''}</p>
          ${service.note ? `<span class="service-note"><i class="fa-solid fa-circle-info"></i> ${service.note}</span>` : ''}
          <div class="service-card-bottom">
            <span class="service-price-label">Valor informado</span>
            <strong>R$ ${service.price || ''}</strong>
          </div>
          <span class="service-cta"><i class="fa-brands fa-whatsapp"></i> Consultar pelo WhatsApp</span>
        </a>
      </article>`).join('') : `
      <div class="services-empty">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h2>Nenhum serviço encontrado</h2>
        <p>Tente outro termo ou selecione uma categoria diferente.</p>
        <button type="button" id="clearServiceFilters">Limpar filtros</button>
      </div>`;

    const clear = document.querySelector('#clearServiceFilters');
    if (clear) {
      clear.addEventListener('click', () => {
        search.value = '';
        activeCategory = 'Todos';
        categorySelect.value = 'Todos';
        render();
      });
    }
  }

  categorySelect.addEventListener('change', () => {
    activeCategory = categorySelect.value || 'Todos';
    render();
  });
  search.addEventListener('input', render);

  document.querySelectorAll('[data-quick-category]').forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.quickCategory;
      categorySelect.value = activeCategory;
      document.querySelector('#servicesCatalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
      render();
    });
  });

  fetch('config/services.json')
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data)) throw new Error('O arquivo services.json precisa conter uma lista de serviços.');
      services = data;
      loadCategories();
      render();
    })
    .catch(error => {
      console.error('Erro ao carregar services.json:', error);
      count.textContent = 'Não foi possível carregar os serviços.';
      grid.innerHTML = `
        <div class="services-empty">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Erro ao carregar o catálogo</h2>
          <p>Verifique se o arquivo services.json está na mesma pasta de servicos.html.</p>
        </div>`;
    });
})();