(() => {
    'use strict';

    const list = document.getElementById('catalogList');
    const search = document.getElementById('catalogSearch');
    const count = document.getElementById('catalogCount');
    let data = [];

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));

    const norm = s => String(s ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    function render() {
        const q = norm(search.value);
        const rows = data.filter(x => norm([
            x.name,
            x.description,
            x.platform,
            x.category,
            x.caution
        ].join(' ')).includes(q));

        count.textContent = `${rows.length} de ${data.length} ferramenta(s)`;

        list.innerHTML = rows.map(x => `
            <article class="catalog-card">
                <div class="catalog-card-head">
                    <span class="catalog-icon"><i class="fa-solid fa-screwdriver-wrench"></i></span>
                    <div>
                        <h2>${esc(x.name)}</h2>
                        <small>${esc(x.category)} · ${esc(x.platform)}</small>
                    </div>
                </div>
                <p>${esc(x.description)}</p>
                <div class="catalog-caution"><b>Cuidados:</b> ${esc(x.caution)}</div>
                <a class="btn primary catalog-link" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Site oficial / baixar <i class="fa-solid fa-arrow-up-right-from-square"></i></a>
            </article>
        `).join('') || '<div class="empty-state"><h2>Nenhuma ferramenta encontrada</h2><p>Tente outro termo, categoria ou sistema operacional.</p></div>';
    }

    search.addEventListener('input', render);

    fetch('data/ferramentas.json')
        .then(r => {
            if (!r.ok) throw Error('HTTP ' + r.status);
            return r.json();
        })
        .then(d => {
            data = d;
            render();
        })
        .catch(e => {
            count.textContent = '';
            list.innerHTML = `<div class="empty-state"><h2>Não foi possível carregar o catálogo</h2><p>${esc(e.message)}. Verifique se data/ferramentas.json foi publicado.</p></div>`;
        });
})();