// Catálogo centralizado: config/services.json
let produtos = [];

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

const corpoItens = document.getElementById("itensBody");

function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

// Aceita preços numéricos (ex.: 29.9) e textos no padrão brasileiro (ex.: "29,90").
function converterPreco(valor) {
    if (typeof valor === "number") {
        return Number.isFinite(valor) ? valor : 0;
    }

    const normalizado = String(valor ?? "")
        .trim()
        .replace(/\s/g, "")
        .replace(/^R\$/i, "")
        .replace(/\./g, "")
        .replace(",", ".");

    const numero = Number(normalizado);
    return Number.isFinite(numero) ? numero : 0;
}

async function carregarCatalogo() {
    try {
        const resposta = await fetch("config/services.json", { cache: "no-store" });

        if (!resposta.ok) {
            throw new Error(`Não foi possível carregar config/services.json (HTTP ${resposta.status}).`);
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados)) {
            throw new Error("O arquivo config/services.json precisa conter uma lista de itens.");
        }

        produtos = dados
            .filter(item => item && String(item.name ?? "").trim())
            .map(item => ({
                nome: String(item.name).trim(),
                preco: converterPreco(item.price),
                categoria: String(item.category ?? "")
            }));

        if (!produtos.length) {
            throw new Error("Nenhum serviço ou produto válido foi encontrado no catálogo.");
        }

        adicionarItem();
    } catch (erro) {
        console.error("Erro ao carregar o catálogo do orçamento:", erro);
        const aviso = document.createElement("p");
        aviso.className = "aviso-catalogo";
        aviso.textContent = "Não foi possível carregar config/services.json. Verifique o caminho do arquivo e execute a página por um servidor local.";
        aviso.style.cssText = "padding:12px;color:#b45309;background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;margin:12px 0;";
        corpoItens?.parentElement?.before(aviso);

        // Mantém a possibilidade de inserir itens manualmente mesmo sem o catálogo.
        adicionarItem();
    }
}

function adicionarItem(nomeInicial = "", quantidadeInicial = 1, precoInicial = 0) {
    const linha = document.createElement("tr");

    const opcoes = produtos.map(produto =>
        `<option value="${escapar(produto.nome)}">${escapar(produto.nome)} — ${moeda.format(produto.preco)}</option>`
    ).join("");

    linha.innerHTML = `
        <td>
            <input class="quantidade" type="number"
                min="1" step="1" value="${quantidadeInicial}">
        </td>

        <td>
            <select class="produto">
                <option value="">Selecione um serviço ou produto...</option>
                ${opcoes}
                <option value="__personalizado__">Outro / personalizado</option>
            </select>
            <input class="personalizado" type="text"
                placeholder="Descrição personalizada"
                style="display:none">
        </td>

        <td>
            <input class="valor" type="number"
                min="0" step="0.01" value="${Number(precoInicial || 0).toFixed(2)}">
        </td>

        <td>
            <output class="total-item">${moeda.format(0)}</output>
        </td>

        <td class="no-print">
            <button type="button" class="remover"
                title="Remover item" aria-label="Remover item">×</button>
        </td>
    `;

    corpoItens.appendChild(linha);

    const seletor = linha.querySelector(".produto");
    const campoPersonalizado = linha.querySelector(".personalizado");
    const campoValor = linha.querySelector(".valor");

    if (nomeInicial) {
        const existe = produtos.find(p => p.nome === nomeInicial);
        if (existe) {
            seletor.value = nomeInicial;
            campoValor.value = existe.preco.toFixed(2);
        } else {
            seletor.value = "__personalizado__";
            campoPersonalizado.style.display = "block";
            campoPersonalizado.value = nomeInicial;
        }
    }

    // No menu aberto, exibe nome + preço; no campo fechado, somente o nome.
    const mostrarOpcoesComPreco = () => {
        [...seletor.options].forEach(opcao => {
            const produtoOpcao = produtos.find(p => p.nome === opcao.value);
            if (produtoOpcao) opcao.textContent = `${produtoOpcao.nome} — ${moeda.format(produtoOpcao.preco)}`;
        });
    };
    const mostrarSelecaoSomenteNome = () => {
        [...seletor.options].forEach(opcao => {
            const produtoOpcao = produtos.find(p => p.nome === opcao.value);
            if (produtoOpcao) opcao.textContent = produtoOpcao.nome;
        });
    };
    seletor.addEventListener("focus", mostrarOpcoesComPreco);
    seletor.addEventListener("blur", mostrarSelecaoSomenteNome);

    seletor.addEventListener("change", () => {
        const produto = produtos.find(p => p.nome === seletor.value);
        if (produto) seletor.selectedOptions[0].textContent = produto.nome;

        if (seletor.value === "__personalizado__") {
            campoPersonalizado.style.display = "block";
            campoPersonalizado.focus();
        } else {
            campoPersonalizado.style.display = "none";
            campoPersonalizado.value = "";

            if (produto) {
                campoValor.value = produto.preco.toFixed(2);
            }
        }

        atualizarTotais();
    });

    linha.querySelectorAll("input").forEach(campo => {
        campo.addEventListener("input", atualizarTotais);
    });

    linha.querySelector(".remover").addEventListener("click", () => {
        linha.remove();
        atualizarTotais();
    });

    atualizarTotais();
}

