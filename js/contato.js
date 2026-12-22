/* =========================================================
   DM INFORMÁTICA — FORMULÁRIO DE CONTATO
   ========================================================= */
(() => {
    'use strict';

    const form = document.getElementById('dmContactForm');
    const whatsappButton = document.getElementById('sendFormWhatsApp');
    const feedback = document.getElementById('formFeedback');
    if (!form) return;

    const getFormData = () => {
        const data = new FormData(form);
        return {
            nome: (data.get('Nome') || '').trim(),
            email: (data.get('E-mail') || '').trim(),
            telefone: (data.get('Telefone') || '').trim(),
            tipo: (data.get('Tipo de atendimento') || '').trim(),
            mensagem: (data.get('Mensagem') || '').trim()
        };
    };

    // Emojis montados por código Unicode para evitar problemas de codificação do arquivo.
    const emoji = {
        clipboard: String.fromCodePoint(0x1F4CB),
        person: String.fromCodePoint(0x1F464),
        email: String.fromCodePoint(0x2709, 0xFE0F),
        phone: String.fromCodePoint(0x1F4F1),
        tools: String.fromCodePoint(0x1F6E0, 0xFE0F),
        pin: String.fromCodePoint(0x1F4CC),
        note: String.fromCodePoint(0x1F4DD)
    };

    const buildWhatsAppMessage = (d) => [
        'Olá! Gostaria de solicitar atendimento à *DM Informática*.',
        '',
        ` ${emoji.person}      *DADOS DO CLIENTE*`,
        '━━━━━━━━━━━━━━━━━━━━',
        ` *Nome:* ${d.nome}`,
        ` *E-mail:* ${d.email}`,
        ` *Telefone:* ${d.telefone || 'Não informado'}`,
        '',
        `${emoji.tools}     *SOLICITAÇÃO*`,
        '━━━━━━━━━━━━━━━━━━━━',
        ` *Assunto:* ${d.tipo}`,
        '',
        ` *Descrição:*`,
        d.mensagem,
        '',
        'Aguardo o retorno. Obrigado!'
    ].join('\n');

    whatsappButton?.addEventListener('click', () => {
        if (!form.reportValidity()) return;
        const message = buildWhatsAppMessage(getFormData());
        const url = 'https://wa.me/5531999291567?' + new URLSearchParams({ text: message }).toString();

        const opened = window.open(url, '_blank');
        if (opened) opened.opener = null;
        else window.location.href = url;

        form.reset();
        if (feedback) {
            feedback.textContent = 'Mensagem preparada no WhatsApp. Confira os dados e toque em Enviar.';
            feedback.className = 'form-feedback is-success';
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const submitButton = form.querySelector('button[type="submit"]');
        const originalButton = submitButton?.innerHTML;
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';
        }
        if (feedback) {
            feedback.textContent = 'Enviando sua solicitação...';
            feedback.className = 'form-feedback';
        }

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            if (!response.ok || result.success === false || result.success === 'false') {
                throw new Error(result.message || 'Não foi possível enviar sua solicitação.');
            }

            form.reset();
            if (feedback) {
                feedback.textContent = 'Solicitação enviada com sucesso! Em breve entraremos em contato.';
                feedback.className = 'form-feedback is-success';
            }
        } catch (error) {
            if (feedback) {
                feedback.textContent = 'Não foi possível enviar o e-mail agora. Tente novamente ou utilize o WhatsApp.';
                feedback.className = 'form-feedback is-error';
            }
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = originalButton;
            }
        }
    });
})();
