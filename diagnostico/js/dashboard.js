fetch('data/diagnosticos.json')
    .then(r => r.json())
    .then(data => {
        document.getElementById('stats').innerHTML = `
            <div class="stat"><strong><i class="fa-solid fa-clipboard-list"></i> ${data.length}</strong><span>Fichas técnicas</span></div>
            <div class="stat"><strong><i class="fa-solid fa-tags"></i> ${data.reduce((n, d) => n + (d.causes || []).length, 0)}</strong><span>Causas catalogadas</span></div>
            <div class="stat"><strong><i class="fa-solid fa-file-circle-check"></i> ${data.reduce((n, d) => n + (d.tests || []).length, 0)}</strong><span>Testes documentados</span></div>
        `;
    })
    .catch(() => {
        document.getElementById('stats').textContent = 'Não foi possível carregar os indicadores.';
    });