function atualizarTotais() {
    let subtotal = 0;
    document.querySelectorAll("#itensBody tr").forEach(linha => {
        const quantidade = Math.max(0, Number(linha.querySelector(".quantidade").value) || 0);
        const valor = Math.max(0, Number(linha.querySelector(".valor").value) || 0);
        const totalItem = quantidade * valor;
        linha.querySelector(".total-item").textContent = moeda.format(totalItem);
        subtotal += totalItem;
    });

    const descontoTotal = Math.min(subtotal, Math.max(0, Number(document.getElementById("descontoValor").value) || 0));
    const campoPercentual = document.getElementById("descontoPercentual");
    if (document.activeElement !== campoPercentual) {
        campoPercentual.value = subtotal > 0 ? (descontoTotal / subtotal * 100).toFixed(2) : "0";
    }
    document.getElementById("subtotal").textContent = moeda.format(subtotal);
    document.getElementById("total").textContent = moeda.format(Math.max(0, subtotal - descontoTotal));
    atualizarPix(Math.max(0, subtotal - descontoTotal));
}

function sincronizarDesconto(origem) {
    const subtotal = [...document.querySelectorAll("#itensBody tr")].reduce((s, linha) => {
        return s + Math.max(0, Number(linha.querySelector(".quantidade").value) || 0) * Math.max(0, Number(linha.querySelector(".valor").value) || 0);
    }, 0);
    const pct = document.getElementById("descontoPercentual");
    const val = document.getElementById("descontoValor");
    if (origem === "percentual") {
        const p = Math.min(100, Math.max(0, Number(pct.value) || 0));
        val.value = (subtotal * p / 100).toFixed(2);
    } else {
        const v = Math.min(subtotal, Math.max(0, Number(val.value) || 0));
        pct.value = subtotal > 0 ? (v / subtotal * 100).toFixed(2) : "0";
    }
    atualizarTotais();
}

function dataAtual() {
    const agora = new Date();
    const local = new Date(
        agora.getTime() - agora.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 10);
}

function proximoNumeroNota() {
    const chave = "dm_orcamento_ultima_nota";
    let ultimo = Number(localStorage.getItem(chave));
    if (!Number.isFinite(ultimo) || ultimo < 2200) ultimo = 2199;
    const atual = ultimo + 1;
    localStorage.setItem(chave, String(atual));
    return atual;
}

function limparOrcamento() {
    if (!confirm("Deseja limpar os registros deste orçamento?")) return;
    document.querySelectorAll("#cliente, #endereco, #cidade, #cep, #telefone, #celular, #email, #marca, #acessorios, #observacoes, #dataSaida").forEach(c => c.value = "");
    document.getElementById("estado").value = "MG";
    document.getElementById("tipoEquipamento").value = "Desktop";
    document.getElementById("numeroNota").value = proximoNumeroNota();
    document.getElementById("dataEntrada").value = dataAtual();
    definirDataSaida();
    document.getElementById("descontoPercentual").value = "0";
    document.getElementById("descontoValor").value = "0";
    document.getElementById("tipoOrcamento").checked = true;
    document.getElementById("tipoOS").checked = false;
    document.getElementById("pix").checked = true;
    ["dinheiro", "cartao", "outro"].forEach(id => { const c=document.getElementById(id); if(c)c.checked=false; });
    document.querySelector('input[name="via"][value="cliente"]').checked = true;
    corpoItens.innerHTML = "";
    adicionarItem();
    carregarCidades("MG");
    atualizarTotais();
}

function definirDataSaida() {
    const entrada = document.getElementById("dataEntrada").value || dataAtual();
    const data = new Date(`${entrada}T12:00:00`);
    data.setDate(data.getDate() + 3);
    document.getElementById("dataSaida").value = `${data.getFullYear()}-${String(data.getMonth()+1).padStart(2,"0")}-${String(data.getDate()).padStart(2,"0")}`;
}

