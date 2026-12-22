(() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const STORAGE_KEY = 'dm_page_generator_drafts_v1';
    let catalogData = null;
    let catalogLoading = false;
    let editingProgramUrl = '';
    let slugTouched = false;

    const fields = [
        'title', 'slug', 'category', 'version', 'description', 'intro',
        'body', 'image', 'video', 'features', 'buttonText', 'buttonUrl',
        'download', 'icon', 'platform', 'featured'
    ];

    const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));

    const slugify = value => String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const readForm = () => Object.fromEntries(fields.map(key => [
        key,
        key === 'featured' ? $(key).checked : $(key).value.trim()
    ]));

    function getVideoEmbed(url) {
        try {
            const u = new URL(url);
            let id = '';
            if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
            else if (u.hostname.includes('youtube.com')) {
                id = u.searchParams.get('v') ||
                    (u.pathname.includes('/embed/') ? u.pathname.split('/embed/')[1] : '');
            }
            if (id) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id.split('&')[0])}`;
            if (u.hostname.includes('youtube-nocookie.com') && u.pathname.includes('/embed/')) return u.href;
            if (u.hostname.includes('drive.google.com') && /\/file\/d\/[^/]+\/preview/.test(u.pathname)) return u.href;
        } catch (_) {}
        return '';
    }

    function makePage(data) {
        const title = esc(data.title);
        const description = esc(data.description);
        const intro = esc(data.intro);

        const titleWords = String(data.title || '').trim().split(/\s+/);
        const titleMarkup = titleWords.length > 1
            ? `${esc(titleWords.slice(0, -1).join(' '))} <span>${esc(titleWords[titleWords.length - 1])}</span>`
            : `<span>${title}</span>`;

        const paragraphs = data.body
            .split(/\n\s*\n/)
            .map(p => p.trim())
            .filter(Boolean)
            .map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
            .join('\n');

        const features = data.features.split('\n').map(x => x.trim()).filter(Boolean);
        const featureBlock = features.length
            ? `<section class="features"><h2>Principais funcionalidades</h2><ul>${features.map(x => `<li><i class="fa-solid fa-circle-check"></i>${esc(x)}</li>`).join('')}</ul></section>`
            : '';

        const imageBlock = data.image
            ? `<figure class="cover"><img src="${esc(data.image)}" alt="${title}" loading="lazy"></figure>`
            : '';

        const embed = getVideoEmbed(data.video);
        const videoBlock = embed
            ? `<section class="video"><h2>Vídeo demonstrativo</h2><div class="video-frame"><iframe src="${embed}" title="Vídeo demonstrativo de ${title}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></section>`
            : (data.video
                ? `<p class="video-link"><a class="btn btn-secondary" href="${esc(data.video)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-play"></i> Assistir vídeo</a></p>`
                : '');

        const mainButton = data.buttonUrl
            ? `<a class="btn btn-primary" href="${esc(data.buttonUrl)}" target="_blank" rel="noopener noreferrer">${esc(data.buttonText || 'Acessar link')} <i class="fa-solid fa-arrow-up-right-from-square"></i></a>`
            : '';

        const downloadButton = data.download
            ? `<a class="btn btn-download" href="${esc(data.download)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-download"></i> Baixar programa</a>`
            : '';

        const buttons = mainButton || downloadButton
            ? `<div class="actions">${mainButton}${downloadButton}</div>`
            : '';

        const icon = /^[a-z0-9-]+$/i.test(data.icon) ? data.icon : 'fa-laptop-code';

        return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${description}"><meta name="theme-color" content="#050505"><title>${title} | DM Informática</title><link rel="icon" href="../img/logo.png"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
