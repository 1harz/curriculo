(function () {
  var STORAGE_KEY = 'curriculo-cookie-consent-v1';
  var COOKIE_NAME = 'curriculo_consent';
  var STATUS_LABELS = {
    none: 'Nenhuma escolha salva ainda.',
    all: 'Todos os cookies permitidos (essenciais, preferencias e analise).',
    essential: 'Apenas cookies essenciais ativos (modo minimo).',
    rejected: 'Cookies opcionais recusados.'
  };

  function writeConsentCookie(choice) {
    try {
      var maxAge = 60 * 60 * 24 * 180;
      document.cookie = COOKIE_NAME + '=' + choice + '; path=/; max-age=' + maxAge + '; SameSite=Lax';
    } catch (e) {}
  }

  function readConsent() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed.choice !== 'all' && parsed.choice !== 'essential' && parsed.choice !== 'rejected') {
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(choice) {
    var consent = {
      choice: choice,
      essential: true,
      preferences: choice === 'all',
      analytics: choice === 'all',
      updatedAt: new Date().toISOString()
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    } catch (e) {}
    writeConsentCookie(choice);
    syncConsentPage(consent);
    hideBanner();
    return consent;
  }

  function syncConsentPage(consent) {
    var statusEl = document.getElementById('cur-cookie-status');
    if (statusEl) {
      statusEl.textContent = consent ? STATUS_LABELS[consent.choice] : STATUS_LABELS.none;
    }
    var buttons = document.querySelectorAll('[data-cookie-set]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isActive = Boolean(consent && consent.choice === btn.getAttribute('data-cookie-set'));
      btn.classList.toggle('is-active', isActive);
    }
  }

  function hideBanner() {
    var existing = document.getElementById('hrz-cur-cookie-banner');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function showBanner() {
    if (document.getElementById('hrz-cur-cookie-banner')) return;
    var aside = document.createElement('aside');
    aside.id = 'hrz-cur-cookie-banner';
    aside.className = 'hrz-cur-cookie-banner';
    aside.setAttribute('role', 'dialog');
    aside.setAttribute('aria-modal', 'false');
    aside.setAttribute('aria-labelledby', 'cur-cookie-title');
    aside.innerHTML =
      '<div class="hrz-cur-cookie-row">' +
        '<div>' +
          '<div class="hrz-cur-cookie-head">' +
            '<div class="hrz-cur-cookie-badge">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M12 3 5 6v6c0 5 3.4 8.5 7 9 3.6-.5 7-4 7-9V6l-7-3Z"/>' +
                '<path d="m9.5 12 1.7 1.7 3.8-3.8"/>' +
              '</svg>' +
              '<h2 id="cur-cookie-title" class="hrz-cur-cookie-title">Sua escolha sobre cookies.</h2>' +
            '</div>' +
            '<button type="button" class="hrz-cur-cookie-close" aria-label="Fechar aviso de cookies" data-banner-choice="essential">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M18 6 6 18M6 6l12 12"/>' +
              '</svg>' +
            '</button>' +
          '</div>' +
          '<p class="hrz-cur-cookie-copy">' +
            'Utilizamos cookies e armazenamento local para manter o portfolio funcional, lembrar idioma e respeitar sua privacidade, em conformidade com a LGPD. ' +
            '<a href="cookies.html">Ler politica de cookies</a> · <a href="termos.html">Termos de uso</a>' +
          '</p>' +
        '</div>' +
        '<div class="hrz-cur-cookie-actions">' +
          '<button type="button" class="hrz-cur-cookie-btn hrz-cur-cookie-btn-ghost" data-banner-choice="rejected">Recusar</button>' +
          '<button type="button" class="hrz-cur-cookie-btn hrz-cur-cookie-btn-secondary" data-banner-choice="essential">Aceitar o minimo</button>' +
          '<button type="button" class="hrz-cur-cookie-btn hrz-cur-cookie-btn-primary" data-banner-choice="all">Aceitar todos</button>' +
        '</div>' +
      '</div>';

    aside.addEventListener('click', function (event) {
      var target = event.target.closest('[data-banner-choice]');
      if (!target) return;
      saveConsent(target.getAttribute('data-banner-choice'));
    });

    document.body.appendChild(aside);
  }

  function init() {
    var consent = readConsent();
    syncConsentPage(consent);

    var setButtons = document.querySelectorAll('[data-cookie-set]');
    for (var i = 0; i < setButtons.length; i++) {
      setButtons[i].addEventListener('click', function () {
        saveConsent(this.getAttribute('data-cookie-set'));
      });
    }

    var openButtons = document.querySelectorAll('[data-open-cookie-preferences]');
    for (var j = 0; j < openButtons.length; j++) {
      openButtons[j].addEventListener('click', function () {
        showBanner();
      });
    }

    if (!consent) {
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
