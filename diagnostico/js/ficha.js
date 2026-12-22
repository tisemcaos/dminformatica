const host = document.getElementById('procedure');
const id = new URLSearchParams(location.search).get('id');

fetch('data/diagnosticos.json')
    .then(r => r.json())
    .then(data => {
        const d = data.find(x => x.id === id);
        if (!d) throw Error('Ficha não encontrada');
        render(d);
    })
    .catch(e => host.innerHTML = `<div class="empty-state">${e.message}</div>`);

function esc(s = '') {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function list(title, icon, items) {
    if (!items?.length) return '';
    return `
        <section class="report-section">
            <h2><i class="fa-solid ${icon}"></i>${title}</h2>
            <ol class="step-list">
                ${items.map(x => `<li>${esc(typeof x === 'string' ? x : JSON.stringify(x))}</li>`).join('')}
            </ol>
        </section>
    `;
}

function render(d) {
    const causes = (d.causes || [])
        .map(x => `<article><h3>${esc(x.name)}</h3><p>${esc(x.detail)}</p></article>`)
        .join('');

    const interp = (d.interpretations || [])
        .map(x => `
            <article>
                <h3>${esc(x.result || 'Resultado')}</h3>
                <p><strong>Significado:</strong> ${esc(x.meaning || '')}</p>
                <p><strong>Próximo passo:</strong> ${esc(x.next || '')}</p>
            </article>
        `).join('');

    const refs = (d.references || [])
        .map(r => {
            const url = typeof r === 'string' ? r : (r.url || '');
            const title = typeof r === 'string' ? r : (r.title || url);
            const description = typeof r === 'string' ? '' : (r.description || '');
            if (!/^https?:\/\//i.test(url)) return '';
            return `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>${description ? `<small> — ${esc(description)}</small>` : ''}</li>`;
        })
        .filter(Boolean)
        .join('');

    host.innerHTML = `
        <a class="back-link" href="${d.moduleId === 'bipes' ? 'modulo.html' : `modulo.html?id=${encodeURIComponent(d.moduleId || 'placas-bios')}`}">← Voltar ao módulo</a>

        <div class="procedure-head">
			<span class="contact-eyebrow"><i class="fa-solid fa-satellite-dish"></i> ${esc(d.category)}</span>
            <h1>${esc(d.title)}</h1>
            <p>${esc(d.summary)}</p>
            <div class="procedure-meta">
                <span class="pill">Complexidade: ${esc(d.severity || 'A avaliar')}</span>
                <span class="pill">Tempo estimado: ${esc(d.time || '')}</span>
            </div>
        </div>

        <section class="report-section">
            <h2><i class="fa-solid fa-triangle-exclamation"></i>Defeitos e causas possíveis</h2>
            <div class="cause-list">${causes || '<p>Não informado.</p>'}</div>
        </section>

        ${list('Testes para identificar a causa', 'fa-magnifying-glass-chart', d.tests)}
        ${list('Procedimentos recomendados', 'fa-screwdriver-wrench', d.procedures || d.actions)}
        ${list('Ferramentas necessárias', 'fa-toolbox', d.tools)}

        ${interp ? `
            <section class="report-section">
                <h2><i class="fa-solid fa-code-branch"></i>Como interpretar os resultados</h2>
                <div class="cause-list">${interp}</div>
            </section>
        ` : ''}

        <section class="report-section">
            <h2><i class="fa-solid fa-circle-check"></i>Solução / encaminhamento</h2>
            <p>${esc(d.solution || d.conclusion || 'Aplique a correção somente após confirmar a causa.')}</p>
        </section>

        ${d.frequency ? `
            <section class="report-section">
                <h2><i class="fa-solid fa-chart-line"></i>Frequência</h2>
                <p>${esc(d.frequency.label || 'Não estabelecida')} — ${esc(d.frequency.basis || '')}</p>
            </section>
        ` : ''}

        ${d.cautions?.length ? `
            <section class="report-section warning-section">
                <h2><i class="fa-solid fa-shield-halved"></i>Cuidados importantes</h2>
                <ul>${d.cautions.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
            </section>
        ` : ''}

        ${refs ? `
            <section class="report-section">
                <h2><i class="fa-solid fa-book"></i>Fontes e documentação</h2>
                <ul>${refs}</ul>
            </section>
        ` : ''}

        ${d.video_search ? `
            <section class="report-section">
                <h2><i class="fa-brands fa-youtube"></i>Vídeos explicativos</h2>
                <a href="${esc(d.video_search)}" target="_blank" rel="noopener noreferrer">Abrir vídeo explicativo ↗</a>
            </section>
        ` : ''}

        <section class="report-section conclusion">
            <h2><i class="fa-solid fa-clipboard-check"></i>Conclusão técnica</h2>
            <p>${esc(d.conclusion || 'Registre os testes e evidências antes de concluir.')}</p>
        </section>

        <div class="print-row">
            <button class="btn ghost" onclick="window.print()"><i class="fa-solid fa-print"></i> Imprimir / salvar PDF</button>
        </div>
    `;
}