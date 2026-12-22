let all = [];
const input = document.getElementById('search');
const list = document.getElementById('diagnosticList');
const summary = document.getElementById('resultSummary');
const params = new URLSearchParams(location.search);

fetch('data/diagnosticos.json')
    .then(r => {
        if (!r.ok) throw Error('Falha ao carregar a biblioteca');
        return r.json();
    })
    .then(data => {
        all = data;
        if (params.get('q')) input.value = params.get('q');
        if (input.value.trim()) search();
        else summary.innerHTML = '<p>Digite um sintoma para consultar a biblioteca técnica.</p>';
    })
    .catch(e => summary.textContent = e.message);

document.getElementById('searchForm').addEventListener('submit', e => {
    e.preventDefault();
    search();
});

document.querySelectorAll('[data-query]').forEach(b => b.addEventListener('click', () => {
    input.value = b.dataset.query;
    search();
}));

function norm(s) {
    return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function score(d, q) {
    const nq = norm(q);
    const tokens = nq.split(' ').filter(t => t.length > 1);
    const title = norm(d.title);
    const alltext = norm([
        d.title,
        d.summary,
        d.category,
        d.moduleId,
        ...(d.keywords || []),
        ...(d.causes || []).map(x => x.name + ' ' + x.detail),
        ...(d.tests || []),
        ...(d.actions || []),
        ...(d.procedures || []),
        ...(d.tools || []),
        d.solution,
        d.conclusion
    ].join(' '));

    let n = 0;
    if (title.includes(nq)) n += 12;
    if ((d.keywords || []).some(k => norm(k) === nq)) n += 10;
    if (alltext.includes(nq)) n += 7;
    for (const t of tokens) {
        if (title.includes(t)) n += 3;
        else if (alltext.includes(t)) n += 1;
    }
    return n;
}

function search() {
    const q = input.value.trim();
    if (!q) {
        summary.innerHTML = '<p>Digite um sintoma para consultar a biblioteca técnica.</p>';
        list.innerHTML = '';
        return;
    }

    const ranked = all
        .map(d => ({ ...d, _score: score(d, q) }))
        .filter(d => d._score > 0)
        .sort((a, b) => b._score - a._score);

    summary.innerHTML = `
        <strong>${ranked.length} resultado(s)</strong> para “${escapeHtml(q)}”
        <small>Os resultados são correspondências da biblioteca, não um diagnóstico definitivo.</small>
        ${/bipe|beep|apita/i.test(q) ? '<p><a class="btn ghost" href="bipes.html">Abrir módulo completo de Bipes da BIOS / POST →</a></p>' : ''}
    `;

    list.innerHTML = ranked.length
        ? ranked.map(d => `
            <a class="diagnostic-card search-result" href="ficha.html?id=${encodeURIComponent(d.id)}">
                <span class="ico"><i class="fa-solid fa-file-medical"></i></span>
                <span>
                    <h3>${escapeHtml(d.title)}</h3>
                    <p>${escapeHtml(d.summary)}</p>
                    <small>${escapeHtml(d.category)} · ${escapeHtml(d.time || '')}</small>
                    <b>Ver causas, testes e procedimentos <i class="fa-solid fa-arrow-right"></i></b>
                </span>
            </a>
        `).join('')
        : '<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i><h2>Nenhuma ficha encontrada</h2><p>Tente descrever o sintoma de outra forma ou use termos mais curtos, como “sem vídeo”, “3 bipes” ou “não liga”.</p></div>';
}

function escapeHtml(s = '') {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}