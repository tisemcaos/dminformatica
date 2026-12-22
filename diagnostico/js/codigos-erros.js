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
            x.category,
            x.code,
            x.title,
            x.meaning,
            x.possibleCauses,
            x.tests,
            x.solution
        ].join(' ')).includes(q));

        count.textContent = `${rows.length} de ${data.length} código(s)`;

        list.innerHTML = rows.map(x => `
            <article class="catalog-card error-card">
                <div class="catalog-card-head">
                    <span class="catalog-icon"><i class="fa-solid fa-triangle-exclamation"></i></span>
                    <div>
                        <span class="error-category">${esc(x.category)}</span>
                        <h2>${esc(x.code)}</h2>
                    </div>
                </div>
                <p><b>Significado:</b> ${esc(x.meaning)}</p>
                <p><b>Causas possíveis:</b> ${esc(x.possibleCauses)}</p>
                <p><b>Testes:</b> ${esc(x.tests)}</p>
                <div class="catalog-caution"><b>Orientação:</b> ${esc(x.solution)}</div>
                <small class="scope-note">${esc(x.scope)}</small>
                <a class="catalog-reference" href="${esc(x.reference)}" target="_blank" rel="noopener noreferrer">Consultar documentação de referência <i class="fa-solid fa-arrow-up-right-from-square"></i></a>
            </article>
        `).join('') || '<div class="empty-state"><h2>Nenhum código encontrado</h2><p>Pesquise pelo código, fabricante, categoria ou parte da mensagem.</p></div>';
    }

    search.addEventListener('input', render);

    fetch('data/codigos-erros.json')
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
            list.innerHTML = `<div class="empty-state"><h2>Não foi possível carregar os códigos</h2><p>${esc(e.message)}. Verifique se data/codigos-erros.json foi publicado.</p></div>`;
        });
})();