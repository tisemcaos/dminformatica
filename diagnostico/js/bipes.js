const amiRows = [
    {
        code: "1 curto",
        en: "Memory refresh timer error",
        meaning: "Erro no temporizador de atualização da memória",
        detail: "Falha de inicialização relacionada ao circuito/controle de atualização da memória; tabela histórica AMI."
    },
    {
        code: "2 curtos",
        en: "Parity error",
        meaning: "Erro de paridade",
        detail: "Erro de paridade detectado durante a verificação de memória."
    },
    {
        code: "3 curtos",
        en: "Main memory read/write test error",
        meaning: "Erro no teste de leitura/gravação da memória principal",
        detail: "Falha detectada durante teste de memória; pode envolver módulo, slot, controlador ou placa."
    },
    {
        code: "4 curtos",
        en: "System timer failure",
        meaning: "Falha no temporizador do sistema",
        detail: "Falha relacionada ao temporizador do sistema/placa-mãe."
    },
    {
        code: "5 curtos",
        en: "Process error",
        meaning: "Erro relacionado ao processador",
        detail: "A tabela histórica AMI descreve 'process error'; não comprova CPU fisicamente danificada."
    },
    {
        code: "6 curtos",
        en: "Keyboard controller BAT test error",
        meaning: "Erro no teste BAT do controlador de teclado",
        detail: "Falha no controlador de teclado ou circuito associado."
    },
    {
        code: "7 curtos",
        en: "General exception error",
        meaning: "Erro de exceção geral",
        detail: "Exceção detectada durante a inicialização; investigar plataforma e firmware."
    },
    {
        code: "8 curtos",
        en: "Display memory error",
        meaning: "Erro na memória de vídeo",
        detail: "Falha detectada na memória de vídeo, conforme a tabela histórica AMI."
    },
    {
        code: "9 curtos",
        en: "ROM BIOS checksum error",
        meaning: "Erro de checksum da ROM BIOS",
        detail: "Inconsistência na verificação da ROM/firmware."
    },
    {
        code: "10 curtos",
        en: "CMOS shutdown read/write error",
        meaning: "Erro de leitura/gravação do CMOS",
        detail: "Falha de leitura/gravação no registro CMOS."
    },
    {
        code: "11 curtos",
        en: "Cache memory bad",
        meaning: "Falha na memória cache",
        detail: "A tabela histórica AMI associa o código à cache."
    }
];

const results = document.getElementById('beepResults');
const table = document.getElementById('amiTable');
const search = document.getElementById('beepSearch');
const type = document.getElementById('beepType');

const specific = [
    {
        type: 'uefi',
        code: '5 longos',
        title: 'Sem reconhecimento de gráficos — ASRock AM1/FM2/FM2+',
        detail: 'Caso específico documentado pela ASRock. Alguns processadores AMD dessas famílias não possuem gráficos integrados; pode ser necessária VGA dedicada.',
        test: 'Confirmar modelo da CPU e presença de iGPU; verificar GPU dedicada e alimentação conforme o manual.',
        source: 'https://www.asrock.com/support/faq.asp?k=beep'
    },
    {
        type: 'uefi',
        code: '3 longos',
        title: 'Memória ausente — tabela AMI UEFI ASRock',
        detail: 'Na tabela UEFI apresentada pela ASRock: ausência de memória = 3 bipes longos e debug code 53.',
        test: 'Conferir manual do modelo e testar memória/slots de forma segura.',
        source: 'https://www.asrock.com/support/faq.asp?k=beep'
    }
];

function norm(s) {
    return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function card(code, title, detail, tag, extra = '') {
    return `<article class="beep-card"><span class="tag">${tag}</span><div class="code">${code}</div><h3>${title}</h3><p>${detail}</p>${extra}</article>`;
}

function render() {
    const q = norm(search.value.trim());
    const filter = type.value;
    let out = '';

    if (filter === 'all' || filter === 'ami') {
        out += amiRows
            .filter(r => !q || norm([r.code, r.en, r.meaning, r.detail, 'ami bios clássica']).join(' ').includes(q))
            .map(r => card(
                r.code,
                r.meaning,
                r.detail,
                'AMI BIOS clássica · referência histórica',
                `<small>Descrição original: ${r.en}</small>`
            ))
            .join('');
    }

    if (filter === 'all' || filter === 'uefi') {
        out += specific
            .filter(r => !q || norm([r.code, r.title, r.detail, r.test, 'asrock uefi']).join(' ').includes(q))
            .map(r => card(
                r.code,
                r.title,
                r.detail,
                'Caso específico · ASRock',
                `<p><strong>Teste:</strong> ${r.test}</p><a href="${r.source}" target="_blank" rel="noopener">Fonte oficial</a>`
            ))
            .join('');
    }

    results.innerHTML = out || '<div class="info-panel">Nenhum padrão correspondente. Tente “4 curtos”, “5 longos” ou informe fabricante/modelo.</div>';
}

table.innerHTML = amiRows
    .map(r => card(
        r.code,
        r.meaning,
        r.detail,
        'AMI BIOS clássica',
        `<small>Descrição original: ${r.en}</small>`
    ))
    .join('');

search.addEventListener('input', render);
type.addEventListener('change', render);
render();