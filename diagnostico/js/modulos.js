let mods = [];
let diags = [];
const grid = document.getElementById('moduleGrid');
const search = document.getElementById('moduleSearch');

Promise.all([
    fetch('data/modulos.json').then(r => r.json()),
    fetch('data/diagnosticos.json').then(r => r.json())
]).then(([m, d]) => {
    mods = m;
    diags = d;
    render();
}).catch(() => grid.textContent = 'Não foi possível carregar os módulos.');

function render() {
    const q = norm(search.value);

    grid.innerHTML = mods
        .filter(m => norm([m.title, m.description, m.scope, ...m.keywords].join(' ')).includes(q))
        .map(m => {
            const n = diags.filter(d => d.moduleId === m.id).length;
            const href = m.id === 'bipes'
                ? 'bipes.html'
                : `modulo.html?id=${encodeURIComponent(m.id)}`;

            return `
                <a class="module-card" href="${href}">
                    <i class="fa-solid ${esc(m.icon)}"></i>
                    <h3>${esc(m.title)}</h3>
                    <p>${esc(m.description)}</p>
                    <small>${n} ficha(s) · Explorar módulo <i class="fa-solid fa-arrow-right"></i></small>
                </a>
            `;
        }).join('') || '<div class="empty-state">Nenhum módulo corresponde à pesquisa.</div>';
}

search.addEventListener('input', render);

function norm(s) {
    return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function esc(s = '') {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}