async function carregarCidades(uf) {
    const campo = document.getElementById("cidade");
    campo.disabled = true;
    campo.innerHTML = '<option value="">Carregando cidades...</option>';
    try {
        const resp = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${encodeURIComponent(uf)}/municipios`);
        if (!resp.ok) throw new Error("Falha ao consultar IBGE");
        const cidades = await resp.json();
        campo.innerHTML = '<option value="">Selecione a cidade...</option>' + cidades.map(c => `<option>${escapar(c.nome)}</option>`).join("");
        campo.disabled = false;
    } catch (e) {
        campo.innerHTML = '<option value="">Não foi possível carregar. Altere a UF para tentar novamente.</option>';
    }
}

// PIX EMV / BR Code: CRC16-CCITT (0x1021), conforme padrão PIX.
function crc16(payload) {
    let crc = 0xFFFF;
    for (let i = 0; i < payload.length; i++) {
        crc ^= payload.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
}
function emv(id, value) { return id + String(value.length).padStart(2, "0") + value; }
function gerarPayloadPix(valor) {
    const chave = "01609930673";
    const nome = "DOUGLAS MOREIRA DIAS";
    const cidade = "BELO HORIZONTE";
    const gui = emv("00", "br.gov.bcb.pix") + emv("01", chave);
    const merchant = emv("26", gui) + emv("52", "0000") + emv("53", "986") + emv("54", valor.toFixed(2)) + emv("58", "BR") + emv("59", nome) + emv("60", cidade);
    const adicional = emv("05", "***");
    const payload = emv("00", "01") + emv("01", "11") + merchant + emv("62", adicional) + "6304";
    return payload + crc16(payload);
}
let qrInstancia = null;
function atualizarPix(valor) {
    const pixSelecionado = document.getElementById("pix")?.checked;
    const painel = document.getElementById("painelPix");
    if (!painel) return;
    painel.style.display = pixSelecionado ? "block" : "none";
    if (!pixSelecionado) return;
    const area = document.getElementById("qrCodePix");
    const status = document.getElementById("pixStatus");
    area.innerHTML = "";
    if (valor <= 0) {
        area.textContent = "Adicione itens para gerar o PIX";
        status.textContent = "O QR Code será gerado com o valor total do orçamento.";
        return;
    }
    if (typeof QRCode === "undefined") {
        area.textContent = "Biblioteca de QR Code indisponível";
        status.textContent = "Verifique sua conexão com a internet.";
        return;
    }
    const payload = gerarPayloadPix(valor);
    qrInstancia = new QRCode(area, { text: payload, width: 150, height: 150, correctLevel: QRCode.CorrectLevel.M });
    status.textContent = `PIX de ${moeda.format(valor)} · Douglas Moreira Dias`;
}

document.getElementById("descontoPercentual").addEventListener("input", () => sincronizarDesconto("percentual"));
document.getElementById("descontoValor").addEventListener("input", () => sincronizarDesconto("valor"));
document.getElementById("dataEntrada").addEventListener("change", definirDataSaida);
document.getElementById("estado").addEventListener("change", e => carregarCidades(e.target.value));
document.querySelectorAll('input[name="pg"]').forEach(c => c.addEventListener("change", atualizarTotais));

document.getElementById("dataEntrada").value = dataAtual();
document.getElementById("numeroNota").value = (() => {
    const ultimo = Number(localStorage.getItem("dm_orcamento_ultima_nota"));
    if (Number.isFinite(ultimo) && ultimo >= 2200) return ultimo;
    localStorage.setItem("dm_orcamento_ultima_nota", "2200");
    return 2200;
})();
definirDataSaida();
carregarCidades("MG");
carregarCatalogo();


// QR Code de acesso ao site, posicionado no cabeçalho.
(() => {
    const area = document.getElementById("qrCodeSite");
    if (!area || typeof QRCode === "undefined") return;
    new QRCode(area, {
        text: "https://tisemcaos.github.io/dminformatica/",
        width: 76,
        height: 76,
        correctLevel: QRCode.CorrectLevel.H
    });
})();

// Fundo animado de partículas no padrão visual do site DM Informática.
(() => {
    const canvas = document.getElementById("particlesCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let pontos = [];
    function redimensionar() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        pontos = Array.from({length: Math.min(85, Math.floor(window.innerWidth / 15))}, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            r: Math.random() * 1.8 + .6,
            v: Math.random() * .45 + .15
        }));
    }
    function animar() {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        ctx.fillStyle = "#ff6b1a";
        for (const p of pontos) {
            ctx.globalAlpha = .45 + Math.random() * .45;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
            p.y -= p.v;
            if (p.y < -4) { p.y = window.innerHeight + 4; p.x = Math.random() * window.innerWidth; }
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(animar);
    }
    redimensionar(); window.addEventListener("resize", redimensionar); animar();
})();