<style>
:root{--orange:#ff6b1a;--green:#25d366;--bg:#050505;--panel:rgba(18,18,18,.88);--muted:#a0a0a0}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 50% 0,rgba(255,107,26,.12),transparent 42%),var(--bg);color:#fff;font:16px/1.7 'Segoe UI',Arial,sans-serif;min-height:100vh}.top{height:76px;display:flex;align-items:center;justify-content:space-between;padding:12px max(22px,calc((100% - 1120px)/2));border-bottom:1px solid #ffffff15;background:#080808d9;position:sticky;top:0;backdrop-filter:blur(14px);z-index:3}.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800}.brand img{width:42px;height:42px;object-fit:contain}.brand small{display:block;color:#aaa;font-size:10px;letter-spacing:.12em}.back{color:#ffb184;text-decoration:none;font-size:13px;font-weight:700}.wrap{width:min(1000px,calc(100% - 36px));margin:42px auto 70px}.hero,.content{background:var(--panel);border:1px solid #ffffff14;border-radius:22px;backdrop-filter:blur(14px);box-shadow:0 16px 45px #0007}.hero{padding:clamp(25px,5vw,54px);text-align:center}.kicker{display:inline-flex;gap:8px;align-items:center;border:1px solid #ff6b1a55;background:#ff6b1a18;color:#ff985e;border-radius:30px;padding:6px 14px;font-size:11px;font-weight:800;letter-spacing:.1em}.hero h1{font-size:clamp(30px,5vw,48px);line-height:1.15;margin:20px 0 12px}.hero h1 span{color:var(--orange)}.hero h1 i{color:var(--orange);font-size:.8em}.hero .lead{max-width:720px;margin:auto;color:#c5c5c5;font-size:17px}.cover{margin:28px auto 0;max-width:850px}.cover img{width:100%;max-height:420px;object-fit:cover;border-radius:15px;border:1px solid #ffffff20}.content{margin-top:22px;padding:clamp(23px,4vw,42px)}.content h2{font-size:23px;margin:0 0 16px;color:#fff}.content p{color:#c8c8c8;margin:0 0 16px}.features,.video{margin-top:30px;padding-top:25px;border-top:1px solid #ffffff16}.features ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.features li{background:#ffffff08;border:1px solid #ffffff12;padding:12px;border-radius:10px;color:#ddd}.features li i{color:var(--green);margin-right:9px}.video-frame{position:relative;aspect-ratio:16/9;background:#000;border-radius:14px;overflow:hidden}.video-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:12px 20px;border-radius:30px;text-decoration:none;font-weight:800;font-size:13px;transition:.2s}.btn:hover{transform:translateY(-2px);filter:brightness(1.1)}.btn-primary{background:var(--orange);color:#fff}.btn-download{background:#147b4a;color:#fff}.btn-secondary{background:#252525;color:#fff;border:1px solid #ffffff25}.foot{text-align:center;color:#777;font-size:12px;margin-top:30px}.foot span{color:var(--orange)}@media(max-width:600px){.top{padding:10px 14px}.back{font-size:11px}.wrap{margin-top:22px}.features ul{grid-template-columns:1fr}.actions .btn{width:100%}}
</style></head><body>
<header class="top"><a class="brand" href="../index.html"><img src="../img/logo.png" alt="DM Informática"><span>DM Informática<small>TECNOLOGIA QUE SIMPLIFICA</small></span></a><a class="back" href="../programas.html"><i class="fa-solid fa-arrow-left"></i> Voltar aos programas</a></header>
<main class="wrap"><section class="hero"><span class="kicker"><i class="fa-solid ${esc(icon)}"></i> ${esc(data.category || 'PROGRAMA')}</span><h1>${titleMarkup}</h1><p class="lead">${intro}</p>${imageBlock}</section>
<section class="content"><h2>Sobre o programa</h2>${paragraphs}${featureBlock}${videoBlock}${buttons}</section>
<footer class="foot">© 2027 DM Informática <span><i class="fa-solid fa-fade fa-code"></i> </span>Todos os direitos reservados</footer></main>
<script>document.querySelectorAll('a[target="_blank"]').forEach(a=>a.rel='noopener noreferrer');</script></body></html>`;
    }

    function updatePreview() {
        const data = readForm();
        $('previewFrame').srcdoc = makePage(data);
    }

    function setStatus(message, type = '') {
        const el = $('status');
        el.textContent = message;
        el.className = 'status' + (type ? ' ' + type : '');
    }

    function downloadFile(name, content, type = 'text/html;charset=utf-8') {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    function catalogSummary(data) {
        const programs = Array.isArray(data.programs) ? data.programs.length : 0;
        const downloads = Array.isArray(data.downloads) ? data.downloads.length : 0;
        return { programs, downloads };
    }

    function catalogLoadedMessage(data, sourceName) {
        const counts = catalogSummary(data);
        const importedAt = new Date().toLocaleString('pt-BR');
        return `Catálogo carregado: ${sourceName} · ${counts.programs} programa(s) · ${counts.downloads} download(s) · ${importedAt}.`;
    }

    async function loadCatalog() {
        catalogLoading = true;
        setStatus('Carregando automaticamente config/catalog.json...', '');

        // O endereço relativo funciona tanto na raiz do domínio quanto em projetos
        // publicados em subpastas no GitHub Pages.
        const candidates = [
            new URL('config/catalog.json', document.baseURI).href,
            new URL('./config/catalog.json', document.baseURI).href
        ];
        let lastError = null;

        // Abrir o HTML diretamente pelo Explorador (file://) bloqueia fetch por
        // segurança do navegador. Nesse caso, a importação manual é necessária.
        if (window.location.protocol === 'file:') {
            catalogLoading = false;
            setStatus('O carregamento automático não funciona quando gerador.html é aberto diretamente pelo computador (file://). Abra o site pelo GitHub Pages ou por um servidor local; alternativamente, use “Importar catalog.json”.', 'error');
            return;
        }

        for (const url of [...new Set(candidates)]) {
            try {
                const response = await fetch(url, { cache: 'no-store' });
                if (!response.ok) throw new Error(`Resposta HTTP ${response.status} ao acessar ${url}`);
                const data = await response.json();
                if (!data || !Array.isArray(data.programs)) {
                    throw new Error('O JSON encontrado não possui uma lista "programs" válida.');
                }
                catalogData = data;
                catalogLoading = false;
                setStatus(catalogLoadedMessage(data, 'config/catalog.json'), 'success');
                renderCatalogPages();
                return;
            } catch (error) {
                lastError = error;
            }
        }

        catalogLoading = false;
        setStatus(`Não foi possível carregar config/catalog.json automaticamente. ${lastError?.message || 'Verifique se o arquivo existe nesse caminho.'} Você ainda pode importar o arquivo manualmente.`, 'error');
    }

    function importCatalogFile(file) {
        if (!file) return;
        setStatus(`Lendo ${file.name}...`, '');
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const data = JSON.parse(reader.result);
                if (!data || !Array.isArray(data.programs)) {
                    throw new Error('O arquivo não possui uma lista "programs" válida.');
                }
                catalogData = data;
                setStatus(catalogLoadedMessage(data, file.name), 'success');
                renderCatalogPages();
            } catch (error) {
                catalogData = null;
                setStatus(`Não foi possível importar ${file.name}: ${error.message}`, 'error');
            }
        };
        reader.onerror = () => {
            catalogData = null;
            setStatus(`Falha ao ler ${file.name}. Tente selecionar o arquivo novamente.`, 'error');
        };
        reader.readAsText(file, 'UTF-8');
    }

    function renderCatalogPages() {
        const button = $('importPageBtn');
        if (!button) return;
        const programs = Array.isArray(catalogData?.programs) ? catalogData.programs : [];
        button.disabled = programs.length === 0;
        if (!programs.length) {
            $('editPageHelp').textContent = 'Carregue o catalog.json para que o gerador consiga identificar qual programa será atualizado.';
        } else {
            $('editPageHelp').textContent = `Catálogo pronto: ${programs.length} programa(s). Clique em “Importar HTML da página” e escolha o arquivo correspondente dentro da pasta paginas/.`;
        }
    }

    function setFormData(data) {
        fields.forEach(key => {
            if (key === 'featured') $(key).checked = !!data[key];
            else $(key).value = data[key] ?? '';
        });
        slugTouched = true;
        updatePreview();
    }

    function extractPageData(fileText, catalogItem, pageFileName) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(fileText, 'text/html');
        const q = selector => doc.querySelector(selector);

        const titleNode = q('.hero h1') || q('main h1') || q('h1');
        if (!titleNode) throw new Error('Não encontrei o título (h1) no HTML importado.');
        const title = titleNode.textContent.trim();

        const kicker = q('.hero .kicker');
        const category = kicker ? kicker.textContent.trim() : (catalogItem.category || '');
        const intro = (q('.hero .lead') || {}).textContent?.trim() || '';
        const description = q('meta[name="description"]')?.getAttribute('content') || catalogItem.description || '';
        const image = q('.cover img')?.getAttribute('src') || q('.hero img')?.getAttribute('src') || catalogItem.image || '';

        const content = q('.content');
        const paragraphs = content
            ? Array.from(content.querySelectorAll(':scope > p'))
                .filter(p => !p.closest('.video-link'))
                .map(p => p.innerText || p.textContent)
                .map(t => t.trim())
                .filter(Boolean)
            : [];

        const features = content
            ? Array.from(content.querySelectorAll('.features li')).map(li => li.textContent.trim())
            : [];

        const frame = content?.querySelector('.video iframe');
        const videoLink = content?.querySelector('.video-link a');
        let video = frame?.getAttribute('src') || videoLink?.getAttribute('href') || '';
        if (video && video.includes('youtube-nocookie.com/embed/')) {
            const match = video.match(/youtube-nocookie\.com\/embed\/([^?]+)/);
            if (match) video = `https://www.youtube.com/watch?v=${match[1]}`;
        }

        const mainButton = content?.querySelector('.actions .btn-primary');
        const downloadButton = content?.querySelector('.actions .btn-download');
        const mainText = mainButton ? mainButton.textContent.replace(/↗|arrow-up-right-from-square/gi, '').trim() : '';
        const mainUrl = mainButton?.getAttribute('href') || '';
        const download = downloadButton?.getAttribute('href') || catalogItem.download || '';

        const iconClass = kicker?.querySelector('i')?.className || '';
        const icon = iconClass.split(/\s+/)
            .filter(c => c.startsWith('fa-') && c !== 'fa-solid' && c !== 'fa-fade')[0] ||
            catalogItem.icon || 'fa-laptop-code';

        const url = catalogItem.url || '';
        const slugFromUrl = url.split('/').pop()?.replace(/\.html?$/i, '') ||
            pageFileName.replace(/\.html?$/i, '');

        return {
            title,
            slug: slugFromUrl || slugify(title),
            category,
            version: catalogItem.version || '',
            description,
            intro,
            body: paragraphs.join('\n\n'),
            image,
            video,
            features: features.join('\n'),
            buttonText: mainText,
            buttonUrl: mainUrl,
            download,
            icon,
            platform: catalogItem.platform || 'windows',
            featured: catalogItem.featured !== false
        };
    }

    function inferGithubRepository() {
        const manual = $('githubRepo')?.value.trim();
        if (manual) {
            const cleaned = manual
                .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
                .replace(/\.git$/i, '')
                .replace(/^\/+|\/+$/g, '');
            const parts = cleaned.split('/').filter(Boolean);
            if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
            throw new Error('Informe o repositório no formato usuario/repositorio.');
        }

        const host = window.location.hostname;
        if (!host.endsWith('.github.io')) {
            throw new Error('Não consegui identificar o repositório automaticamente. Informe usuario/repositorio no campo “Repositório GitHub”.');
        }

        const owner = host.slice(0, -'.github.io'.length);
        const pathParts = window.location.pathname.split('/').filter(Boolean);
        const repo = pathParts.length ? pathParts[0] : `${owner}.github.io`;
        return `${owner}/${repo}`;
    }

    async function loadPublishedPages() {
        const select = $('publishedPages');
        const editButton = $('editSelectedPageBtn');
        const refreshButton = $('refreshPagesBtn');

        select.disabled = true;
        editButton.disabled = true;
        refreshButton.disabled = true;
        select.innerHTML = '<option value="">Consultando GitHub...</option>';

        try {
            const repo = inferGithubRepository();
            setStatus(`Consultando ${repo}/paginas no GitHub...`, '');

            const response = await fetch(`https://api.github.com/repos/${repo}/contents/paginas`, {
                headers: { 'Accept': 'application/vnd.github+json' },
                cache: 'no-store'
            });

            if (!response.ok) {
                if (response.status === 404) throw new Error(`A pasta paginas/ não foi encontrada no repositório ${repo}, ou o repositório não está público.`);
                if (response.status === 403) throw new Error('O GitHub limitou temporariamente as consultas da API. Aguarde um pouco e tente novamente.');
                throw new Error(`GitHub respondeu com HTTP ${response.status}.`);
            }

            const files = await response.json();
            const pages = Array.isArray(files)
                ? files.filter(file => file.type === 'file' && /\.html?$/i.test(file.name))
                : [];

            pages.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { numeric: true }));

            if (!pages.length) {
                select.innerHTML = '<option value="">Nenhuma página HTML encontrada</option>';
                setStatus(`Nenhum arquivo HTML encontrado em ${repo}/paginas.`, 'error');
                return;
            }

            window.dmPublishedPages = pages;
            select.innerHTML = '<option value="">Selecione uma página...</option>' +
                pages.map(file => `<option value="${esc(file.name)}">${esc(file.name)}</option>`).join('');
            select.disabled = false;
            setStatus(`${pages.length} página(s) encontrada(s) em ${repo}/paginas. Selecione uma para editar.`, 'success');
        } catch (error) {
            select.innerHTML = '<option value="">Não foi possível carregar as páginas</option>';
            setStatus(error.message, 'error');
        } finally {
            refreshButton.disabled = false;
        }
    }

    async function importSelectedPublishedPage() {
        const fileName = $('publishedPages').value;
        if (!fileName) {
            setStatus('Selecione uma página na lista antes de clicar em Editar.', 'error');
            return;
        }

        if (!Array.isArray(catalogData?.programs) || catalogData.programs.length === 0) {
            setStatus('Carregue primeiro o catalog.json para que a edição atualize o cadastro correto do programa.', 'error');
            return;
        }

        const page = (window.dmPublishedPages || []).find(file => file.name === fileName);
        if (!page) {
            setStatus('Não encontrei os dados dessa página. Clique em “Buscar páginas no GitHub” novamente.', 'error');
            return;
        }

        const button = $('editSelectedPageBtn');
        button.disabled = true;

        try {
            setStatus(`Baixando ${fileName} do GitHub...`, '');
            const response = await fetch(page.download_url, { cache: 'no-store' });
            if (!response.ok) throw new Error(`Não foi possível baixar o HTML (HTTP ${response.status}).`);
            const html = await response.text();

            const normalizedName = fileName.toLocaleLowerCase('pt-BR');
            const matchingEntries = catalogData.programs.filter(item => {
                const catalogFile = String(item.url || '').split(/[?#]/)[0].split('/').pop();
                let decoded = catalogFile;
                try { decoded = decodeURIComponent(catalogFile); } catch (_) {}
                return decoded.toLocaleLowerCase('pt-BR') === normalizedName;
            });

            if (matchingEntries.length > 1) {
                throw new Error(`Há mais de um programa no catalog.json apontando para ${fileName}. Corrija as URLs duplicadas antes de editar.`);
            }

            const item = matchingEntries[0] || {
                name: fileName.replace(/\.html?$/i, ''),
                url: `paginas/${fileName}`,
                category: '',
                description: '',
                image: '',
                icon: 'fa-laptop-code',
                featured: true
            };

            if (!matchingEntries.length) {
                setStatus(`A página foi baixada, mas não existe um cadastro correspondente no catalog.json. Ela será carregada como novo item; confira os campos antes de gerar.`, '');
            }

            const data = extractPageData(html, item, fileName);
            editingProgramUrl = matchingEntries.length ? (item.url || '') : '';
            setFormData(data);
            if (!matchingEntries.length) $('slug').value = fileName.replace(/\.html?$/i, '');

            setStatus(`Página “${fileName}” carregada diretamente do GitHub. Edite os campos e gere os arquivos atualizados.`, 'success');
            $('pageForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (error) {
            setStatus(`Não foi possível abrir a página: ${error.message}`, 'error');
        } finally {
            button.disabled = false;
        }
    }

    function buildCatalog(data) {
        if (!catalogData) throw new Error('Importe o catalog.json atual antes de gerar os arquivos.');

        const copy = JSON.parse(JSON.stringify(catalogData));
        if (!Array.isArray(copy.programs)) copy.programs = [];

        const pageUrl = `paginas/${data.slug}.html`;
        const item = {
            name: data.title,
            category: data.category,
            description: data.description,
            url: pageUrl,
            image: data.image || '',
            icon: data.icon || 'fa-laptop-code',
            platform: data.platform || 'windows',
            featured: !!data.featured,
            id: String(Date.now())
        };
        if (data.download) item.download = data.download;
        if (data.version) item.version = data.version;

        const index = copy.programs.findIndex(p =>
            (editingProgramUrl && String(p.url || '') === editingProgramUrl) ||
            String(p.url || '') === pageUrl ||
            (String(p.name || '').toLocaleLowerCase('pt-BR') === data.title.toLocaleLowerCase('pt-BR'))
        );

        if (index >= 0) {
            const previous = copy.programs[index];
            item.id = previous.id || item.id;
            copy.programs[index] = { ...previous, ...item };
            if (!data.download) delete copy.programs[index].download;
            if (!data.version) delete copy.programs[index].version;
        } else {
            copy.programs.push(item);
        }

        return copy;
    }

    function generate() {
        if (catalogLoading) {
            setStatus('O catálogo ainda está sendo carregado. Aguarde alguns segundos e tente novamente.', '');
            return;
        }

        const form = $('pageForm');
        if (!form.reportValidity()) return;

        const data = readForm();
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
            setStatus('O nome do arquivo deve conter apenas letras minúsculas, números e hífens.', 'error');
            $('slug').focus();
            return;
        }

        try {
            const updated = buildCatalog(data);
            const page = makePage(data);
            downloadFile(`${data.slug}.html`, page);
            setTimeout(
                () => downloadFile('catalog.json', JSON.stringify(updated, null, 2), 'application/json;charset=utf-8'),
                350
            );
            editingProgramUrl = '';
            setStatus(`Arquivos gerados: ${data.slug}.html e catalog.json. Coloque o HTML na pasta paginas/ e substitua o JSON em config/.`, 'success');
        } catch (e) {
            setStatus(e.message, 'error');
        }
    }

    function getDrafts() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
        catch (_) { return []; }
    }

    function saveDraft() {
        const data = readForm();
        if (!data.title) {
            setStatus('Informe pelo menos o título antes de salvar o rascunho.', 'error');
            return;
        }
        const drafts = getDrafts();
        const existing = drafts.findIndex(d => d.slug === data.slug);
        if (existing >= 0) drafts[existing] = data;
        else drafts.unshift(data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
        renderDrafts();
        setStatus('Rascunho salvo neste navegador.', 'success');
    }

    function renderDrafts() {
        const drafts = getDrafts();
        const list = $('draftList');
        if (!drafts.length) {
            list.innerHTML = '<p class="muted">Nenhum rascunho salvo.</p>';
            return;
        }

        list.innerHTML = drafts.map((d, i) => `
            <div class="draft-row">
                <span class="draft-name" title="${esc(d.title)}">${esc(d.title)}</span>
                <button type="button" data-load="${i}" title="Carregar"><i class="fa-solid fa-pen"></i></button>
                <button type="button" data-delete="${i}" title="Excluir"><i class="fa-solid fa-trash"></i></button>
            </div>
        `).join('');

        list.querySelectorAll('[data-load]').forEach(b => b.addEventListener('click', () => {
            const d = drafts[Number(b.dataset.load)];
            fields.forEach(k => {
                if (k === 'featured') $(k).checked = !!d[k];
                else $(k).value = d[k] ?? '';
            });
            slugTouched = true;
            updatePreview();
            setStatus('Rascunho carregado.', 'success');
        }));

        list.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', () => {
            const next = getDrafts();
            next.splice(Number(b.dataset.delete), 1);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            renderDrafts();
        }));
    }

    document.addEventListener('DOMContentLoaded', () => {
        // Reutiliza a sessão do PIN do admin. Abra o gerador na mesma aba do painel.
        try {
            const session = JSON.parse(sessionStorage.getItem('dm_admin_pin_session_v1') || 'null');
            const valid = session && typeof session.authenticatedAt === 'number' &&
                Date.now() - session.authenticatedAt >= 0 &&
                Date.now() - session.authenticatedAt < 2 * 60 * 60 * 1000;
            if (!valid) {
                window.location.replace('admin.html');
                return;
            }
        } catch (_) {
            window.location.replace('admin.html');
            return;
        }

        $('title').addEventListener('input', () => {
            if (!slugTouched) {
                $('slug').value = slugify($('title').value);
                updatePreview();
            }
        });

        $('slug').addEventListener('input', () => {
            slugTouched = true;
            $('slug').value = slugify($('slug').value);
        });

        $('pageForm').addEventListener('input', e => {
            if (e.target.id !== 'title') updatePreview();
        });

        $('previewBtn').addEventListener('click', updatePreview);
        $('saveDraftBtn').addEventListener('click', saveDraft);
        $('generateBtn').addEventListener('click', generate);
        $('importCatalogBtn').addEventListener('click', () => $('catalogFile').click());
        $('catalogFile').addEventListener('change', e => {
            if (e.target.files[0]) importCatalogFile(e.target.files[0]);
            e.target.value = '';
        });
        $('refreshPagesBtn').addEventListener('click', loadPublishedPages);
        $('editSelectedPageBtn').addEventListener('click', importSelectedPublishedPage);
        $('publishedPages').addEventListener('change', e => {
            $('editSelectedPageBtn').disabled = !e.target.value;
        });

        loadCatalog();
        renderDrafts();
        updatePreview();
    });
})();