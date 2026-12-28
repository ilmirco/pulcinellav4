(() => {
  'use strict';

  const COPY = {
    it: { label: 'Gioca a Sforna!', aria: 'Apri il minigioco Sforna!' },
    en: { label: 'Play Sforna!', aria: 'Open the Sforna! mini-game' },
    fr: { label: 'Jouer à Sforna!', aria: 'Ouvrir le mini-jeu Sforna!' },
    de: { label: 'Sforna! spielen', aria: 'Minispiel Sforna! öffnen' },
    es: { label: 'Jugar a Sforna!', aria: 'Abrir el minijuego Sforna!' },
    pt: { label: 'Jogar Sforna!', aria: 'Abrir o minijogo Sforna!' },
    zh: { label: '玩 Sforna!', aria: '打开 Sforna! 小游戏' },
    sv: { label: 'Spela Sforna!', aria: 'Öppna minispelet Sforna!' },
    nl: { label: 'Speel Sforna!', aria: 'Open het minispel Sforna!' },
    ru: { label: 'Играть в Sforna!', aria: 'Открыть мини-игру Sforna!' }
  };

  function getLang() {
    const raw = document.documentElement.lang || (document.getElementById('lang-selector') && document.getElementById('lang-selector').value) || '';
    try {
      const code = (raw || localStorage.getItem('preferredLanguage') || 'it').slice(0, 2).toLowerCase();
      return COPY[code] ? code : 'it';
    } catch {
      const code = (raw || 'it').slice(0, 2).toLowerCase();
      return COPY[code] ? code : 'it';
    }
  }

  function applyCopy() {
    const c = COPY[getLang()];
    const headerBtn = document.getElementById('mobile-game-header-btn');
    if (headerBtn) {
      headerBtn.setAttribute('aria-label', c.aria);
      headerBtn.setAttribute('title', c.label);
    }
    const label = document.getElementById('mobile-game-componi-label');
    if (label) label.textContent = c.label;
  }

  function init() {
    applyCopy();
    const sel = document.getElementById('lang-selector');
    if (sel) sel.addEventListener('change', () => setTimeout(applyCopy, 0));
    window.addEventListener('pageshow', applyCopy);
    window.addEventListener('storage', (e) => {
      if (e.key === 'preferredLanguage') applyCopy();
    });
    const mo = new MutationObserver(applyCopy);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
