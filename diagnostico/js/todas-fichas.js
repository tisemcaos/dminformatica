const list = document.getElementById('ficheList');
const searchInput = document.getElementById('ficheSearch');
const moduleFilter = document.getElementById('moduleFilter');
const count = document.getElementById('ficheCount');
let fiches = [];
let modules = [];

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}
function normalize(value = '') {
    return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
function searchableText(fiche) {
    return [
        fiche.title, fiche.summary, fiche.category, fiche.moduleId,
        ...(fiche.keywords || []),
        ...(fiche.causes || []).flatMap(cause => [cause.name, cause.detail]),
        ...(fiche.tests || []), ...(fiche.actions || []), ...(fiche.procedures || []),
        ...(fiche.tools || []), fiche.solution, fiche.conclusion
    ].join(' ');
}
function render() {
    const query = normalize(searchInput.value);
    const selectedModule = moduleFilter.value;
    const filtered = fiches.filter(fiche => {
        const moduleMatches = !selectedModule || fiche.moduleId === selectedModule;
        const queryMatches = !query || normalize(searchableText(fiche)).includes(query);
        return moduleMatches && queryMatches;
    }).sort((a, b) => String(a.title).localeCompare(String(b.title), 'pt-BR'));

    count.innerHTML = `<strong>${filtered.length}</strong> de ${fiches.length} ficha(s) técnica(s)`;
    list.innerHTML = filtered.length ? filtered.map(fiche => {
        const module = modules.find(item => item.id === fiche.moduleId);
        return `<a class="diagnostic-card" href="ficha.html?id=${encodeURIComponent(fiche.id)}">
            <span class="ico"><i class="fa-solid ${escapeHtml(fiche.icon || 'fa-file-medical')}"></i></span>
            <span>
                <h2>${escapeHtml(fiche.title)}</h2>
                <p>${escapeHtml(fiche.summary || '')}</p>
                <small>${escapeHtml(module?.title || fiche.category || 'Ficha técnica')}</small>
                <b>Ver ficha completa <i class="fa-solid fa-arrow-right"></i></b>
            </span>
        </a>`;
    }).join('') : `<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i>
        <h2>Nenhuma ficha encontrada</h2>
        <p>Altere o termo pesquisado ou selecione outro módulo.</p></div>`;
}
Promise.all([
    fetch('data/diagnosticos.json').then(response => {
        if (!response.ok) throw new Error('Não foi possível carregar as fichas técnicas.');
        return response.json();
    }),
    fetch('data/modulos.json').then(response => {
        if (!response.ok) throw new Error('Não foi possível carregar os módulos.');
        return response.json();
    })
]).then(([diagnostics, moduleData]) => {
    fiches = diagnostics;
    modules = moduleData;
    modules.slice().sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')).forEach(module => {
        const option = document.createElement('option');
        option.value = module.id;
        option.textContent = module.title;
        moduleFilter.appendChild(option);
    });
    render();
}).catch(error => {
    count.textContent = error.message;
    list.innerHTML = '<div class="empty-state">Atualize a página ou tente novamente mais tarde.</div>';
});
searchInput.addEventListener('input', render);
moduleFilter.addEventListener('change', render);
