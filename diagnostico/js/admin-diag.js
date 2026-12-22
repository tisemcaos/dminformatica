(() => {
    const gate = document.getElementById('adminGate');
    const area = document.getElementById('adminArea');
    const form = document.getElementById('pinForm');
    const editor = document.getElementById('jsonEditor');
    const status = document.getElementById('status');
    const key = 'dm_diag_admin_session';
    const PIN = '34581199';

    function enter() {
        gate.hidden = true;
        area.hidden = false;
        load();
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        if (document.getElementById('pin').value === PIN) {
            sessionStorage.setItem(key, '1');
            enter();
        } else {
            document.getElementById('pinError').textContent = 'PIN incorreto.';
        }
    });

    if (sessionStorage.getItem(key) === '1') enter();

    document.getElementById('logout').addEventListener('click', () => {
        sessionStorage.removeItem(key);
        location.reload();
    });

    async function load() {
        try {
            const r = await fetch('data/diagnosticos.json');
            if (!r.ok) throw Error();
            editor.value = JSON.stringify(await r.json(), null, 2);
            status.textContent = 'JSON publicado carregado.';
        } catch (e) {
            status.textContent = 'Não foi possível carregar o JSON. Importe um arquivo para começar.';
        }
    }

    document.getElementById('loadBtn').addEventListener('click', load);

    document.getElementById('validateBtn').addEventListener('click', () => {
        try {
            const v = JSON.parse(editor.value);
            if (!Array.isArray(v)) throw Error('A raiz deve ser uma lista (array).');
            status.textContent = `JSON válido. ${v.length} diagnóstico(s) encontrado(s).`;
        } catch (e) {
            status.textContent = 'JSON inválido: ' + e.message;
        }
    });

    document.getElementById('importFile').addEventListener('change', async e => {
        const f = e.target.files[0];
        if (!f) return;
        try {
            editor.value = JSON.stringify(JSON.parse(await f.text()), null, 2);
            status.textContent = 'Arquivo importado. Valide antes de exportar.';
        } catch (err) {
            status.textContent = 'Falha na importação: ' + err.message;
        }
        e.target.value = '';
    });

    document.getElementById('downloadBtn').addEventListener('click', () => {
        try {
            const data = JSON.parse(editor.value);
            if (!Array.isArray(data)) throw Error('A raiz deve ser uma lista.');
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'diagnosticos.json';
            a.click();
            URL.revokeObjectURL(url);
            status.textContent = 'Arquivo preparado para publicação.';
        } catch (e) {
            status.textContent = 'Não foi possível exportar: ' + e.message;
        }
    });
})();
