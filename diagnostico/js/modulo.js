let mods = [];
let all = [];
const id = new URLSearchParams(location.search).get('id');
const host = document.getElementById('moduleHero');
const list = document.getElementById('moduleDiagnostics');
const filter = document.getElementById('moduleFilter');
const count = document.getElementById('moduleCount');

Promise.all([
    fetch('data/modulos.json').then(r => r.json()),
    fetch('data/diagnosticos.json').then(r => r.json())
]).then(([m, d]) => {
    mods = m;
    all = d;
    const mod = mods.find(x => x.id === id);
    if (!mod) throw Error('Módulo não encontrado.');
    document.title = mod.title + ' | DM Diagnóstico Pro';
    host.innerHTML = `
		<span class="contact-eyebrow"><i class="fa-solid fa-satellite-dish"></i> MÓDULO DE DIAGNÓSTICO</span>
        <h1><i class="fa-solid ${esc(mod.icon)}"></i> ${esc(mod.title)}</h1>
        <p>${esc(mod.description)}</p>
        <p><strong>Escopo:</strong> ${esc(mod.scope)}</p>
    `;
    render();
}).catch(e => host.textContent = e.message);

filter.addEventListener('input', render);

function render() {
    const mod = mods.find(x => x.id === id);
    if (!mod) return;

    const q = norm(filter.value);
    const rows = all.filter(d =>
        d.moduleId === id &&
        norm([
            d.title,
            d.summary,
            d.category,
            ...(d.keywords || []),
            ...(d.causes || []).map(x => x.name + ' ' + x.detail),
            ...(d.tests || []),
            ...(d.actions || []),
            ...(d.procedures || []),
            ...(d.tools || []),
            d.solution
        ].join(' ')).includes(q)
    );

    count.innerHTML = `<strong>${rows.length} diagnóstico(s)</strong> neste módulo`;

    list.innerHTML = rows.map(d => `
        <a class="diagnostic-card" href="ficha.html?id=${encodeURIComponent(d.id)}">
            <span class="ico"><i class="fa-solid fa-file-medical"></i></span>
            <span>
                <h3>${esc(d.title)}</h3>
                <p>${esc(d.summary)}</p>
                <small>${esc(d.severity || 'Complexidade variável')} · ${esc(d.time || '')}</small>
                <b>Ver sintomas, causas, testes e soluções →</b>
            </span>
        </a>
    `).join('') || '<div class="empty-state">Nenhuma ficha encontrada neste módulo.</div>';
}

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