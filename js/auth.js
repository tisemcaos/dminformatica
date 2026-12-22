/*
 * AUTENTICAÇÃO SIMPLES DO PAINEL DM INFORMÁTICA
 * Altere ADMIN_PIN para definir seu PIN de 6 dígitos.
 * IMPORTANTE: em GitHub Pages, este valor fica visível no código-fonte.
 * Isto é uma barreira contra acesso casual, não uma autenticação segura.
 */
(() => {
  'use strict';

  const ADMIN_PIN = '34581199'; // TROQUE antes de publicar
  const SESSION_KEY = 'dm_admin_pin_session_v1';
  const SESSION_DURATION_MS = 2 * 60 * 60 * 1000; // 2 horas
  const MAX_ATTEMPTS = 5;
  const LOCK_DURATION_MS = 30 * 1000;

  const gate = document.getElementById('adminPinGate');
  const protectedContent = document.getElementById('adminProtectedContent');
  const form = document.getElementById('adminPinForm');
  const input = document.getElementById('adminPinInput');
  const error = document.getElementById('adminPinError');

  if (!gate || !protectedContent || !form || !input || !error) return;

  let attempts = 0;
  let lockedUntil = 0;

  function getValidSession() {
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!session || typeof session.authenticatedAt !== 'number') return false;
      const age = Date.now() - session.authenticatedAt;
      if (age < 0 || age >= SESSION_DURATION_MS) {
        sessionStorage.removeItem(SESSION_KEY);
        return false;
      }
      return true;
    } catch (_) {
      sessionStorage.removeItem(SESSION_KEY);
      return false;
    }
  }

  function loadAdminPanel() {
    gate.hidden = true;
    protectedContent.hidden = false;

    // Carrega o editor somente depois da liberação da tela.
    if (!document.querySelector('script[data-admin-editor="true"]')) {
      const script = document.createElement('script');
      script.src = 'js/content-admin.js?v=20261123-image1';
      script.dataset.adminEditor = 'true';
      script.onerror = () => {
        console.error('Não foi possível carregar js/content-admin.js');
      };
      document.body.appendChild(script);
    }

    addLogoutButton();
  }

  function addLogoutButton() {
    const topbar = document.querySelector('.topbar');
    if (!topbar || document.getElementById('adminLogoutBtn')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'adminLogoutBtn';
    button.className = 'back admin-logout';
    button.innerHTML = '<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Sair';
    button.addEventListener('click', logout);
    topbar.appendChild(button);
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.reload();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const now = Date.now();

    if (now < lockedUntil) {
      const seconds = Math.ceil((lockedUntil - now) / 1000);
      error.textContent = `Muitas tentativas. Aguarde ${seconds} segundos.`;
      return;
    }

    const pin = input.value.trim();
    if (pin === ADMIN_PIN) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ authenticatedAt: now }));
      error.textContent = '';
      loadAdminPanel();
      return;
    }

    attempts += 1;
    input.value = '';
    input.focus();

    if (attempts >= MAX_ATTEMPTS) {
      lockedUntil = now + LOCK_DURATION_MS;
      attempts = 0;
      error.textContent = 'Muitas tentativas. Aguarde 30 segundos.';
    } else {
      error.textContent = `PIN incorreto. Tentativa ${attempts} de ${MAX_ATTEMPTS}.`;
    }
  });

  // A sessão é exclusiva desta aba e expira após 2 horas.
  if (getValidSession()) {
    loadAdminPanel();
  } else {
    sessionStorage.removeItem(SESSION_KEY);
    gate.hidden = false;
    protectedContent.hidden = true;
    input.focus();
  }

  // Evita manter uma sessão vencida enquanto o painel fica aberto.
  window.setTimeout(() => {
    if (getValidSession()) return;
    sessionStorage.removeItem(SESSION_KEY);
    window.location.reload();
  }, SESSION_DURATION_MS);
})();
